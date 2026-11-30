#!/usr/bin/env node

/** Точка входа интерактивного установщика Lint Kit. */

import process from 'node:process';

import { MIN_NODE_VERSION } from '../cli/catalog.js';
import { assertNodeVersion } from '../cli/project.js';

const reportError = (error) => {
  process.stderr.write(`\nОшибка: ${error.message}\n`);
  process.exitCode = 1;
};

process.stdout.on('error', (error) => {
  if (error.code !== 'EPIPE') {
    throw error;
  }
});

try {
  assertNodeVersion(process.versions.node, MIN_NODE_VERSION);

  // eslint-disable-next-line import-x/no-useless-path-segments -- Node.js ESM требует явный index.js
  const { run } = await import('../cli/index.js');

  await run(process.argv.slice(2));
} catch (error) {
  reportError(error);
}
