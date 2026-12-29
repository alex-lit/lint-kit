/** Релиз пакета: проверка registry, bump версии, push в Git и npm publish. */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

import { paint, run, runCapture, sayGoodbye } from './run.js';
import { runSemver, SEMVER_VERSIONS } from './semver.js';

const USAGE = SEMVER_VERSIONS.join('|');

/**
 * Разобрать аргументы команды release.
 *
 * @param {string[]} args - Аргументы командной строки
 *
 * @returns {{ isDryRun: boolean; version: string }} Параметры запуска
 */
export const parseReleaseArguments = (args) => {
  let version = 'patch';
  let isDryRun = false;

  args.forEach((arg) => {
    if (arg === '--dry-run') {
      isDryRun = true;
    } else if (SEMVER_VERSIONS.includes(arg)) {
      version = arg;
    } else {
      throw new Error(`Использование: ${USAGE} [--dry-run]`);
    }
  });

  return { isDryRun, version };
};

const readPackageJson = () => JSON.parse(readFileSync('package.json', 'utf8'));

const checkRegistry = (name, version) =>
  runCapture('npm', ['view', `${name}@>${version}`, 'version']);

const main = () => {
  const { isDryRun, version } = parseReleaseArguments(process.argv.slice(2));
  const packageJson = readPackageJson();
  const registryResult = checkRegistry(packageJson.name, packageJson.version);

  if (registryResult.status !== 0 && !registryResult.stderr.includes('E404')) {
    process.stderr.write(registryResult.stderr);

    const errorMessage = paint(
      'yellow',
      `Не удалось проверить версии ${packageJson.name} в registry.`,
    );

    process.stderr.write(`${errorMessage}\n`);

    return 1;
  }

  const higherVersion = registryResult.stdout.trim();

  if (higherVersion) {
    const higherLabel = paint('green', higherVersion);
    const currentLabel = paint('green', packageJson.version);

    const registryMessage = paint(
      'yellow',
      `В registry уже есть ${packageJson.name}@${higherLabel}, это выше текущей версии ${currentLabel}.`,
    );

    const syncMessage = paint(
      'yellow',
      'Сначала синхронизируйте версию в git с registry, иначе npm publish завершится ошибкой.',
    );

    process.stdout.write(`${registryMessage}\n${syncMessage}\n`);

    return 1;
  }

  const semverStatus = runSemver([
    `--${version}`,
    ...(isDryRun ? ['--dry-run'] : []),
  ]);

  if (semverStatus !== 0) {
    return semverStatus;
  }

  if (isDryRun) {
    process.stdout.write(
      `${paint('grey', 'Dry run: git push --follow-tags')}\n`,
    );
    process.stdout.write(`${paint('grey', 'Dry run: npm publish')}\n`);

    return 0;
  }

  const { name, version: newVersion } = readPackageJson();
  const releaseLabel = paint('green', `${name}@${newVersion}`);
  const releaseMessage = paint('yellow', `Релиз пакета ${releaseLabel}...`);

  process.stdout.write(`${releaseMessage}\n`);

  const pushMessage = paint('yellow', 'Пушу коммит и тег в git...');

  process.stdout.write(`${pushMessage}\n`);

  const pushStatus = run('git', ['push', '--follow-tags']);

  if (pushStatus !== 0) {
    return pushStatus;
  }

  const publishMessage = paint(
    'yellow',
    'Публикую пакет в registry.npmjs.org...',
  );

  process.stdout.write(`${publishMessage}\n`);

  const publishStatus = run('npm', ['publish']);

  if (publishStatus !== 0) {
    return publishStatus;
  }

  sayGoodbye();

  return 0;
};

const isMain =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === import.meta.filename;

if (isMain) {
  try {
    process.exitCode = main();
  } catch (error) {
    process.stderr.write(`\nОшибка: ${error.message}\n`);
    process.exitCode = 1;
  }
}
