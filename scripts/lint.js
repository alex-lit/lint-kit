#!/usr/bin/env node

/** Запуск линтеров проекта. */

import path from 'node:path';
import process from 'node:process';

import { paint, run, sayGoodbye } from './run.js';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');

const FILES = {
  css: '**/*.{css,pcss,postcss,sass,scss,vue}',
  es: './**/*{.cjs,.mjs,.js,.jsx,.ts,.tsx,.vue,.json,.yaml,.yml}',
  html: '**/*.html',
  md: '**/*.md',
};

const LINTER_ORDER = ['es', 'html', 'md', 'npm', 'css'];

const printHeader = (name, target) => {
  process.stdout.write(
    `${paint('yellow', name)} ${paint('grey', '->')} ${paint('cyan', target)}\n`,
  );
};

const printAutofix = () => {
  process.stdout.write(`${paint('grey', 'autofix:')} true\n`);
};

const runEs = (isFix) => {
  printHeader('eslint', FILES.es);

  if (isFix) {
    printAutofix();
  }

  return run('eslint', [FILES.es, ...(isFix ? ['--fix'] : [])]);
};

const runCss = (isFix) => {
  printHeader('stylelint', FILES.css);

  if (isFix) {
    printAutofix();
  }

  return run('stylelint', [
    FILES.css,
    ...(isFix ? ['--fix'] : []),
    '--allow-empty-input',
    '--ignore-path',
    '.gitignore',
  ]);
};

const runMd = (isFix) => {
  printHeader('markdownlint', FILES.md);

  if (!isFix) {
    return run('markdownlint', [FILES.md]);
  }

  printAutofix();

  const prettierStatus = run('prettier', ['--write', FILES.md]);
  const markdownlintStatus = run('markdownlint', [FILES.md, '--fix']);

  return prettierStatus === 0 ? markdownlintStatus : prettierStatus;
};

const runHtml = () => {
  printHeader('htmllint', FILES.html);

  return run('linthtml', [FILES.html]);
};

const runNpm = () => {
  printHeader('npmlint', '. ./packages');

  const npmStatus = run('npmPkgJsonLint', ['.', './packages']);

  printHeader('lockfilelint', 'package-lock.json');

  const lockfileStatus = run('lockfile-lint', [
    '--type',
    'npm',
    '--path',
    'package-lock.json',
  ]);

  return npmStatus === 0 ? lockfileStatus : npmStatus;
};

const LINTERS = {
  css: runCss,
  es: runEs,
  html: runHtml,
  md: runMd,
  npm: runNpm,
};

const parseArguments = (args) => {
  let linter;
  let isFix = false;

  args.forEach((arg) => {
    if (arg === 'fix' || arg === '--fix') {
      isFix = true;
    } else if (linter === undefined && Object.hasOwn(LINTERS, arg)) {
      linter = arg;
    } else {
      throw new Error(`Неизвестный аргумент: ${arg}`);
    }
  });

  return { isFix, linter };
};

try {
  const { isFix, linter } = parseArguments(process.argv.slice(2));

  process.chdir(ROOT_DIR);

  const linters = linter ? [linter] : LINTER_ORDER;

  let status = 0;

  linters.forEach((name) => {
    const current = LINTERS[name](isFix);

    if (status === 0) {
      status = current;
    }
  });

  if (linter === undefined && status === 0) {
    sayGoodbye();
  }

  process.exitCode = status;
} catch (error) {
  process.stderr.write(`\nОшибка: ${error.message}\n`);
  process.exitCode = 1;
}
