/** Работа с проектом пользователя: package.json, пакетный менеджер, конфиги. */

import { access, readFile } from 'node:fs/promises';
import path from 'node:path';

import { PACKAGE_MANAGERS } from './install.js';

/** Известные имена конфигов для каждого инструмента. */
const CONFIG_VARIANTS = {
  'commitlint': [
    'commitlint.config.js',
    'commitlint.config.cjs',
    'commitlint.config.mjs',
    'commitlint.config.ts',
    'commitlint.config.cts',
    'commitlint.config.mts',
    '.commitlintrc',
    '.commitlintrc.json',
    '.commitlintrc.yaml',
    '.commitlintrc.yml',
    '.commitlintrc.js',
    '.commitlintrc.cjs',
    '.commitlintrc.mjs',
    '.commitlintrc.ts',
    '.commitlintrc.cts',
    '.commitlintrc.mts',
  ],
  'eslint': [
    'eslint.config.js',
    'eslint.config.mjs',
    'eslint.config.cjs',
    'eslint.config.ts',
    'eslint.config.mts',
    'eslint.config.cts',
  ],
  'htmllint': [
    'linthtml.config.js',
    'linthtml.config.mjs',
    'linthtml.config.cjs',
    '.linthtmlrc',
    '.linthtmlrc.json',
    '.linthtmlrc.yaml',
    '.linthtmlrc.yml',
    '.linthtmlrc.js',
    '.linthtmlrc.cjs',
    '.linthtmlrc.mjs',
  ],
  'lint-staged': [
    'lint-staged.config.js',
    'lint-staged.config.mjs',
    'lint-staged.config.cjs',
    'lint-staged.config.ts',
    'lint-staged.config.mts',
    'lint-staged.config.cts',
    '.lintstagedrc',
    '.lintstagedrc.json',
    '.lintstagedrc.yaml',
    '.lintstagedrc.yml',
    '.lintstagedrc.js',
    '.lintstagedrc.cjs',
    '.lintstagedrc.mjs',
    '.lintstagedrc.ts',
    '.lintstagedrc.cts',
    '.lintstagedrc.mts',
  ],
  'lockfilelint': [
    '.lockfile-lintrc',
    '.lockfile-lintrc.json',
    '.lockfile-lintrc.yaml',
    '.lockfile-lintrc.yml',
    '.lockfile-lintrc.js',
    '.lockfile-lintrc.cjs',
    '.lockfile-lintrc.mjs',
    'lockfile-lint.config.js',
    'lockfile-lint.config.cjs',
    'lockfile-lint.config.mjs',
  ],
  'markdownlint': [
    '.markdownlint.json',
    '.markdownlint.jsonc',
    '.markdownlint.yaml',
    '.markdownlint.yml',
    '.markdownlint.js',
    '.markdownlint.cjs',
    '.markdownlint.mjs',
  ],
  'npmlint': [
    '.npmpackagejsonlintrc',
    '.npmpackagejsonlintrc.json',
    '.npmpackagejsonlintrc.yaml',
    '.npmpackagejsonlintrc.yml',
    '.npmpackagejsonlintrc.js',
    '.npmpackagejsonlintrc.cjs',
    '.npmpackagejsonlintrc.mjs',
  ],
  'prettier': [
    'prettier.config.js',
    'prettier.config.mjs',
    'prettier.config.cjs',
    'prettier.config.ts',
    'prettier.config.mts',
    'prettier.config.cts',
    '.prettierrc',
    '.prettierrc.json',
    '.prettierrc.json5',
    '.prettierrc.yaml',
    '.prettierrc.yml',
    '.prettierrc.js',
    '.prettierrc.cjs',
    '.prettierrc.mjs',
    '.prettierrc.toml',
  ],
  'stylelint': [
    'stylelint.config.js',
    'stylelint.config.mjs',
    'stylelint.config.cjs',
    'stylelint.config.ts',
    'stylelint.config.mts',
    'stylelint.config.cts',
    '.stylelintrc',
    '.stylelintrc.json',
    '.stylelintrc.yaml',
    '.stylelintrc.yml',
    '.stylelintrc.js',
    '.stylelintrc.cjs',
    '.stylelintrc.mjs',
  ],
};

/** Ключи в package.json, которые заменяют отдельный файл конфига. */
const PACKAGE_PROPS = {
  'commitlint': ['commitlint'],
  'htmllint': ['linthtmlConfig'],
  'lint-staged': ['lint-staged'],
  'lockfilelint': ['lockfile-lint'],
  'npmlint': ['npmpackagejsonlint'],
  'prettier': ['prettier'],
  'stylelint': ['stylelint'],
};

const fileExists = async (file) => {
  try {
    await access(file);

    return true;
  } catch {
    return false;
  }
};

