#!/usr/bin/env node

/** Переустановка зависимостей с нуля. */

import { readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

import { paint, runSequence, sayGoodbye } from './run.js';

const removeNodeModules = (dir) => {
  readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    if (!entry.isDirectory() || entry.name === '.git') {
      return;
    }

    const fullPath = path.join(dir, entry.name);

    if (entry.name === 'node_modules') {
      rmSync(fullPath, { force: true, recursive: true });
    } else {
      removeNodeModules(fullPath);
    }
  });
};

process.stdout.write(`${paint('yellow', 'Устанавливаю зависимости...')}\n`);

removeNodeModules(process.cwd());
rmSync('package-lock.json', { force: true });

const status = runSequence([
  ['npm', ['install']],
  ['npm', ['dedupe']],
]);

if (status === 0) {
  sayGoodbye();
}

process.exitCode = status;
