/** Установка пакетов и запуск git-хуков. */

import { spawn, spawnSync } from 'node:child_process';
import process from 'node:process';

/** Команды и lock-файлы поддерживаемых пакетных менеджеров. */
export const PACKAGE_MANAGERS = {
  bun: {
    add: ['add', '-d'],
    exec: ['bunx'],
    lockfiles: ['bun.lockb', 'bun.lock'],
    title: 'bun',
  },
  npm: {
    add: ['i', '-D'],
    exec: ['npx'],
    lockfiles: ['package-lock.json'],
    title: 'npm',
  },
  pnpm: {
    add: ['add', '-D'],
    exec: ['pnpm', 'exec'],
    lockfiles: ['pnpm-lock.yaml'],
    title: 'pnpm',
  },
  yarn: {
    add: ['add', '-D'],
    exec: ['yarn', 'exec'],
    lockfiles: ['yarn.lock'],
    title: 'yarn',
  },
};

const getInstallArguments = ({ legacyPeerDeps, names, pm }) => [
  ...PACKAGE_MANAGERS[pm].add,
  ...(legacyPeerDeps && pm === 'npm' ? ['--legacy-peer-deps'] : []),
  ...names,
];

const run = (command, args, cwd) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      shell: process.platform === 'win32',
      stdio: 'inherit',
    });

    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) {
        resolve();

        return;
      }

      reject(
        new Error(
          `Команда завершилась с кодом ${code}: ${command} ${args.join(' ')}`,
        ),
      );
    });
  });

/**
 * Собрать команду установки для вывода пользователю.
 *
 * @param {object} options - Параметры
 * @param {boolean} [options.legacyPeerDeps] - Добавить `--legacy-peer-deps` для
 *   npm
 * @param {string} options.pm - Пакетный менеджер
 * @param {string[]} options.names - Имена пакетов
 *
 * @returns {string} Команда для терминала
 */
export const getInstallCommand = ({ legacyPeerDeps = false, names, pm }) =>
  [pm, ...getInstallArguments({ legacyPeerDeps, names, pm })].join(' ');

/**
 * Собрать команду запуска бинарника пакетного менеджера.
 *
 * @param {object} options - Параметры
 * @param {string} options.command - Имя бинарника
 * @param {string} options.pm - Пакетный менеджер
 *
 * @returns {string} Команда для терминала
 */
export const getExecCommand = ({ command, pm }) =>
  [...PACKAGE_MANAGERS[pm].exec, command].join(' ');

/**
 * Установить пакеты в проект.
 *
 * @param {object} options - Параметры
 * @param {string} options.cwd - Каталог проекта
 * @param {boolean} [options.legacyPeerDeps] - Добавить `--legacy-peer-deps` для
 *   npm
 * @param {string[]} options.names - Имена пакетов
 * @param {string} options.pm - Пакетный менеджер
 */
export const installPackages = async ({
  cwd,
  legacyPeerDeps = false,
  names,
  pm,
}) => {
  if (names.length === 0) {
    return;
  }

  await run(pm, getInstallArguments({ legacyPeerDeps, names, pm }), cwd);
};

/**
 * Проверить, что каталог находится внутри git-репозитория.
 *
 * @param {string} cwd - Каталог проекта
 *
 * @returns {boolean} `true`, если это git-репозиторий
 */
export const isGitRepository = (cwd) => {
  // eslint-disable-next-line sonarjs/no-os-command-from-path -- git ожидается в PATH пользователя
  const result = spawnSync('git', ['rev-parse', '--is-inside-work-tree'], {
    cwd,
    stdio: 'ignore',
  });

  return result.status === 0;
};

/**
 * Установить git-хуки через simple-git-hooks.
 *
 * @param {object} options - Параметры
 * @param {string} options.cwd - Каталог проекта
 * @param {string} options.pm - Пакетный менеджер
 */
export const installGitHooks = async ({ cwd, pm }) => {
  const [command, ...args] = PACKAGE_MANAGERS[pm].exec;

  await run(command, [...args, 'simple-git-hooks'], cwd);
};
