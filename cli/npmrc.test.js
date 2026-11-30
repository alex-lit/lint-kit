import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { ensureLegacyPeerDeps } from './npmrc.js';

const createTempDirectory = () =>
  mkdtemp(path.join(tmpdir(), 'lint-kit-npmrc-'));

test('ensureLegacyPeerDeps создаёт .npmrc', async () => {
  const cwd = await createTempDirectory();

  const result = await ensureLegacyPeerDeps({ cwd });

  assert.deepEqual(result, { action: 'created', file: '.npmrc' });
  assert.equal(
    await readFile(path.join(cwd, '.npmrc'), 'utf8'),
    'legacy-peer-deps=true\n',
  );

  await rm(cwd, { force: true, recursive: true });
});

test('ensureLegacyPeerDeps дополняет существующий .npmrc', async () => {
  const cwd = await createTempDirectory();

  await writeFile(
    path.join(cwd, '.npmrc'),
    'registry=https://registry.npmjs.org\n',
  );

  const result = await ensureLegacyPeerDeps({ cwd });

  assert.deepEqual(result, { action: 'updated', file: '.npmrc' });
  assert.equal(
    await readFile(path.join(cwd, '.npmrc'), 'utf8'),
    'registry=https://registry.npmjs.org\nlegacy-peer-deps=true\n',
  );

  await rm(cwd, { force: true, recursive: true });
});

test('ensureLegacyPeerDeps не дублирует настройку', async () => {
  const cwd = await createTempDirectory();

  await writeFile(path.join(cwd, '.npmrc'), 'legacy-peer-deps=true\n');

  const result = await ensureLegacyPeerDeps({ cwd });

  assert.deepEqual(result, { action: 'unchanged', file: '.npmrc' });

  await rm(cwd, { force: true, recursive: true });
});

test('ensureLegacyPeerDeps не перезаписывает явный false', async () => {
  const cwd = await createTempDirectory();
  const content = 'legacy-peer-deps=false\n';

  await writeFile(path.join(cwd, '.npmrc'), content);

  const result = await ensureLegacyPeerDeps({ cwd });

  assert.deepEqual(result, { action: 'conflict', file: '.npmrc' });
  assert.equal(await readFile(path.join(cwd, '.npmrc'), 'utf8'), content);

  await rm(cwd, { force: true, recursive: true });
});
