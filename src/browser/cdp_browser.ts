import { checkExtensionUpdate, extensionId, prepareExtension } from '../accounts/extension.js';
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import readline from 'node:readline';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Browser } from 'puppeteer-core';
import { BROWSER_USER_DATA_DIR, ensureAppDataLayout } from '../config.js';

/** 与 @puppeteer/browsers 一致，解析 Chrome 启动日志中的 CDP WebSocket URL。 */
const CDP_WEBSOCKET_ENDPOINT_REGEX = /^DevTools listening on (ws:\/\/.*)$/;

const LAUNCH_READY_MS = 30_000;

let lastChromeLaunchHeadless = false;

export function wasLastChromeLaunchHeadless(): boolean {
  return lastChromeLaunchHeadless;
}

/** 按 user-data-dir 映射调试端口，避免多账号争用同一端口；可用 `XHS_BROWSER_REMOTE_DEBUGGING_PORT` 覆盖。 */
export function remoteDebuggingPortForUserDataDir(userDataDir: string): number {
  const raw = process.env.XHS_BROWSER_REMOTE_DEBUGGING_PORT?.trim();
  if (raw) {
    const n = Number.parseInt(raw, 10);
    if (Number.isFinite(n) && n > 0 && n <= 65535) {
      return n;
    }
  }
  let h = 5381;
  for (let i = 0; i < userDataDir.length; i++) {
    h = (h * 33 + userDataDir.charCodeAt(i)) | 0;
  }
  return 53471 + (Math.abs(h) % 100);
}

async function probeRemoteDebuggingWsEndpoint(
  port: number,
  timeoutMs: number,
): Promise<string | undefined> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`http://127.0.0.1:${port}/json/version`, {
      signal: ctrl.signal, redirect: 'error',
    });
    if (!res.ok) return undefined;
    const data = (await res.json()) as { webSocketDebuggerUrl?: string };
    const ws = data.webSocketDebuggerUrl;
    return typeof ws === 'string' && ws.startsWith('ws://127.0.0.1:' + port + '/devtools/browser/') ? ws : undefined;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

function waitForDevToolsWebSocketUrl(
  proc: ChildProcess,
  userDataDir: string,
  timeoutMs: number,
): Promise<string> {
  const streams = [proc.stdout, proc.stderr].filter((s): s is NonNullable<typeof s> => s != null);
  if (streams.length === 0) {
    return Promise.reject(new Error('浏览器子进程无 stdout/stderr，无法获取 CDP 地址'));
  }

  return new Promise((resolve, reject) => {
    const rls: readline.Interface[] = [];
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const cleanup = () => {
      for (const rl of rls) {
        try {
          rl.close();
        } catch {
          /* ignore */
        }
      }
      rls.length = 0;
    };

    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
      proc.off('exit', onExit);
      proc.off('error', onProcError);
      cleanup();
      fn();
    };

    timer = setTimeout(() => {
      finish(() => {
        reject(new Error(`等待 Chrome 输出 DevTools 地址超时（${timeoutMs}ms）`));
      });
    }, timeoutMs);

    const onExit = (code: number | null) => {
      finish(() => {
        reject(
          new Error(
            code === 0
              ? `浏览器进程立即以代码 0 退出：user-data-dir「${userDataDir}」可能正被另一只「无远程调试端口」的 Chrome 持有。请关闭占用该目录的 Chrome 窗口后重试。`
              : `浏览器进程在就绪前退出（代码 ${code ?? 'unknown'}）`,
          ),
        );
      });
    };

    const onProcError = (err: Error) => {
      finish(() => {
        reject(err);
      });
    };

    const onLine = (line: string) => {
      const m = line.trim().match(CDP_WEBSOCKET_ENDPOINT_REGEX);
      if (m?.[1]) {
        finish(() => {
          resolve(m[1]);
        });
      }
    };

    proc.once('exit', onExit);
    proc.once('error', onProcError);

    for (const s of streams) {
      const rl = readline.createInterface(s);
      rls.push(rl);
      rl.on('line', onLine);
    }
  });
}

