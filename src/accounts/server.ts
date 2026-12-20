import { createHash, randomUUID, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { createServer as createSocket } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { existsSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { connectClient } from '../browser/client.js';
import { ACCOUNTS_ROOT, ACCOUNTS_REGISTRY_PATH, BROWSER_USER_DATA_DIR, CACHE_DIR } from '../config.js';
import { loadAccountsRegistry, saveAccountsRegistry, type AccountsRegistryFile } from '../toolset/accountRegistry.js';
import { browserEndpoint, spawnChrome, type LaunchOptions } from '../browser/cdp_browser.js';
import { extensionId } from './extension.js';

const token = randomBytes(32).toString('hex');
const origin = 'chrome-extension://' + extensionId;
const uid = createHash('sha256').update(resolve(CACHE_DIR)).digest('hex').slice(0, 24);
const socketPath = process.platform === 'win32' ? '\\\\.\\pipe\\xhs-accounts-v7-' + uid : join(tmpdir(), 'xhs-v7-' + uid + '.sock');
const pipe = createSocket(socket => socket.destroy());
const switching = join(CACHE_DIR, 'switching');
let queue = Promise.resolve();

function registry() {
  if (existsSync(ACCOUNTS_REGISTRY_PATH)) {
    const data = JSON.parse(readFileSync(ACCOUNTS_REGISTRY_PATH, 'utf8'));
    if (data.version !== 1 || !data.accounts || typeof data.accounts !== 'object') throw Error('账号注册表无效');
  }
  return loadAccountsRegistry();
}

function profile(reg: AccountsRegistryFile, id: string) {
  if (!id) return BROWSER_USER_DATA_DIR;
  if (!Object.hasOwn(reg.accounts, id)) throw Error('账号不存在');
  return reg.accounts[id].browserDataDir;
}

async function closeSource(dir: string) {
  const [port, path] = readFileSync(join(dir, 'DevToolsActivePort'), 'utf8').trim().split(/\r?\n/);
  if (!/^\d+$/.test(port) || !path?.startsWith('/devtools/browser/')) throw Error('无法识别当前窗口');
  const browser = await connectClient('ws://127.0.0.1:' + port + path);
  try {
    await browser.send('Browser.close');
  } finally {
    await browser.disconnect();
  }
}

type WindowBounds = {
  left: number;
  top: number;
  width: number;
  height: number;
  state: 'normal' | 'maximized' | 'fullscreen';
};

async function activate(reg: AccountsRegistryFile, id: string, bounds: WindowBounds) {
  const {left, top, width, height, state} = bounds;
  const extraArgs = [`--window-position=${left},${top}`, `--window-size=${width},${height}`];
  if (state === 'maximized') extraArgs.push('--start-maximized');
  if (state === 'fullscreen') extraArgs.push('--start-fullscreen');
  const browser = await connectClient(await browserEndpoint({
    userDataDir: profile(reg, id), accountId: id, extraArgs, startUrl: 'https://www.xiaohongshu.com/',
  }, spawnChrome));
  try {
    await browser.send('Page.bringToFront');
    const {frameTree: {frame}} = await browser.send('Page.getFrameTree');
    if (/^(about:blank|chrome:\/\/(newtab|new-tab-page)\/?)$/.test(frame.url)) {
      await browser.navigate('https://www.xiaohongshu.com/');
    }
    reg.currentAccount = id || null;
    saveAccountsRegistry(reg);
  } finally {
    await browser.disconnect();
  }
}

async function handle(action: string, name: string, source: string, bounds: WindowBounds) {
  const reg = registry();
  if (action !== 'list' && source !== (reg.currentAccount ?? '')) throw Error('请在当前账号窗口操作');
  if (action === 'delete') {
    if (!name) throw Error('不能删除默认账号');
    if (name === source) throw Error('请先切换到其他账号再删除当前账号');
    if (!Object.hasOwn(reg.accounts, name)) throw Error('账号不存在');
    // Only remove the registry entry. The profile may contain local drafts and logins.
    delete reg.accounts[name];
    saveAccountsRegistry(reg);
  } else if (action !== 'list') {
    let id = name;
    if (action === 'add') {
      if (!name.trim() || name.length > 48 || name === 'default' || Object.values(reg.accounts).some(a => a.name === name)) throw Error('请使用唯一的账号备注（最多 48 字）');
      id = randomUUID();
      const root = join(ACCOUNTS_ROOT, id);
      const now = new Date().toISOString();
      reg.accounts[id] = {name, browserDataDir:join(root,'browser-data'), policyPath:join(root,'policy.md'), createdAt:now, updatedAt:now};
    } else if (action !== 'switch') throw Error('未知操作');
    if (!bounds || ![bounds.left, bounds.top, bounds.width, bounds.height].every(Number.isSafeInteger) ||
        bounds.width <= 0 || bounds.height <= 0 || !['normal','maximized','fullscreen'].includes(bounds.state)) {
      throw Error('无法读取当前窗口的位置和大小，请重新打开侧边栏');
    }
    const from = profile(reg, source);
    if (profile(reg,id) === from) throw Error('已在当前账号');
    writeFileSync(switching, String(process.pid), {flag:'wx'});
    // Keep the bridge alive between closing the old browser and launching the next one.
    server.ref();
    try {
      await closeSource(from);
      try {
        await activate(reg,id,bounds);
      } catch (error) {
        writeFileSync(join(CACHE_DIR,'switch-error'), String(error));
        await activate(registry(),source,bounds);
        throw error;
      }
    } finally {
      server.unref();
      unlinkSync(switching);
    }
  }
  const failure = join(CACHE_DIR,'switch-error');
  const message = existsSync(failure) ? readFileSync(failure,'utf8') : '';
  if (message) unlinkSync(failure);
  return {
    message, current: reg.currentAccount ?? '',
    accounts: [
      {id: '', name: 'default', canDelete: false},
      ...Object.entries(reg.accounts).map(([id, account]) => ({
        id, name: account.name, canDelete: id !== reg.currentAccount,
      })),
    ],
  };
}
const server = createServer(async (req,res) => {
  if (req.method !== 'POST' || req.url !== '/' || req.headers.origin !== origin || req.headers.authorization !== 'Bearer '+token) {res.writeHead(403).end(); return;}
  try {
    let body = '';
    for await (const chunk of req) {body += chunk; if(body.length > 2048) throw Error('请求过长');}
    const {action,name,source,bounds} = JSON.parse(body);
    if(typeof name !== 'string') throw Error('账号参数无效');
    const result = queue.then(() => handle(action,name,source,bounds));
    queue = result.then(() => {}, () => {});
    res.setHeader('Content-Type','application/json');
    res.end(JSON.stringify(await result));
  } catch(e) {res.writeHead(400).end(JSON.stringify({error:e instanceof Error ? e.message : String(e)}));}
});
pipe.once('error', err => {
  const error = (err as NodeJS.ErrnoException).code === 'EADDRINUSE' ? '账号服务正在运行，请稍后重试' : err.message;
  process.send?.({ error });
});
pipe.listen(socketPath, () => server.listen(0,'127.0.0.1',() => {
  const address = server.address();
  if (!address || typeof address === 'string') throw Error('账号服务地址无效');
  if (existsSync(switching)) unlinkSync(switching);
  const url = 'http://127.0.0.1:' + address.port + '/';
  const config = JSON.stringify({url, token});
  writeFileSync(join(CACHE_DIR, 'account-bridge.json'), config, {mode:0o600});
  for (const dir of [BROWSER_USER_DATA_DIR, ...Object.values(registry().accounts).map(a => a.browserDataDir)]) {
    const configPath = join(dir, 'xhs-extension', 'bridge.json');
    if (existsSync(configPath)) writeFileSync(configPath, config, {mode:0o600});
  }
  // Only the launch IPC and Chrome child should keep this process alive, never the listeners.
  pipe.unref();
  server.unref();
  server.on('connection', socket => socket.unref());
  process.once('beforeExit', () => {
    server.close();
    pipe.close();
  });
  process.once('message', async (options: LaunchOptions) => {
    try {
      const endpoint = await spawnChrome(options);
      if (process.connected) process.send?.({ endpoint });
    } catch (err) {
      if (process.connected) process.send?.({ error: err instanceof Error ? err.message : String(err) });
    }
  });
  if (process.connected) process.send?.('ready');
}));
