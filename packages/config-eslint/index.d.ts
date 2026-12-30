import type { Linter } from 'eslint';
import type EsXPlugin from 'eslint-plugin-es-x';

/** Flat-конфиг ESLint. */
export type Config = Linter.Config;

/**
 * Дополнительный flat-конфиг, который добавляется после предустановленного.
 * Можно передать как один блок, так и массив блоков.
 */
export type PluginConfig = Config | Config[];

/**
 * Фабрики плагинов. Каждый вызов возвращает массив flat-конфигов, который
 * передаётся в `plugins` без spread: `plugins.<name>()`.
 *
 * Любая фабрика принимает необязательный конфиг, который добавляется после
 * предустановленных блоков и переопределяет их.
 */
export interface Plugins {
  /** @see eslint-plugin-de-morgan */
  deMorgan(config?: PluginConfig): Config[];
  /**
   * Запрещает экспериментальный синтаксис ECMAScript ES Next.
   *
   * Целевая версия ECMAScript не выбирается.
   *
   * @see eslint-plugin-es-x
   */
  esX(config?: PluginConfig): Config[];
  /** @see eslint-plugin-import-x */
  importX(config?: PluginConfig): Config[];
  /** @see eslint */
  javascript(config?: PluginConfig): Config[];
  /** @see eslint-plugin-jsdoc */
  jsdoc(config?: PluginConfig): Config[];
  /** @see ESLint/JSON */
  json(config?: PluginConfig): Config[];
  /** @see eslint-plugin-perfectionist */
  perfectionist(config?: PluginConfig): Config[];
  /** @see eslint-plugin-pinia */
  pinia(config?: PluginConfig): Config[];
  /**
   * Отключает правила ESLint, конфликтующие с Prettier.
   *
   * Сам Prettier не запускает.
   *
   * @see eslint-config-prettier
   */
  prettier(config?: PluginConfig): Config[];
  /** @see eslint-plugin-regexp */
  regexp(config?: PluginConfig): Config[];
  /** @see eslint-plugin-sonarjs */
  sonar(config?: PluginConfig): Config[];
  /** @see @stylistic/eslint-plugin */
  stylistic(config?: PluginConfig): Config[];
  /** @see eslint-plugin-better-tailwindcss */
  tailwindcss(config?: PluginConfig): Config[];
  /** @see @tanstack/query */
  tanstackQuery(config?: PluginConfig): Config[];
  /** @see typescript-eslint */
  typescript(config?: PluginConfig): Config[];
  /** @see typescript-eslint */
  typescriptTypeChecked(config?: PluginConfig): Config[];
  /** @see eslint-plugin-unicorn */
  unicorn(config?: PluginConfig): Config[];
  /** @see @unocss/eslint-config */
  unocss(config?: PluginConfig): Config[];
  /** @see eslint-plugin-vitest */
  vitest(config?: PluginConfig): Config[];
  /** @see eslint-plugin-vue */
  vue(config?: PluginConfig): Config[];
  /** @see eslint-plugin-vuejs-accessibility */
  vueAccessibility(config?: PluginConfig): Config[];
  /** @see eslint-plugin-vue-i18n */
  vueI18n(config?: PluginConfig): Config[];
  /** @see eslint-plugin-zod */
  zod(config?: PluginConfig): Config[];
}

/** Ограничение синтаксиса - сообщение об ошибке и селектор AST. */
export interface RestrictedSyntax {
  message: string;
  selector: string;
}

/** Пространство имён фабрик плагинов. */
export declare const plugins: Plugins;

/**
 * Базовый конфиг: область файлов, игнорируемые пути и глобальные переменные.
 * Добавляется автоматически первым блоком в `defineConfig`.
 */
export declare const base: Config[];

export declare const DATA_FILES: string[];
export declare const DTS_FILES: string[];
/** Конфиги `eslint-plugin-es-x`, реэкспортированные для пользователей пакета. */
export declare const ES_X_CONFIGS: typeof EsXPlugin.configs;
export declare const FILES: string[];
export declare const IGNORES: string[];
export declare const JSON_FILES: string[];
export declare const NO_RESTRICTED_SYNTAX: RestrictedSyntax[];
export declare const TEST_FILES: string[];
export declare const TS_FILES: string[];
export declare const TS_RULES: Record<string, Linter.RuleEntry>;
export declare const VUE_FILES: string[];
export declare const YAML_FILES: string[];

/**
 * Создать конфигурацию ESLint.
 *
 * Базовые настройки (`base`) добавляются автоматически и всегда идут первыми.
 * Фабрики плагинов передавайте в `plugins` без spread: вложенные массивы
 * разворачиваются автоматически. Свои flat-конфиги добавляйте в `options` - они
 * применяются последними и имеют наивысший приоритет.
 *
 * @example
 *   import { defineConfig, plugins } from '@alexlit/config-eslint';
 *
 *   export default defineConfig({
 *     plugins: [
 *       plugins.javascript(),
 *       plugins.unicorn({ rules: { 'unicorn/no-null': 'off' } }),
 *       plugins.prettier(), // последним среди пресетов
 *     ],
 *     options: { rules: { 'no-console': 'off' } },
 *   });
 *
 * @param config - Настройки конфигурации
 * @param config.options - Ваши flat-конфиги, применяются последними
 * @param config.plugins - Конфиги фабрик плагинов
 */
export declare function defineConfig(config?: {
  options?: PluginConfig;
  plugins?: PluginConfig[];
}): Config[];
