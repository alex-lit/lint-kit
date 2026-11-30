import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  mergeScripts,
  mergeSimpleGitHooks,
  patchPackageJson,
} from './package-json.js';

const SOURCE = `{
\t"name": "fixture",
\t"scripts": {
\t\t"lint": "eslint ."
\t}
}
`;

const HOOKS = {
  'commit-msg': 'npx commitlint --edit',
  'pre-commit': 'npx lint-staged',
};

test('mergeScripts добавляет скрипты и сохраняет табы', () => {
  const result = mergeScripts(SOURCE, { test: 'node --test' });

  assert.deepEqual(result.added, ['test']);
  assert.deepEqual(result.conflicts, []);
  assert.match(result.text, /\t\t"test": "node --test"/);
  assert.match(result.text, /\t\t"lint": "eslint \."/);
  assert.doesNotThrow(() => JSON.parse(result.text));
});

test('mergeScripts создаёт раздел scripts', () => {
  const result = mergeScripts('{\n  "name": "fixture"\n}\n', {
    test: 'node --test',
  });

  assert.deepEqual(JSON.parse(result.text).scripts, { test: 'node --test' });
});

test('mergeScripts не перезаписывает конфликтующий скрипт', () => {
  const result = mergeScripts(SOURCE, { lint: 'eslint --fix' });

  assert.deepEqual(result.conflicts, ['lint']);
  assert.equal(result.text, SOURCE);
});

test('mergeSimpleGitHooks добавляет конфигурацию', () => {
  const result = mergeSimpleGitHooks(SOURCE, HOOKS);

  assert.equal(result.action, 'added');
  assert.deepEqual(JSON.parse(result.text)['simple-git-hooks'], HOOKS);
});

test('mergeSimpleGitHooks идемпотентен', () => {
  const first = mergeSimpleGitHooks(SOURCE, HOOKS);
  const second = mergeSimpleGitHooks(first.text, HOOKS);

  assert.equal(second.action, 'unchanged');
  assert.equal(second.text, first.text);
});

test('mergeSimpleGitHooks не перезаписывает чужую конфигурацию', () => {
  const source = `{
  "simple-git-hooks": {
    "pre-commit": "custom"
  }
}
`;

  const result = mergeSimpleGitHooks(source, HOOKS);

  assert.equal(result.action, 'skipped');
  assert.deepEqual(result.conflicts, ['simple-git-hooks']);
  assert.equal(result.text, source);
});

test('patchPackageJson пишет только при изменениях', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'lint-kit-pkg-'));
  const file = path.join(cwd, 'package.json');

  await writeFile(
    file,
    JSON.stringify({ name: 'fixture', type: 'module' }, undefined, 2),
  );

  const report = await patchPackageJson({
    cwd,
    scripts: { prepare: 'simple-git-hooks' },
    simpleGitHooks: HOOKS,
  });

  assert.deepEqual(report.added, ['prepare']);
  assert.equal(report.hooks, 'added');

  const packageJson = JSON.parse(await readFile(file, 'utf8'));

  assert.equal(packageJson.scripts.prepare, 'simple-git-hooks');
  assert.deepEqual(packageJson['simple-git-hooks'], HOOKS);

  await rm(cwd, { force: true, recursive: true });
});
