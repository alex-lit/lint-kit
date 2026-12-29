import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  assertEsm,
  detectConfigs,
  detectPackageManager,
  isDependencyInstalled,
  isVersionAtLeast,
  readPackageJson,
} from './project.js';

const createProject = async (files) => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'lint-kit-project-'));

  await Promise.all(
    Object.entries(files).map(([name, content]) =>
      writeFile(path.join(cwd, name), content),
    ),
  );

  return cwd;
};

test('isVersionAtLeast сравнивает версии', () => {
  assert.equal(isVersionAtLeast('22.22.2', '22.22.2'), true);
  assert.equal(isVersionAtLeast('22.22.1', '22.22.2'), false);
  assert.equal(isVersionAtLeast('22.22', '22.22.2'), false);
  assert.equal(isVersionAtLeast('24.15.0', '22.22.2'), true);
  assert.equal(isVersionAtLeast('20.19.0', '22.22.2'), false);
});

test('readPackageJson сообщает об отсутствии package.json', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'lint-kit-empty-'));

  await assert.rejects(() => readPackageJson(cwd), /нет package.json/);

  await rm(cwd, { force: true, recursive: true });
});

test('assertEsm требует type module', () => {
  assert.doesNotThrow(() => assertEsm({ type: 'module' }));
  assert.throws(
    () => assertEsm({ type: 'commonjs' }),
    /работает только в ESM-проектах/,
  );
});

test('detectPackageManager учитывает packageManager', async () => {
  const cwd = await createProject({
    'package.json': JSON.stringify({ packageManager: 'pnpm@10.0.0' }),
  });

  assert.equal(
    await detectPackageManager({
      cwd,
      packageJson: { packageManager: 'pnpm@10.0.0' },
    }),
    'pnpm',
  );

  await rm(cwd, { force: true, recursive: true });
});

test('detectPackageManager находит lock-файл', async () => {
  const cwd = await createProject({ 'yarn.lock': '' });

  assert.equal(await detectPackageManager({ cwd, packageJson: {} }), 'yarn');

  await rm(cwd, { force: true, recursive: true });
});

test('detectPackageManager по умолчанию npm', async () => {
  const cwd = await createProject({ 'package.json': '{}' });

  assert.equal(await detectPackageManager({ cwd, packageJson: {} }), 'npm');

  await rm(cwd, { force: true, recursive: true });
});

test('detectPackageManager проверяет --pm', async () => {
  const cwd = await createProject({ 'package.json': '{}' });

  await assert.rejects(
    () => detectPackageManager({ cwd, forced: 'unknown', packageJson: {} }),
    /Неизвестный пакетный менеджер/,
  );

  await rm(cwd, { force: true, recursive: true });
});

test('detectConfigs находит файлы и ключи package.json', async () => {
  const cwd = await createProject({
    '.lockfile-lintrc.js':
      "export { default } from '@alexlit/config-npmlint/lockfile-lint';\n",
    'eslint.config.mjs': 'export default [];',
    'package.json': JSON.stringify({ prettier: {} }),
  });

  const configs = await detectConfigs(cwd, { prettier: {} });

  assert.equal(configs.eslint, 'eslint.config.mjs');
  assert.equal(configs.lockfilelint, '.lockfile-lintrc.js');
  assert.equal(configs.prettier, 'package.json#prettier');
  assert.equal(configs.stylelint, undefined);

  await rm(cwd, { force: true, recursive: true });
});

test('isDependencyInstalled проверяет все разделы', () => {
  assert.equal(
    isDependencyInstalled({ devDependencies: { eslint: '1.0.0' } }, 'eslint'),
    true,
  );
  assert.equal(isDependencyInstalled({}, 'eslint'), false);
});
