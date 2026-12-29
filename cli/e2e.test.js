import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import process from 'node:process';
import test from 'node:test';

const BIN = path.join(import.meta.dirname, '..', 'bin', 'lint-kit.js');

const runCli = (args, cwd) =>
  execFileSync(process.execPath, [BIN, ...args, '--cwd', cwd], {
    encoding: 'utf8',
  });

const runCliWithError = (args, cwd) => {
  try {
    runCli(args, cwd);
  } catch (error) {
    return error;
  }

  return undefined;
};

const createProject = async (packageJson, files = {}) => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'lint-kit-e2e-'));

  await writeFile(
    path.join(cwd, 'package.json'),
    JSON.stringify(packageJson, undefined, 2),
  );
  await Promise.all(
    Object.entries(files).map(([name, content]) =>
      writeFile(path.join(cwd, name), content),
    ),
  );

  return cwd;
};

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));

test('--yes создаёт конфиги и патчит package.json', async () => {
  const cwd = await createProject({ name: 'fixture', type: 'module' });

  const output = runCli(['--yes', '--no-install'], cwd);

  assert.match(output, /eslint\.config\.js: создан/);

  const files = await readdir(cwd);

  [
    'eslint.config.js',
    'prettier.config.js',
    'stylelint.config.js',
    'linthtml.config.js',
    '.markdownlint.json',
    '.lockfile-lintrc.js',
    '.npmpackagejsonlintrc.json',
    'commitlint.config.js',
    'lint-staged.config.js',
  ].forEach((file) => {
    assert.ok(files.includes(file), `нет файла ${file}`);
  });

  const packageJson = await readJson(path.join(cwd, 'package.json'));

  assert.equal(packageJson.scripts.prepare, 'simple-git-hooks');
  assert.deepEqual(packageJson['simple-git-hooks'], {
    'commit-msg': 'npx commitlint --edit',
    'pre-commit': 'npx lint-staged',
  });

  await rm(cwd, { force: true, recursive: true });
});

test('повторный запуск ничего не меняет', async () => {
  const cwd = await createProject({ name: 'idempotent', type: 'module' });

  runCli(['--yes', '--no-install'], cwd);

  const output = runCli(['--yes', '--no-install'], cwd);

  assert.match(output, /eslint\.config\.js: без изменений/);

  const files = await readdir(cwd);

  assert.equal(
    files.filter((file) => file.includes('.example')).length,
    0,
    'не должно появляться .example при повторном запуске',
  );

  await rm(cwd, { force: true, recursive: true });
});

test('при коллизии создаётся .example', async () => {
  const cwd = await createProject(
    { name: 'collision', type: 'module' },
    { 'eslint.config.mjs': 'export default [];\n' },
  );

  runCli(['--yes', '--only', 'eslint', '--no-install'], cwd);

  const files = await readdir(cwd);

  assert.ok(files.includes('eslint.config.js.example'));
  assert.ok(!files.includes('eslint.config.js'));

  await rm(cwd, { force: true, recursive: true });
});

test('--force перезаписывает конфиг с бэкапом', async () => {
  const cwd = await createProject(
    { name: 'force', type: 'module' },
    { 'eslint.config.js': '// старый конфиг\n' },
  );

  runCli(['--yes', '--only', 'eslint', '--no-install', '--force'], cwd);

  assert.equal(
    await readFile(path.join(cwd, 'eslint.config.js.bak'), 'utf8'),
    '// старый конфиг\n',
  );

  await rm(cwd, { force: true, recursive: true });
});

test('--plugins меняет набор плагинов', async () => {
  const cwd = await createProject({ name: 'plugins', type: 'module' });

  runCli(
    [
      '--yes',
      '--only',
      'eslint',
      '--no-install',
      '--plugins',
      'eslint=javascript',
    ],
    cwd,
  );

  const content = await readFile(path.join(cwd, 'eslint.config.js'), 'utf8');

  assert.ok(content.includes('plugins.javascript()'));
  assert.ok(!content.includes('plugins.vue()'));

  await rm(cwd, { force: true, recursive: true });
});

test('typescriptTypeChecked заменяет typescript', async () => {
  const cwd = await createProject({ name: 'type-checked', type: 'module' });

  const output = runCli(
    [
      '--yes',
      '--only',
      'eslint',
      '--no-install',
      '--plugins',
      'eslint=typescript,typescriptTypeChecked',
    ],
    cwd,
  );

  assert.match(output, /ESLint: typescript заменён на typescriptTypeChecked/);

  const content = await readFile(path.join(cwd, 'eslint.config.js'), 'utf8');

  assert.ok(content.includes('plugins.typescriptTypeChecked()'));
  assert.doesNotMatch(content, /plugins\.typescript\(\)/);

  await rm(cwd, { force: true, recursive: true });
});

