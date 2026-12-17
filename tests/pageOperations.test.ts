import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import puppeteer from 'puppeteer-core';
import { installIsolatedHome, removeIsolatedHome } from './helpers/isolatedHome.js';

test('seven operations share the current page across CLI processes', { skip: !process.env.CHROME_PATH }, async t => {
  const home = installIsolatedHome();
  t.after(() => removeIsolatedHome(home));
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH, headless: true, enableExtensions: true, args: ['--xhs-cli-client', '--load-extension=' + process.cwd() + '/client/extension'] });
  t.after(() => browser.close());
  const server = createServer((_req, res) => {
    res.setHeader('Content-Type', 'text/html');
    res.end('<input aria-label="Title"><button onclick="this.textContent=document.querySelector(\'input\').value">Save</button><div style="height:300vh"></div>');
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => { server.close(); });
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const env = { ...process.env, XHS_BROWSER_REMOTE_DEBUGGING_PORT: new URL(browser.wsEndpoint()).port };
  async function run(...args: string[]) {
    const result = await promisify(execFile)(process.execPath, ['dist/cli/index.js', ...args], { env, timeout: 10000 });
    return result.stdout;
  }
  const tree = await run('open', 'http://127.0.0.1:' + address.port);
  const input = tree.match(/textbox \[(\d+)\]/);
  const button = tree.match(/button \[(\d+)\]/);
  assert.ok(input && button);
  assert.match(await run('fill', input[1], 'hello'), /value="hello"/);
  await run('press', 'Tab');
  assert.match(await run('click', button[1]), /button \[\d+\] "hello"/);
  await assert.rejects(run('click', button[1]), /引用已过期/);
  const renamed = (await run('snapshot')).match(/button \[(\d+)\]/);
  assert.ok(renamed);
  await run('drag', input[1], renamed[1]);
  await run('drag', '[100,90]', '[180,90]');
  await assert.rejects(run('drag', '[-1,0]', '[10,10]'), /超出视口/);
  await run('scroll', '360');
  const [page] = await browser.pages();
  await page.waitForFunction(() => scrollY > 0);
  assert.match(await run('snapshot'), /value="hello"/);
});
