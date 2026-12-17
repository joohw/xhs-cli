import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { createConnection } from 'node:net';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { CACHE_DIR } from '../config.js';

const uid = createHash('sha256').update(resolve(CACHE_DIR)).digest('hex').slice(0, 24);
export const socketPath = process.platform === 'win32' ? '\\\\.\\pipe\\xhs-accounts-v5-' + uid : join(tmpdir(), 'xhs-v5-' + uid + '.sock');
export const assets = fileURLToPath(new URL('../../client/extension/', import.meta.url));
const key = JSON.parse(readFileSync(join(assets, 'manifest.json'), 'utf8')).key;
export const extensionId = Array.from(createHash('sha256').update(Buffer.from(key, 'base64')).digest('hex').slice(0,32),
  c => String.fromCharCode(97 + parseInt(c, 16))).join('');

function discover(): Promise<string> {
  return new Promise((resolve, reject) => {
    const socket = createConnection(socketPath);
    let data = '';
    socket.setEncoding('utf8').on('data', chunk => { data += chunk; });
    socket.once('error', reject).once('end', () => resolve(data));
  });
}

export async function prepareExtension(profile: string, id: string) {

  const updater = new URL('../../client/update.mjs', import.meta.url);
  const data = join(CACHE_DIR, 'extension');
  const { resolveExtension } = await import(updater.href);
  const { files }: { files: Record<string, string> } = await resolveExtension(assets, data);
  try { await discover(); }
  catch {
    const child = spawn(process.execPath, [fileURLToPath(new URL('./server.js', import.meta.url))], {
      detached: true, windowsHide: true, stdio: ['ignore','ignore','ignore','ipc']
    });
    try {
      await new Promise<void>((resolve, reject) => {
        child.once('message', () => resolve());
        child.once('error', reject);
        child.once('exit', code => reject(Error('账号服务启动失败 ' + code)));
      });
    } finally { if (child.connected) child.disconnect(); child.unref(); }
    await discover();
  }
  const dir = join(profile, 'xhs-extension');
  mkdirSync(dir, {recursive:true});
  for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content, name.endsWith('.png') ? 'base64' : 'utf8');
  writeFileSync(join(dir, 'bridge.json'), readFileSync(join(CACHE_DIR, 'account-bridge.json')), {mode:0o600});
  writeFileSync(join(dir, 'session.json'), JSON.stringify({id}));
  const check = spawn(process.execPath, [fileURLToPath(updater), 'check', data], {
    detached: true, windowsHide: true, stdio: 'ignore'
  });
  check.unref();
  return dir;
}
