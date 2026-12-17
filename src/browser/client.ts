import { extensionId } from '../accounts/extension.js';
import type { ProtocolMapping } from 'devtools-protocol/types/protocol-mapping.js';

type Commands = ProtocolMapping.Commands;
type Point = { x: number; y: number };
type PointerAction =
  | { phase: 'move'; target: Point }
  | { phase: 'press' }
  | { phase: 'scroll'; deltaY: number }
  | { phase: 'drag'; origin: Point; target: Point; last: boolean };

export class Client {
  private seq = 0;
  private sessionId?: string;
  private pointerWorld?: string;
  private pending = new Map<number, (error?: string, result?: unknown) => void>();
  private loaded = new Set<string>();
  private events = new EventTarget();

  constructor(private socket: WebSocket) {
    socket.onmessage = ({ data }) => {
      const msg = JSON.parse(data);
      if (msg.sessionId === this.sessionId && msg.method === 'Runtime.executionContextCreated') {
        const context = msg.params.context;
        // The manifest key fixes the extension ID. Only pointer.js runs in its isolated world.
        if (context.origin === 'chrome-extension://' + extensionId && context.auxData?.type === 'isolated') {
          this.pointerWorld = context.uniqueId;
        }
      }
      if (msg.method === 'Page.lifecycleEvent' && msg.params.name === 'DOMContentLoaded') {
        this.loaded.add(msg.params.loaderId);
        this.events.dispatchEvent(new Event(msg.params.loaderId));
      }
      this.pending.get(msg.id)?.(msg.error?.message, msg.result);
    };
    socket.onclose = () => {
      for (const finish of this.pending.values()) finish('连接已关闭');
    };
  }

  async showPointer(action: PointerAction) {
    if (!this.pointerWorld) await this.send('Runtime.enable');
    if (!this.pointerWorld) throw new Error('当前页面未加载 XHS CLI 指针扩展，请检查插件版本并刷新网页。');
    const { exceptionDetails } = await this.send('Runtime.callFunctionOn', {
      uniqueContextId: this.pointerWorld,
      functionDeclaration: 'function(action) { return globalThis.showXhsPointer(action); }',
      awaitPromise: true,
      arguments: [{ value: action }],
    });
    if (exceptionDetails) throw new Error('显示操作指针失败：' + (exceptionDetails.exception?.description ?? exceptionDetails.text));
  }

  send<K extends keyof Commands>(method: K, ...args: Commands[K]['paramsType']): Promise<Commands[K]['returnType']> {
    return this.request(this.sessionId, method, ...args);
  }

  private request<K extends keyof Commands>(sessionId: string | undefined, method: K, ...args: Commands[K]['paramsType']): Promise<Commands[K]['returnType']> {
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      const finish = (error?: string, result?: unknown) => {
        clearTimeout(timer);
        this.pending.delete(id);
        if (error) reject(new Error(method + '：' + error));
        else resolve(result as Commands[K]['returnType']);
      };
      const timer = setTimeout(() => finish('请求超时'), 15000);
      this.pending.set(id, finish);
      this.socket.send(JSON.stringify({ id, method, params: args[0], sessionId }));
    });
  }

  async refreshPage() {
    const previous = this.sessionId;
    this.sessionId = undefined;
    this.pointerWorld = undefined;
    if (previous) await this.send('Target.detachFromTarget', { sessionId: previous });
    await this.selectPage();
  }

  async attach() {
    const { commandLine } = await this.send('SystemInfo.getInfo');
    if (!commandLine.split(/\s+/).includes('--xhs-cli-client')) throw new Error('端口被其他浏览器占用');
    await this.selectPage();
  }

  private async selectPage() {
    const { targetInfos } = await this.send('Target.getTargets');
    const pages = targetInfos.filter(t => t.type === 'page' && !t.subtype && !t.url.startsWith('chrome-extension://'));
    if (!pages.length) throw new Error('没有可操作的标签页');
    const sessions = await Promise.all(pages.map(async ({ targetId }) => {
      const { sessionId } = await this.send('Target.attachToTarget', { targetId, flatten: true });
      if (pages.length === 1) return sessionId;
      const { result, exceptionDetails } = await this.request(sessionId, 'Runtime.evaluate', {
        expression: 'document.visibilityState', returnByValue: true,
      });
      if (exceptionDetails) throw new Error('无法读取标签页可见性 ' + targetId);
      if (result.value === 'visible') return sessionId;
      await this.send('Target.detachFromTarget', { sessionId });
    }));
    const visible = sessions.filter(id => id !== undefined);
    if (visible.length !== 1) throw new Error('请保留一个可见的 XHS CLI 窗口并选中目标标签页');
    this.sessionId = visible[0];
  }

  async navigate(url: string) {
    await this.send('Page.enable');
    await this.send('Page.setLifecycleEventsEnabled', { enabled: true });
    const { loaderId, errorText } = await this.send('Page.navigate', { url });
    if (errorText) throw new Error('导航失败 ' + errorText);
    if (!loaderId || this.loaded.has(loaderId)) return;
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('等待 DOMContentLoaded 超时')), 30000);
      this.events.addEventListener(loaderId, () => { clearTimeout(timer); resolve(); }, { once: true });
    });
  }

  disconnect() { this.socket.close(); }
}

export async function connectClient(webSocketDebuggerUrl: string) {
  let socket: WebSocket | undefined;
  try {
    const ws = socket = new WebSocket(webSocketDebuggerUrl);
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('WebSocket 连接超时')), 5000);
      ws.onopen = () => { clearTimeout(timer); resolve(); };
      ws.onerror = () => { clearTimeout(timer); reject(new Error('WebSocket 连接失败')); };
    });
    const client = new Client(ws);
    await client.attach();
    return client;
  } catch (error) {
    socket?.close();
    throw new Error('无法连接 XHS CLI。' + String(error));
  }
}
