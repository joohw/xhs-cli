import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CACHE_DIR, ACCOUNTS_REGISTRY_PATH, ACCOUNTS_ROOT, BROWSER_USER_DATA_DIR } from '../config.js';

export function currentProfile() {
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
