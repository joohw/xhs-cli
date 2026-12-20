import assert from 'node:assert/strict';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import puppeteer from 'puppeteer-core';
import { installIsolatedHome, removeIsolatedHome } from './helpers/isolatedHome.js';

test('account removal protects the active account, default account and browser profiles', async t => {
  const home = installIsolatedHome();
  const cache = join(home, '.cache');
  const registry = join(cache, 'accounts', 'registry.json');
  const profile = join(cache, 'accounts', 'second', 'browser-data');
  mkdirSync(profile, { recursive: true });
  writeFileSync(join(profile, 'draft'), 'keep');
  writeFileSync(registry, JSON.stringify({
    version: 1, currentAccount: 'first',
    accounts: { first: { name: '主号' }, second: { name: '副号', browserDataDir: profile } },
  }));
  const server = fork('dist/accounts/server.js', [], { execArgv: [] });
  t.after(async () => {
    try {
      const exited = once(server, 'exit', { signal: AbortSignal.timeout(5000) });
      server.disconnect();
      assert.deepEqual(await exited, [0, null]);
    } finally {
      if (server.exitCode === null) server.kill();
      removeIsolatedHome(home);
    }
  });
  await once(server, 'message', { signal: AbortSignal.timeout(10000) });
  const bridge = JSON.parse(readFileSync(join(cache, 'account-bridge.json'), 'utf8'));
  const { extensionId } = await import('../dist/accounts/extension.js');
  async function request(action: string, name = '', source = 'first') {
    return fetch(bridge.url, {
      method: 'POST',
      headers: { Origin: 'chrome-extension://' + extensionId, Authorization: 'Bearer ' + bridge.token },
      body: JSON.stringify({ action, name, source }),
    });
  }
  const initial = await (await request('list')).json();
  assert.deepEqual(initial.accounts, [
    { id: '', name: 'default', canDelete: false },
    { id: 'first', name: '主号', canDelete: false },
    { id: 'second', name: '副号', canDelete: true },
  ]);
  for (const id of ['', 'first', 'missing', 'constructor']) {
    assert.equal((await request('delete', id)).status, 400);
  }
  assert.equal((await request('delete', 'second', 'stale')).status, 400);
  assert.deepEqual(await (await request('list')).json(), initial);

  await t.test('row click asks first and trash never triggers a switch', { skip: !process.env.CHROME_PATH }, async () => {
    const extension = join(home, 'extension');
    cpSync('client/extension', extension, { recursive: true });
    writeFileSync(join(extension, 'bridge.json'), JSON.stringify(bridge));
    writeFileSync(join(extension, 'session.json'), JSON.stringify({ id: 'first' }));
    const browser = await puppeteer.launch({
      executablePath: process.env.CHROME_PATH, headless: true, enableExtensions: true,
      args: ['--load-extension=' + extension],
    });
    try {
      const page = await browser.newPage();
      await page.goto('chrome-extension://' + extensionId + '/panel.html');
      await page.waitForSelector('#accounts .remove', { timeout: 5000 });
      assert.equal(await page.$eval('li:first-child strong', el => el.textContent), '主号');
      assert.equal((await page.$$('.remove')).length, 1);
      assert.equal(await page.$eval('.switch', el => getComputedStyle(el, '::after').content), 'none');
      await page.hover('.remove');
      assert.equal(await page.$eval('.remove svg', el => getComputedStyle(el).borderRadius), '50%');
      await page.click('#add');
      assert.equal(await page.$eval('#name', el => document.activeElement === el), true);
      await page.click('#cancel');
      await page.click('li:last-child .switch');
      assert.equal(await page.$eval('dialog[open] #confirm', el => el.textContent), '确认切换');
      await page.click('#cancel');
      await page.click('.remove');
      assert.equal(await page.$eval('dialog[open] #confirm', el => el.textContent), '确认删除');
      await page.keyboard.press('Escape');
      assert.deepEqual(await (await request('list')).json(), initial);
    } finally {
      await browser.close();
    }
  });

  const result = await (await request('delete', 'second')).json();
  assert.equal(result.current, 'first');
  assert.deepEqual(result.accounts, initial.accounts.slice(0, 2));
  assert.deepEqual(await (await request('list')).json(), result);
  assert.equal(readFileSync(join(profile, 'draft'), 'utf8'), 'keep');
});