function findLocalChromiumExecutable(): string | undefined {
  const candidates: string[] = [];
  if (process.platform === 'win32') {
    const local = process.env.LOCALAPPDATA;
    const pf = process.env.PROGRAMFILES;
    const pf86 = process.env['PROGRAMFILES(X86)'];
    if (local) {
      candidates.push(path.join(local, 'Google', 'Chrome', 'Application', 'chrome.exe'));
    }
    if (pf) {
      candidates.push(path.join(pf, 'Google', 'Chrome', 'Application', 'chrome.exe'));
    }
    if (pf86) {
      candidates.push(path.join(pf86, 'Google', 'Chrome', 'Application', 'chrome.exe'));
    }
  } else if (process.platform === 'darwin') {
    candidates.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
  } else {
    candidates.push(
      '/usr/bin/google-chrome-stable',
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
    );
  }
  for (const p of candidates) {
    if (existsSync(p)) return p;
  }
  return undefined;
}

export type ConnectBrowserOptions = {
  executablePath?: string;
  userDataDir?: string;
  headless?: boolean;
  accountId?: string;
  startUrl?: string;
  extraArgs?: string[];
};

export type LaunchOptions = ConnectBrowserOptions & {
  executablePath: string;
  userDataDir: string;
  headless: boolean;
  port: number;
};

async function startAccountService(options: LaunchOptions): Promise<string> {
  const entry = fileURLToPath(new URL('../accounts/server.js', import.meta.url));
  const child = spawn(process.execPath, [entry], {
    detached: true, windowsHide: true, stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
  });
  try {
    return await new Promise<string>((resolve, reject) => {
      child.once('error', reject);
      child.once('exit', code => reject(Error('账号服务启动失败 ' + code)));
      child.on('message', (message: 'ready' | { endpoint: string } | { error: string }) => {
        if (message === 'ready') child.send(options);
        else if ('error' in message) reject(Error(message.error));
        else resolve(message.endpoint);
      });
    });
  } finally {
    if (child.connected) child.disconnect();
    child.unref();
  }
}

/** 命中当前账号的 DevToolsActivePort 时直接复用，只有冷启动才需要账号服务启动浏览器。 */
export async function browserEndpoint(options: ConnectBrowserOptions = {}, launch = startAccountService): Promise<string> {
  const executablePath =
    options.executablePath?.trim() ||
    process.env.CHROME_PATH?.trim() ||
    process.env.PUPPETEER_EXECUTABLE_PATH?.trim() ||
    findLocalChromiumExecutable();

  ensureAppDataLayout();
  const userDataDir = options.userDataDir?.trim() || BROWSER_USER_DATA_DIR;
  if (!existsSync(userDataDir)) {
    mkdirSync(userDataDir, { recursive: true });
  }

  if (!executablePath) {
    throw new Error(
      '未找到本机 Chrome/Chromium。请安装浏览器或设置 CHROME_PATH / PUPPETEER_EXECUTABLE_PATH。',
    );
  }

  const headless = options.headless ?? process.env.XHS_BROWSER_HEADLESS === 'true';
  const marker = path.join(userDataDir, 'DevToolsActivePort');
  const [savedPort, savedPath] = existsSync(marker) ? readFileSync(marker,'utf8').trim().split(/\r?\n/) : [];
  const explicit = process.env.XHS_BROWSER_REMOTE_DEBUGGING_PORT;
  if (explicit && !options.accountId && (!/^[1-9]\d{0,4}$/.test(explicit) || Number(explicit) > 65535)) {
    throw Error('无效的调试端口 ' + explicit);
  }
  const port = explicit && !options.accountId ? Number(explicit) : Number(savedPort);

  const candidate = port ? await probeRemoteDebuggingWsEndpoint(port, 800) : undefined;
  const existingWsUrl = candidate && ((explicit && !options.accountId) || new URL(candidate).pathname === savedPath) ? candidate : undefined;
  if (existingWsUrl) return existingWsUrl;

  lastChromeLaunchHeadless = headless;
  return launch({ ...options, executablePath, userDataDir, headless, port: explicit && !options.accountId ? port : 0 });
}

