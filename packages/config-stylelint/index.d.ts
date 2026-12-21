import type { Config } from 'stylelint';

/**
 * Опции фабрики плагина - частичный конфиг Stylelint, накладываемый поверх
 * значений по умолчанию.
 *
 * Коллекции (`extends`, `ignoreFiles`, `overrides`, `plugins`) дополняют
 * значения по умолчанию, `rules` мержатся поверхностно, остальные поля
 * заменяются. Для каждого элемента `overrides` обязателен `files`. Stylelint
 * применяет `overrides` поверх корневых `rules`.
 */
type PluginOptions = Partial<Config>;

/**
 * Пространство имён фабрик конфигов плагинов. Дефолтных плагинов нет -
 * подключайте нужные явно.
 */
interface Plugins {
  a11y: (options?: PluginOptions) => Config;
  /**
   * Правила БЭМ заданы в `overrides`: переопределяйте их через `overrides` с
   * подходящими `files`, а не через `rules`.
   */
  bem: (options?: PluginOptions) => Config;
  colorFormat: (options?: PluginOptions) => Config;
  declarationBlockNoIgnoredProperties: (options?: PluginOptions) => Config;
  gamut: (options?: PluginOptions) => Config;
  highPerformanceAnimation: (options?: PluginOptions) => Config;
  logicalCss: (options?: PluginOptions) => Config;
  mediaUseCustomMedia: (options?: PluginOptions) => Config;
  noIndistinguishableColors: (options?: PluginOptions) => Config;
  noNestedMedia: (options?: PluginOptions) => Config;
  noUnresolvedModule: (options?: PluginOptions) => Config;
  noUnsupportedBrowserFeatures: (options?: PluginOptions) => Config;
  order: (options?: PluginOptions) => Config;
  prettier: (options?: PluginOptions) => Config;
  /** Правил по умолчанию нет: шкалы задаются проектом через `rules`. */
  scales: (options?: PluginOptions) => Config;
  scss: (options?: PluginOptions) => Config;
  selectorNoEmpty: (options?: PluginOptions) => Config;
  useNesting: (options?: PluginOptions) => Config;
  vue: (options?: PluginOptions) => Config;
}

/** Пространство имён фабрик конфигов плагинов. */
declare const plugins: Plugins;

/**
 * Создать конфиг Stylelint.
 *
 * Приоритет (от низкого к высокому): база → конфиги плагинов по порядку →
 * `options`. `extends`, `ignoreFiles`, `overrides` и `plugins` конкатенируются
 * (дубли `plugins` убираются), `rules` - поверхностное слияние. При этом
 * Stylelint применяет `overrides` поверх корневых `rules`.
 *
 * @param config - Настройки конфигурации
 * @param config.options - Базовые опции Stylelint, наивысший приоритет
 * @param config.plugins - Конфиги плагинов (например, `[plugins.scss()]`)
 */
declare function defineConfig(config?: {
  options?: Config;
  plugins?: Config[];
}): Config;

export { defineConfig, plugins };
