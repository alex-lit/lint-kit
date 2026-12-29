#!/usr/bin/env node

/** Проверка устаревших пакетов. */

import process from 'node:process';

import { paint, run, sayGoodbye } from './run.js';

process.stdout.write(
  `${paint('yellow', 'Проверяю наличие устаревших пакетов...')}\n`,
);

const status = run('npm', ['outdated']);

if (status === 0) {
  sayGoodbye();
}

process.exitCode = status;
