import assert from 'node:assert/strict';
import test from 'node:test';

import { getExecCommand, getInstallCommand } from './install.js';

test('getInstallCommand собирает команды установки', () => {
  assert.equal(
    getInstallCommand({ names: ['pkg'], pm: 'npm' }),
    'npm i -D pkg',
  );
  assert.equal(
    getInstallCommand({ names: ['pkg'], pm: 'pnpm' }),
    'pnpm add -D pkg',
  );
  assert.equal(
    getInstallCommand({ names: ['pkg'], pm: 'yarn' }),
    'yarn add -D pkg',
  );
  assert.equal(
    getInstallCommand({ names: ['pkg'], pm: 'bun' }),
    'bun add -d pkg',
  );
});

test('legacy-peer-deps добавляется только для npm', () => {
  assert.equal(
    getInstallCommand({ legacyPeerDeps: true, names: ['pkg'], pm: 'npm' }),
    'npm i -D --legacy-peer-deps pkg',
  );
  assert.equal(
    getInstallCommand({ legacyPeerDeps: true, names: ['pkg'], pm: 'pnpm' }),
    'pnpm add -D pkg',
  );
});

test('getExecCommand собирает запуск бинарника', () => {
  assert.equal(
    getExecCommand({ command: 'simple-git-hooks', pm: 'npm' }),
    'npx simple-git-hooks',
  );
  assert.equal(
    getExecCommand({ command: 'simple-git-hooks', pm: 'yarn' }),
    'yarn exec simple-git-hooks',
  );
});