/**
 * Сравнить версии Node.js.
 *
 * @param {string} current - Текущая версия
 * @param {string} minimum - Минимальная версия
 *
 * @returns {boolean} `true`, если текущая версия не меньше минимальной
 */
export const isVersionAtLeast = (current, minimum) => {
  const currentParts = current.split('.').map(Number);
  const minimumParts = minimum.split('.').map(Number);

  const differenceIndex = minimumParts.findIndex(
    (part, index) => (currentParts[index] ?? 0) !== part,
  );

  return (
    differenceIndex === -1 ||
    (currentParts[differenceIndex] ?? 0) > minimumParts[differenceIndex]
  );
};

/**
 * Проверить версию Node.js.
 *
 * @param {string} current - Текущая версия
 * @param {string} minimum - Минимальная версия
 */
export const assertNodeVersion = (current, minimum) => {
  if (!isVersionAtLeast(current, minimum)) {
    throw new Error(
      `Нужен Node.js >= ${minimum}, сейчас ${current}. Обновите Node.js и повторите установку.`,
    );
  }
};

/**
 * Прочитать package.json проекта.
 *
 * @param {string} cwd - Каталог проекта
 *
 * @returns {Promise<{ data: object; file: string }>} Содержимое и путь
 */
export const readPackageJson = async (cwd) => {
  const file = path.join(cwd, 'package.json');

  let text;

  try {
    text = await readFile(file, 'utf8');
  } catch {
    throw new Error(
      `В каталоге ${cwd} нет package.json. Запустите установщик из корня проекта.`,
    );
  }

  try {
    return { data: JSON.parse(text), file };
  } catch {
    throw new Error(`Не удалось разобрать ${file}: файл содержит ошибки JSON.`);
  }
};

/**
 * Убедиться, что проект использует ESM.
 *
 * @param {object} packageJson - Содержимое package.json
 */
export const assertEsm = (packageJson) => {
  if (packageJson.type !== 'module') {
    throw new Error(
      'Lint Kit работает только в ESM-проектах. Добавьте "type": "module" в package.json и повторите установку.',
    );
  }
};

/**
 * Определить пакетный менеджер проекта.
 *
 * @param {object} options - Параметры
 * @param {string} options.cwd - Каталог проекта
 * @param {object} options.packageJson - Содержимое package.json
 * @param {string} [options.forced] - Пакетный менеджер из флага `--pm`
 *
 * @returns {Promise<string>} Идентификатор пакетного менеджера
 */
export const detectPackageManager = async ({ cwd, forced, packageJson }) => {
  if (forced) {
    if (!Object.hasOwn(PACKAGE_MANAGERS, forced)) {
      throw new Error(
        `Неизвестный пакетный менеджер: ${forced}. Доступны: ${Object.keys(PACKAGE_MANAGERS).join(', ')}.`,
      );
    }

    return forced;
  }

  const declared = packageJson.packageManager?.split('@', 1)[0];

  if (declared && Object.hasOwn(PACKAGE_MANAGERS, declared)) {
    return declared;
  }

  const detected = await Promise.all(
    Object.entries(PACKAGE_MANAGERS).map(async ([id, manager]) => {
      const found = await Promise.all(
        manager.lockfiles.map((file) => fileExists(path.join(cwd, file))),
      );

      return found.includes(true) ? id : undefined;
    }),
  );

  return detected.find((id) => id !== undefined) ?? 'npm';
};

/**
 * Найти существующие конфиги в проекте.
 *
 * @param {string} cwd - Каталог проекта
 * @param {object} packageJson - Содержимое package.json
 *
 * @returns {Promise<Record<string, string>>} Тип конфига и найденный источник
 */
export const detectConfigs = async (cwd, packageJson) => {
  const fileResults = await Promise.all(
    Object.entries(CONFIG_VARIANTS).map(async ([kind, files]) => {
      const found = await Promise.all(
        files.map(async (file) =>
          (await fileExists(path.join(cwd, file))) ? file : undefined,
        ),
      );

      return [kind, found.find((file) => file !== undefined) ?? undefined];
    }),
  );

  const propResults = Object.entries(PACKAGE_PROPS).map(([kind, props]) => {
    const prop = props.find((name) => Object.hasOwn(packageJson, name));

    return [kind, prop ? `package.json#${prop}` : undefined];
  });

  return Object.fromEntries(
    [...fileResults, ...propResults].filter(([, value]) => value !== undefined),
  );
};

/**
 * Проверить, установлен ли пакет в проект.
 *
 * @param {object} packageJson - Содержимое package.json
 * @param {string} name - Имя пакета
 *
 * @returns {boolean} `true`, если пакет уже есть в зависимостях
 */
export const isDependencyInstalled = (packageJson, name) => {
  const sections = [
    'dependencies',
    'devDependencies',
    'optionalDependencies',
    'peerDependencies',
  ];

  return sections.some((section) =>
    Object.hasOwn(packageJson[section] ?? {}, name),
  );
};