test('stylelint для npm включает legacy-peer-deps', async () => {
  const cwd = await createProject({ name: 'legacy', type: 'module' });

  const output = runCli(['--yes', '--only', 'stylelint', '--no-install'], cwd);

  assert.match(
    output,
    /npm i -D --legacy-peer-deps @alexlit\/config-stylelint/,
  );
  assert.equal(
    await readFile(path.join(cwd, '.npmrc'), 'utf8'),
    'legacy-peer-deps=true\n',
  );

  await rm(cwd, { force: true, recursive: true });
});

test('--no-npmrc не создаёт .npmrc', async () => {
  const cwd = await createProject({ name: 'no-npmrc', type: 'module' });

  const output = runCli(
    ['--yes', '--only', 'stylelint', '--no-install', '--no-npmrc'],
    cwd,
  );

  assert.match(
    output,
    /npm i -D --legacy-peer-deps @alexlit\/config-stylelint/,
  );

  const files = await readdir(cwd);

  assert.ok(!files.includes('.npmrc'));

  await rm(cwd, { force: true, recursive: true });
});

test('eslint без stylelint не включает legacy-peer-deps', async () => {
  const cwd = await createProject({ name: 'no-legacy', type: 'module' });

  const output = runCli(['--yes', '--only', 'eslint', '--no-install'], cwd);

  assert.doesNotMatch(output, /legacy-peer-deps/);

  await rm(cwd, { force: true, recursive: true });
});

test('pnpm не добавляет legacy-peer-deps', async () => {
  const cwd = await createProject({ name: 'pnpm-legacy', type: 'module' });

  const output = runCli(
    ['--yes', '--only', 'stylelint', '--no-install', '--pm', 'pnpm'],
    cwd,
  );

  assert.match(output, /pnpm add -D @alexlit\/config-stylelint/);
  assert.doesNotMatch(output, /legacy-peer-deps/);

  await rm(cwd, { force: true, recursive: true });
});

test('--no-scripts не трогает package.json', async () => {
  const cwd = await createProject({ name: 'no-scripts', type: 'module' });

  runCli(['--yes', '--only', 'eslint', '--no-install', '--no-scripts'], cwd);

  const packageJson = await readJson(path.join(cwd, 'package.json'));

  assert.equal(packageJson.scripts, undefined);
  assert.equal(packageJson['simple-git-hooks'], undefined);

  await rm(cwd, { force: true, recursive: true });
});

test('--dry-run не создаёт файлов', async () => {
  const cwd = await createProject({ name: 'dry-run', type: 'module' });

  const output = runCli(['--yes', '--no-install', '--dry-run'], cwd);

  assert.match(output, /Dry run/);
  assert.deepEqual(await readdir(cwd), ['package.json']);

  await rm(cwd, { force: true, recursive: true });
});

test('--only работает без TTY', async () => {
  const cwd = await createProject({ name: 'only', type: 'module' });

  const output = runCli(['--only', 'eslint', '--no-install', '--dry-run'], cwd);

  assert.match(output, /ESLint: 14 плагинов/);
  assert.deepEqual(await readdir(cwd), ['package.json']);

  await rm(cwd, { force: true, recursive: true });
});

test('без --yes в non-TTY нужен явный выбор', async () => {
  const cwd = await createProject({ name: 'no-tty', type: 'module' });
  const error = runCliWithError(['--no-install'], cwd);

  assert.equal(error.status, 1);
  assert.match(error.stderr, /Используйте --yes или --only/);

  await rm(cwd, { force: true, recursive: true });
});

test('CJS-проект отклоняется без изменений', async () => {
  const cwd = await createProject({ name: 'cjs' });
  const error = runCliWithError(['--yes', '--no-install'], cwd);

  assert.equal(error.status, 1);
  assert.match(error.stderr, /ESM-проектах/);
  assert.deepEqual(await readdir(cwd), ['package.json']);

  await rm(cwd, { force: true, recursive: true });
});

test('без package.json установщик падает', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'lint-kit-nopkg-'));
  const error = runCliWithError(['--yes', '--no-install'], cwd);

  assert.equal(error.status, 1);
  assert.match(error.stderr, /нет package\.json/);

  await rm(cwd, { force: true, recursive: true });
});
