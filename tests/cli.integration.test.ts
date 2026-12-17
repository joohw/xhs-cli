import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

function run(...args: string[]) {
  return spawnSync(process.execPath, ['dist/cli/index.js', ...args], { encoding: 'utf8' });
}

describe('public page CLI', () => {
  it('lists exactly seven page operations', () => {
    const result = run('--help');
    assert.equal(result.status, 0);
    assert.deepEqual(Array.from(result.stdout.matchAll(/^  xhs (\w+)/gm), m => m[1]),
      ['snapshot', 'open', 'click', 'drag', 'fill', 'press', 'scroll']);
  });

  it('rejects retired commands before connecting to a browser', () => {
    for (const command of ['account', 'browser', 'login', 'post', 'metrics', 'recent', 'detail', 'posted', 'draft']) {
      const result = run(command);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /命令或参数错误/);
    }
  });

  it('validates arguments before opening a session', () => {
    for (const args of [['snapshot', 'extra'], ['open', 'file:///test'], ['click'], ['drag','1'], ['fill', '1'], ['press', 'Invalid'], ['scroll', '1.5']]) {
      const result = run(...args);
      assert.equal(result.status, 1);
      assert.equal(result.stdout, '');
    }
  });
});
