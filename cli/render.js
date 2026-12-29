/** Генерация текстов конфигурационных файлов. */

import { LINT_STAGED_PLUGINS, PACKAGES } from './catalog.js';

/**
 * Список плагинов, которые входят в рекомендуемый набор пакета.
 *
 * @param {object} packageInfo - Описание пакета из каталога
 *
 * @returns {string[]} Идентификаторы плагинов
 */
export const getRecommendedPlugins = (packageInfo) =>
  packageInfo.plugins
    .filter((plugin) => plugin.recommended)
    .map((plugin) => plugin.id);

/**
 * Отбросить плагины, которые заменяются другими выбранными плагинами.
 *
 * Замена описана полем `excludedBy` в каталоге: если выбран заменяющий плагин,
 * заменяемый отбрасывается.
 *
 * @param {object} packageInfo - Описание пакета из каталога
 * @param {string[]} pluginIds - Выбранные идентификаторы плагинов
 *
 * @returns {{ ids: string[]; replaced: { by: string; id: string }[] }}
 *   Итоговый набор и список замен
 */
export const dropSupersededPlugins = (packageInfo, pluginIds) => {
  const selected = new Set(pluginIds);
  const replaced = [];

  const ids = packageInfo.plugins
    .filter((plugin) => selected.has(plugin.id))
    .filter((plugin) => {
      const replacement = (plugin.excludedBy ?? []).find((id) =>
        selected.has(id),
      );

      if (replacement === undefined) {
        return true;
      }

      replaced.push({ by: replacement, id: plugin.id });

      return false;
    })
    .map((plugin) => plugin.id);

  return { ids, replaced };
};

const renderPluginsConfig = ({ plugins, source }) => {
  const pluginLines = plugins.map((id) => `    plugins.${id}(),`);

  const pluginsBlock =
    pluginLines.length > 0
      ? ['  plugins: [', ...pluginLines, '  ],']
      : ['  plugins: [],'];

  const importLine =
    pluginLines.length > 0
      ? `import { defineConfig, plugins } from '${source}';`
      : `import { defineConfig } from '${source}';`;

  return [
    importLine,
    '',
    'export default defineConfig({',
    ...pluginsBlock,
    '});',
    '',
  ].join('\n');
};

const renderLintStaged = (packageIds) => {
  const pluginLines = LINT_STAGED_PLUGINS.map(
    ({ id, packageId }) => `    ${id}: ${packageIds.includes(packageId)},`,
  );

  return [
    "import { defineConfig } from '@alexlit/config-hooks';",
    '',
    'export default defineConfig({',
    '  plugins: {',
    ...pluginLines,
    '  },',
    '});',
    '',
  ].join('\n');
};

const renderJson = (value) => `${JSON.stringify(value, undefined, 2)}\n`;

const PLUGIN_KINDS = new Set(['eslint', 'prettier', 'stylelint']);

const orderPlugins = (kind, pluginIds) => {
  const packageInfo = PACKAGES.find((pkg) =>
    pkg.configs.some((config) => config.kind === kind),
  );

  return packageInfo
    ? packageInfo.plugins
        .map((plugin) => plugin.id)
        .filter((id) => pluginIds.includes(id))
    : pluginIds;
};

const RENDERERS = {
  'commitlint': () =>
    "export default { extends: ['@alexlit/config-hooks/commitlint'] };\n",
  'eslint': ({ plugins }) =>
    renderPluginsConfig({ plugins, source: '@alexlit/config-eslint' }),
  'htmllint': () =>
    "import { defineConfig } from '@alexlit/config-htmllint';\n\nexport default defineConfig();\n",
  'lint-staged': ({ packageIds }) => renderLintStaged(packageIds),
  'lockfilelint': () =>
    "export { default } from '@alexlit/config-npmlint/lockfile-lint';\n",
  'markdownlint': () => renderJson({ extends: '@alexlit/config-markdownlint' }),
  'npmlint': () => renderJson({ extends: '@alexlit/config-npmlint' }),
  'prettier': ({ plugins }) =>
    renderPluginsConfig({ plugins, source: '@alexlit/config-prettier' }),
  'stylelint': ({ plugins }) =>
    renderPluginsConfig({ plugins, source: '@alexlit/config-stylelint' }),
};

/**
 * Сгенерировать содержимое конфига.
 *
 * Пустой список плагинов допустим: базовые правила и настройки пакета
 * применяются и без плагинов.
 *
 * @param {string} kind - Тип конфига
 * @param {object} context - Выбранные плагины и пакеты
 * @param {string[]} context.plugins - Идентификаторы плагинов
 * @param {string[]} context.packageIds - Идентификаторы выбранных пакетов
 *
 * @returns {string} Содержимое файла
 */
export const renderConfig = (kind, { packageIds, plugins }) => {
  const renderer = RENDERERS[kind];

  if (!renderer) {
    throw new Error(`Неизвестный тип конфига: ${kind}`);
  }

  const orderedPlugins = PLUGIN_KINDS.has(kind)
    ? orderPlugins(kind, plugins)
    : plugins;

  return renderer({ packageIds, plugins: orderedPlugins });
};
