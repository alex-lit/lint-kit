#!/usr/bin/env node

/** Проверка .editorconfig. */

import process from 'node:process';

import { paint, run, sayGoodbye } from './run.js';

process.stdout.write(`${paint('yellow', 'Проверяю .editorconfig...')}\n`);

const status = run('editorconfig-checker');

if (status === 0) {
  sayGoodbye();
}

process.exitCode = status;
