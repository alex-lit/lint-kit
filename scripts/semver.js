/** Обновляет версию пакета. */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

import { paint, run, runCapture, runSequence, sayGoodbye } from './run.js';

const MAIN_PACKAGE = '@alexlit/lint-kit';

export const SEMVER_VERSIONS = [
  'patch',
  'minor',
  'major',
  'premajor',
  'preminor',
  'prepatch',
  'prerelease',
];

const USAGE =
  '--patch|--minor|--major|--premajor|--preminor|--prepatch|--prerelease';

/**
 * Разобрать аргументы команды semver.
 *
 * @param {string[]} args - Аргументы командной строки
 *
 * @returns {{ isDryRun: boolean; version: string }} Параметры запуска
 */
export const parseSemverArguments = (args) => {
  let version = 'patch';
  let isDryRun = false;

  args.forEach((arg) => {
    if (arg === '--dry-run') {
      isDryRun = true;
    } else if (arg.startsWith('--') && SEMVER_VERSIONS.includes(arg.slice(2))) {
      version = arg.slice(2);
    } else {
      throw new Error(`Использование: ${USAGE} [--dry-run]`);
    }
  });

  return { isDryRun, version };
};

const readPackageJson = () => JSON.parse(readFileSync('package.json', 'utf8'));

const getLastPackageTag = (name) => {
  const result = runCapture('git', [
    'describe',
    '--tags',
    '--abbrev=0',
    '--match',
    `${name}@*`,
  ]);

  return result.status === 0 ? result.stdout.trim() : '';
};

const getChangelogenArguments = ({ lastTag, name, version }) => {
  const args = [`--${version}`, '--bump'];

  if (lastTag) {
    args.push('--from', lastTag);
  }

  if (name !== MAIN_PACKAGE) {
    args.push('--no-output');
  }

  return args;
};

/**
 * Поднять версию пакета, сделать коммит и тег.
 *
 * @param {string[]} args - Аргументы командной строки
 *
 * @returns {number} Код возврата
 */
export const runSemver = (args) => {
  const { isDryRun, version } = parseSemverArguments(args);
  const { name } = readPackageJson();
  const lastTag = getLastPackageTag(name);
  const changelogenArgs = getChangelogenArguments({ lastTag, name, version });

  const versionLabel = paint('green', version);
  const nameLabel = paint('green', name);

  const message = paint(
    'yellow',
    `Поднимаю ${versionLabel} версию пакета ${nameLabel}...`,
  );

  process.stdout.write(`${message}\n`);

  if (isDryRun) {
    const commitMessage = `chore(${name}): bump version`;
    const tagName = `${name}@<version>`;

    const dryRunLines = [
      `Dry run: changelogen ${changelogenArgs.join(' ')}`,
      `Dry run: git commit -m "${commitMessage}"`,
      `Dry run: git tag -a "${tagName}" -m "${tagName}"`,
    ];

    dryRunLines.forEach((line) => {
      process.stdout.write(`${paint('grey', line)}\n`);
    });

    return 0;
  }

  const changelogenStatus = run('changelogen', changelogenArgs);

  if (changelogenStatus !== 0) {
    return changelogenStatus;
  }

  const { version: newVersion } = readPackageJson();
  const tagName = `${name}@${newVersion}`;

  const status = runSequence([
    ['git', ['add', '.']],
    ['git', ['commit', '-m', `chore(${name}): bump version`]],
    ['git', ['tag', '-a', tagName, '-m', tagName]],
  ]);

  if (status === 0) {
    sayGoodbye();
  }

  return status;
};

const isMain =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === import.meta.filename;

if (isMain) {
  try {
    process.exitCode = runSemver(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`\nОшибка: ${error.message}\n`);
    process.exitCode = 1;
  }
}
