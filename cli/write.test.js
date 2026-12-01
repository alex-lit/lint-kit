import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { getExampleName, writeConfigFile } from './write.js';

const createTempDirectory = () =>
  mkdtemp(path.join(tmpdir(), 'lint-kit-write-'));

test('getExampleName добавляет суффикс .example в конец', () => {
  assert.equal(getExampleName('eslint.config.js'), 'eslint.config.js.example');
  assert.equal(
    getExampleName('.markdownlint.json'),
    '.markdownlint.json.example',
  );
});

test('writeConfigFile создаёт рабочий конфиг без конфликта', async () => {
  const cwd = await createTempDirectory();

  const result = await writeConfigFile({
    collision: false,
    content: 'export default [];\n',
    cwd,
    example: false,
    file: 'eslint.config.js',
    force: false,
  });

  assert.deepEqual(result, { action: 'created', file: 'eslint.config.js' });
  assert.equal(
    await readFile(path.join(cwd, 'eslint.config.js'), 'utf8'),
    'export default [];\n',
  );

  await rm(cwd, { force: true, recursive: true });
});

test('writeConfigFile при коллизии создаёт .example', async () => {
  const cwd = await createTempDirectory();

  const result = await writeConfigFile({
    collision: true,
    content: 'export default [];\n',
    cwd,
    example: false,
    file: 'eslint.config.js',
    force: false,
  });

  assert.deepEqual(result, {
    action: 'example',
    file: 'eslint.config.js.example',
  });

  await rm(cwd, { force: true, recursive: true });
});

test('writeConfigFile не перезаписывает изменённый файл', async () => {
  const cwd = await createTempDirectory();

  await writeFile(path.join(cwd, 'eslint.config.js'), '// мой конфиг\n');

  const result = await writeConfigFile({
    collision: false,
    content: 'export default [];\n',
    cwd,
    example: false,
    file: 'eslint.config.js',
    force: false,
  });

  assert.equal(result.action, 'example');
  assert.equal(
    await readFile(path.join(cwd, 'eslint.config.js'), 'utf8'),
    '// мой конфиг\n',
  );

  await rm(cwd, { force: true, recursive: true });
});

test('writeConfigFile не трогает совпадающий файл', async () => {
  const cwd = await createTempDirectory();
  const content = 'export default [];\n';

  await writeFile(path.join(cwd, 'eslint.config.js'), content);

  const result = await writeConfigFile({
    collision: false,
    content,
    cwd,
    example: false,
    file: 'eslint.config.js',
    force: false,
  });

  assert.deepEqual(result, { action: 'unchanged', file: 'eslint.config.js' });

  await rm(cwd, { force: true, recursive: true });
});

test('writeConfigFile с force создаёт .bak', async () => {
  const cwd = await createTempDirectory();
  const target = path.join(cwd, 'eslint.config.js');

  await writeFile(target, '// старый конфиг\n');

  const result = await writeConfigFile({
    collision: true,
    content: 'export default [];\n',
    cwd,
    example: false,
    file: 'eslint.config.js',
    force: true,
  });

  assert.equal(result.action, 'overwritten');
  assert.equal(await readFile(`${target}.bak`, 'utf8'), '// старый конфиг\n');
  assert.equal(await readFile(target, 'utf8'), 'export default [];\n');

  await rm(cwd, { force: true, recursive: true });
});

test('writeConfigFile не перезаписывает существующий .example', async () => {
  const cwd = await createTempDirectory();

  await writeFile(
    path.join(cwd, 'eslint.config.js.example'),
    '// мой пример\n',
  );

  const result = await writeConfigFile({
    collision: true,
    content: 'export default [];\n',
    cwd,
    example: false,
    file: 'eslint.config.js',
    force: false,
  });

  assert.equal(result.action, 'skipped');

  await rm(cwd, { force: true, recursive: true });
});

test('writeConfigFile с example всегда пишет .example', async () => {
  const cwd = await createTempDirectory();

  const result = await writeConfigFile({
    collision: false,
    content: 'export default [];\n',
    cwd,
    example: true,
    file: 'eslint.config.js',
    force: false,
  });

  assert.deepEqual(result, {
    action: 'example',
    file: 'eslint.config.js.example',
  });

  await rm(cwd, { force: true, recursive: true });
});