/** 只在账号服务中调用，让 Chrome 子进程的生命周期决定服务何时退出。 */
export async function spawnChrome(options: LaunchOptions): Promise<string> {
  const { executablePath, userDataDir, headless, port } = options;
  const extension = await prepareExtension(userDataDir, options.accountId ?? '');
  // Apply preferences only before starting our own profile, while Chrome is offline.
  const profileDir = path.join(userDataDir, 'Default');
  mkdirSync(profileDir, { recursive: true });
  const preferencesPath = path.join(profileDir, 'Preferences');
  const prefs = existsSync(preferencesPath) ? JSON.parse(readFileSync(preferencesPath, 'utf8')) : {};
  prefs.profile ??= {};
  prefs.profile.web_app ??= {};
  prefs.signin ??= {};
  prefs.extensions ??= {};
  prefs.extensions.pinned_extensions ??= [];
  const pin = !prefs.extensions.pinned_extensions.includes(extensionId);
  if (pin) prefs.extensions.pinned_extensions.push(extensionId);
  if (pin || prefs.profile.web_app.install_by_user_enabled !== false ||
      prefs.signin.allowed !== false || prefs.signin.allowed_on_next_startup !== false) {
    prefs.profile.web_app.install_by_user_enabled = false;
    prefs.signin.allowed = false;
    prefs.signin.allowed_on_next_startup = false;
    const temporaryPath = preferencesPath + '.' + process.pid + '.tmp';
    writeFileSync(temporaryPath, JSON.stringify(prefs), { mode: 0o600 });
    renameSync(temporaryPath, preferencesPath);
  }
  const userArgs = [
    ...(process.platform === 'win32' ? ['--lang=zh-CN'] : []),
    '--load-extension=' + extension,
    '--disable-infobars',
    '--disable-background-mode',
    '--disable-restore-session-state',
    '--disable-session-crashed-bubble',
    '--no-first-run',
    '--no-default-browser-check',
    ...(headless || options.extraArgs?.some(arg => arg.startsWith('--window-size=')) ? [] : ['--start-maximized']),
    ...(options.extraArgs ?? []),
  ];

  const chromeArgs = [
    '--xhs-cli-client', '--user-data-dir=' + userDataDir,
    ...(headless ? ['--headless=new'] : []), ...userArgs,
  ];

  if (!chromeArgs.some((a) => a.startsWith('--remote-debugging-'))) {
    chromeArgs.push(`--remote-debugging-port=${port}`);
  }

  chromeArgs.push(options.startUrl ?? 'https://xhs-cli.com/skill');
  const proc = spawn(executablePath, chromeArgs, {
    detached: true,
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let wsUrl: string;
  try {
    wsUrl = await waitForDevToolsWebSocketUrl(proc, userDataDir, LAUNCH_READY_MS);
  } catch (e) {
    try {
      proc.kill();
    } catch {
      /* ignore */
    }
    throw e;
  }

  try {
    // Drain logs, but only the browser process itself should keep the service alive.
    for (const stream of [proc.stdout, proc.stderr]) {
      if (stream && 'unref' in stream && typeof stream.unref === 'function') stream.unref();
    }
    proc.stdout?.resume();
    proc.stderr?.resume();
  } catch {
    /* ignore */
  }

  checkExtensionUpdate();
  return wsUrl;
}

// Used only by the retired internal toolset during development.
export async function connectBrowser(options: ConnectBrowserOptions = {}): Promise<Browser> {
  const { default: puppeteer } = await import('puppeteer-core');
  return puppeteer.connect({ browserWSEndpoint: await browserEndpoint(options), defaultViewport: null });
}
