import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CACHE_DIR, ACCOUNTS_REGISTRY_PATH, ACCOUNTS_ROOT, BROWSER_USER_DATA_DIR } from '../config.js';
import { browserEndpoint } from '../browser/cdp_browser.js';
import { connectClient } from '../browser/client.js';
import { actOnNode, drag, readTree } from '../browser/tree.js';

const help = [
  'xhs-cli · 当前页面',
  '  xhs snapshot           读取当前页面树',
  '  xhs open <url>         在当前标签页打开 HTTP 或 HTTPS 网址',
  '  xhs click <ref>        点击节点',
  '  xhs drag <from> <to>    拖拽两个节点引用或两个视口坐标，如 "[100,80]" "[300,80]"',
  '  xhs fill <ref> <text>  替换文本',
  '  xhs press <key>        按键，例如 Enter、Tab、Escape',
  '  xhs scroll <pixels>    垂直滚动，向上用负数',
  '使用最新页面树中方括号内的引用数字。',
].join('\n');
const arity = new Map([['snapshot', 0], ['open', 1], ['click', 1], ['drag', 2], ['fill', 2], ['press', 1], ['scroll', 1]]);
const keys: Record<string, number> = { Enter: 13, Tab: 9, Escape: 27, Backspace: 8, ArrowDown: 40, ArrowUp: 38, ArrowLeft: 37, ArrowRight: 39, Delete: 46, Home: 36, End: 35 };

function currentProfile() {
  if (existsSync(join(CACHE_DIR, 'switching'))) throw Error('账号切换中，请稍后重试。');
  if (!existsSync(ACCOUNTS_REGISTRY_PATH)) return {userDataDir:BROWSER_USER_DATA_DIR, accountId:''};
  const registry = JSON.parse(readFileSync(ACCOUNTS_REGISTRY_PATH, 'utf8'));
  if (registry.version !== 1 || !registry.accounts || typeof registry.accounts !== 'object') throw new Error('账号注册表格式无效。');
  if (registry.currentAccount === null) return {userDataDir:BROWSER_USER_DATA_DIR, accountId:''};
  const slug = registry.currentAccount;
  if (typeof slug !== 'string' || !/^[a-zA-Z0-9._-]+$/.test(slug) || ['.', '..'].includes(slug) || !Object.hasOwn(registry.accounts, slug)) {
    throw new Error('账号注册表没有有效的当前账号。');
  }
  return {userDataDir:registry.accounts[slug].browserDataDir || join(ACCOUNTS_ROOT, slug, 'browser-data'), accountId:slug};
}

export async function runCli([command, ...args]: string[]): Promise<void> {
  if ((!command || ['help', '--help', '-h'].includes(command)) && !args.length) { console.log(help); return; }
  if (arity.get(command) !== args.length) throw new Error('命令或参数错误。\n' + help);
  const [arg, value] = args;
  if (command === 'open' && (!URL.canParse(arg) || !/^https?:\/\//i.test(arg))) throw new Error('仅支持 HTTP 或 HTTPS 网址。');
  if (command === 'press' && !Object.hasOwn(keys, arg)) throw new Error('支持的按键 ' + Object.keys(keys).join(', '));
  if (command === 'scroll' && (!/^-?\d+$/.test(arg) || !Number.isSafeInteger(Number(arg)))) throw new Error('滚动距离必须为整数。');
  const browser = await connectClient(await browserEndpoint(currentProfile()));
  try {
    if (command === 'fill' || command === 'press') await browser.send('Page.bringToFront');
    switch (command) {
      case 'open':
        await browser.navigate(new URL(arg).href);
        break;
      case 'drag':
        await drag(browser, arg, value);
        break;
      case 'click':
      case 'fill':
        await actOnNode(browser, arg, value);
        break;
      case 'press':
        for (const type of ['keyDown', 'keyUp'] as const) {
          await browser.send('Input.dispatchKeyEvent', {
            type, key: arg, code: arg, windowsVirtualKeyCode: keys[arg],
            text: arg === 'Enter' && type === 'keyDown' ? '\r' : undefined,
          });
        }
        break;
      case 'scroll':
        const { cssVisualViewport } = await browser.send('Page.getLayoutMetrics');
        const point = { x: cssVisualViewport.clientWidth / 2, y: cssVisualViewport.clientHeight / 2 };
        await browser.showPointer({phase: 'move', target: point});
        await browser.showPointer({phase: 'scroll', deltaY: Number(arg)});
        await browser.send('Input.dispatchMouseEvent', {
          type: 'mouseWheel', ...point,
          deltaX: 0, deltaY: Number(arg),
        });
        break;
    }
    if (command === 'click' || command === 'press') await browser.refreshPage();
    console.log((await readTree(browser)).text);
  } finally {
    await browser.disconnect();
  }
}
