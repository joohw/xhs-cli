import assert from 'node:assert/strict';
import { execFile, fork } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { promisify } from 'node:util';
import puppeteer from 'puppeteer-core';
import { installIsolatedHome, removeIsolatedHome } from './helpers/isolatedHome.js';

async function launch(t: TestContext, executablePath?: string) {
  const home = installIsolatedHome();
  const cache = join(home, '.cache');
  const userDataDir = join(cache, 'browser-data');
  mkdirSync(userDataDir, { recursive: true });
  const env = { ...process.env, XHS_BROWSER_HEADLESS: 'true', XHS_BROWSER_REMOTE_DEBUGGING_PORT: '' };
  const server = fork('dist/accounts/server.js', [], { execArgv: [], env });
  const exited = once(server, 'exit');
  t.after(async () => {
    if (server.exitCode === null && server.signalCode === null) server.kill();
    await exited;
    removeIsolatedHome(home);
  });
  const next = async () => (await once(server, 'message', { signal: AbortSignal.timeout(15000) }))[0];
  assert.equal(await next(), 'ready');
  server.send({
    executablePath: executablePath ?? join(home, 'missing-chrome'),
    headless: true, userDataDir, port: 0, startUrl: 'about:blank',
  });
  const result = await next();
  if (server.connected) server.disconnect();
  return { cache, env, result, exited };
}

test('a failed Chrome launch releases the account service', { timeout: 20000 }, async t => {
  const { result, exited } = await launch(t);
  assert.match(result.error, /ENOENT/);
  assert.deepEqual(await exited, [0, null]);
});

test('the service survives CLI disconnect and account switch, then exits with Chrome', {
  skip: !process.env.CHROME_PATH, timeout: 40000,
}, async t => {
  const { cache, env, result, exited } = await launch(t, process.env.CHROME_PATH);
  assert.ok(result.endpoint, result.error);
  let browser = await puppeteer.connect({ browserWSEndpoint: result.endpoint });
  try {
    const { extensionId } = await import('../dist/accounts/extension.js');
    const bridge = JSON.parse(readFileSync(join(cache, 'account-bridge.json'), 'utf8'));
    const request = async (action: string, name = '') => {
      const response = await fetch(bridge.url, {
        method: 'POST',
        headers: { Origin: 'chrome-extension://' + extensionId, Authorization: 'Bearer ' + bridge.token },
        body: JSON.stringify({
          action, name, source: '',
          bounds: { left: 0, top: 0, width: 1200, height: 900, state: 'normal' },
        }),
      });
      const data = await response.json();
      assert.equal(response.status, 200, data.error);
      return data;
    };
    await promisify(execFile)(process.execPath, ['dist/cli/desktop.js'], { env, timeout: 10000 });
    assert.equal((await request('list')).current, '');
    const { current } = await request('add', '测试账号');
    assert.ok(current);
    const marker = join(cache, 'accounts', current, 'browser-data', 'DevToolsActivePort');
    const [port, path] = readFileSync(marker, 'utf8').trim().split(/\r?\n/);
    browser = await puppeteer.connect({ browserWSEndpoint: 'ws://127.0.0.1:' + port + path });
    assert.equal((await request('list')).current, current);
  } finally {
    if (browser.connected) await browser.close();
  }
  assert.deepEqual(await exited, [0, null]);
});
