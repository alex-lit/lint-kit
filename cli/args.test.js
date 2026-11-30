import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';

import { parseArguments } from './args.js';

test('--only разбирается в список пакетов', () => {
  const flags = parseArguments(['--only', 'eslint, prettier']);

  assert.deepEqual(flags.only, ['eslint', 'prettier']);
  assert.equal(flags.yes, false);
});

test('--plugins поддерживает повторение и запятые', () => {
  const flags = parseArguments([
    '--plugins',
    'eslint=javascript,vue',
    '--plugins',
    'prettier=sh',
  ]);

  assert.deepEqual(flags.plugins, {
    eslint: ['javascript', 'vue'],
    prettier: ['sh'],
  });
});

test('--plugins требует формат пакет=плагин', () => {
  assert.throws(
    () => parseArguments(['--plugins', 'eslint']),
    /Неверный формат --plugins/,
  );
});

test('--no-install и --no-scripts выключают шаги', () => {
  const flags = parseArguments(['--no-install', '--no-scripts']);

  assert.equal(flags.install, false);
  assert.equal(flags.scripts, false);
});

test('--cwd приводится к абсолютному пути', () => {
  const flags = parseArguments(['--cwd', 'fixtures']);

  assert.equal(flags.cwd, path.resolve('fixtures'));
});

test('--dry-run и --force включаются флагами', () => {
  const flags = parseArguments(['--dry-run', '--force', '--example']);

  assert.equal(flags.dryRun, true);
  assert.equal(flags.force, true);
  assert.equal(flags.example, true);
});
