#!/usr/bin/env node

/** Интерактивное обновление зависимостей. */

import { readFileSync } from 'node:fs';
import process from 'node:process';

import { paint, runSequence, sayGoodbye } from './run.js';

// eslint-disable-next-line unicorn/prefer-json-import -- package.json читается из текущего пакета
const { name } = JSON.parse(readFileSync('package.json', 'utf8'));

const message = `Обновляю зависимости ${name}...`;

process.stdout.write(`${paint('yellow', message)}\n`);

const status = runSequence([
  [
    'npx',
    ['--yes', 'npm-check-updates@21', '--format', 'group', '--interactive'],
  ],
  ['npm', ['install']],
  ['npm', ['dedupe']],
]);

if (status === 0) {
  sayGoodbye();
}

process.exitCode = status;
