import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CACHE_DIR } from '../config.js';

export const assets = fileURLToPath(new URL('../../client/extension/', import.meta.url));
const updater = new URL('../../client/update.mjs', import.meta.url);
const data = join(CACHE_DIR, 'extension');
const key = JSON.parse(readFileSync(join(assets, 'manifest.json'), 'utf8')).key;
export const extensionId = Array.from(createHash('sha256').update(Buffer.from(key, 'base64')).digest('hex').slice(0,32),
  c => String.fromCharCode(97 + parseInt(c, 16))).join('');

export async function prepareExtension(profile: string, id: string) {
  const { resolveExtension } = await import(updater.href);
  const { files }: { files: Record<string, string> } = await resolveExtension(assets, data);
  const dir = join(profile, 'xhs-extension');
  mkdirSync(dir, {recursive:true});
  for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content, name.endsWith('.png') ? 'base64' : 'utf8');
  writeFileSync(join(dir, 'bridge.json'), readFileSync(join(CACHE_DIR, 'account-bridge.json')), {mode:0o600});
  writeFileSync(join(dir, 'session.json'), JSON.stringify({id}));
  return dir;
}

export function checkExtensionUpdate() {
  const check = spawn(process.execPath, [fileURLToPath(updater), 'check', data], {
    detached: true, windowsHide: true, stdio: 'ignore'
  });
  check.unref();
}
