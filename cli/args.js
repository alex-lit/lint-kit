/** Разбор аргументов командной строки. */

import path from 'node:path';
import process from 'node:process';
import { parseArgs } from 'node:util';

const OPTIONS = {
  'cwd': { type: 'string' },
  'dry-run': { type: 'boolean' },
  'example': { type: 'boolean' },
  'force': { type: 'boolean' },
  'help': { short: 'h', type: 'boolean' },
  'no-install': { type: 'boolean' },
  'no-npmrc': { type: 'boolean' },
  'no-scripts': { type: 'boolean' },
  'only': { type: 'string' },
  'plugins': { multiple: true, type: 'string' },
  'pm': { type: 'string' },
  'skip': { type: 'string' },
  'version': { short: 'V', type: 'boolean' },
  'yes': { short: 'y', type: 'boolean' },
};

export const HELP_TEXT = `Lint Kit - интерактивная установка конфигураций линтеров.

Требования: Node.js >= 22.22.2 и "type": "module" в package.json.

Использование:
  npx @alexlit/lint-kit [флаги]

Флаги:
  -y, --yes             Установить все пакеты с рекомендуемыми плагинами
  --only <list>         Только перечисленные пакеты (eslint,prettier,...)
  --skip <list>         Исключить пакеты при установке
  --plugins <pkg=list>  Плагины пакета через запятую, можно повторять
  --pm <name>           Пакетный менеджер: npm, pnpm, yarn, bun
  --cwd <dir>           Каталог проекта
  --dry-run             Показать план и ничего не менять
  --force               Перезаписать конфиги, сохранив копии .bak
  --example             Всегда создавать файлы с суффиксом .example
  --no-install          Не устанавливать пакеты
  --no-npmrc            Не менять .npmrc
  --no-scripts          Не менять scripts и simple-git-hooks
  -h, --help            Показать справку
  -V, --version         Показать версию

Примеры:
  npx @alexlit/lint-kit
  npx @alexlit/lint-kit --yes --only eslint,prettier
  npx @alexlit/lint-kit --yes --plugins eslint=javascript,vue
`;

const splitList = (value) =>
  value
    ? value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

const parsePluginOverrides = (entries = []) =>
  entries.map((entry) => {
    const separator = entry.indexOf('=');

    if (separator === -1) {
      throw new Error(
        `Неверный формат --plugins: "${entry}". Ожидается пакет=плагин,плагин`,
      );
    }

    return {
      packageId: entry.slice(0, separator).trim(),
      plugins: splitList(entry.slice(separator + 1)),
    };
  });

/**
 * Разобрать аргументы процесса.
 *
 * @param {string[]} rawArguments - Аргументы после имени команды
 *
 * @returns {object} Нормализованные флаги
 */
export const parseArguments = (rawArguments) => {
  const { values } = parseArgs({ args: rawArguments, options: OPTIONS });

  const overrides = parsePluginOverrides(values.plugins);

  return {
    cwd: path.resolve(values.cwd ?? process.cwd()),
    dryRun: Boolean(values['dry-run']),
    example: Boolean(values.example),
    force: Boolean(values.force),
    help: Boolean(values.help),
    install: !values['no-install'],
    npmrc: !values['no-npmrc'],
    only: splitList(values.only),
    plugins: Object.fromEntries(
      overrides.map(({ packageId, plugins }) => [packageId, plugins]),
    ),
    pm: values.pm,
    scripts: !values['no-scripts'],
    skip: splitList(values.skip),
    version: Boolean(values.version),
    yes: Boolean(values.yes),
  };
};
