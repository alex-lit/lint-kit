import plugin from 'eslint-plugin-perfectionist';
import { defineConfig } from 'eslint/config';

import { FILES } from '../base.js';

/** Группы внутренних алиасов `@/...`, которые сортируются отдельно */
const UNIVERSAL_GROUPS = [
  'api',
  'assets',
  'components',
  'composables',
  'constants',
  'directives',
  'layouts',
  'pages',
  'plugins',
  'stores',
  'utils',
];

/** Кастомные группы value-импортов: хеши и внутренние алиасы */
const CUSTOM_GROUPS = [
  // Хеш (Nuxt и Node subpath imports)
  { elementNamePattern: ['^#'], groupName: 'hash', modifiers: ['value'] },

  // @@/
  {
    elementNamePattern: ['^@@/'],
    groupName: 'double-at',
    modifiers: ['value'],
  },

  // Универсальные
  ...UNIVERSAL_GROUPS.map((name) => ({
    elementNamePattern: [`^@/${name}(?:/|$)`],
    groupName: `universal-${name}`,
    modifiers: ['value'],
  })),
];

/** Порядок групп импортов: сначала типы, затем значения и Nuxt-алиасы */
const IMPORT_GROUPS = [
  'type-import',
  'type-internal',
  ['type-parent', 'type-sibling', 'type-index'],
  ['value-builtin', 'value-external'],
  'hash',
  'double-at',
  ...UNIVERSAL_GROUPS.map((name) => `universal-${name}`),
  'value-internal',
  ['value-parent', 'value-sibling', 'value-index'],
  'ts-equals-import',
  'unknown',
];

/**
 * Правила сортировки импортов, объектов, интерфейсов и типов.
 *
 * Сортировка импортов и объектных структур включена как `warn`: она полезна, но
 * не должна блокировать CI. Остальные правила `recommended-natural` остаются
 * `error`.
 *
 * Алиасы проекта, не перечисленные в `internalPattern`/`customGroups`, попадают
 * в `value-internal`/`type-internal`. Свои шаблоны добавляйте через
 * `plugins.perfectionist([...])`.
 *
 * @param {import('eslint').Linter.Config | import('eslint').Linter.Config[]} [config]
 *
 * @returns {import('eslint').Linter.Config[]}
 *
 * @see [eslint-plugin-perfectionist](https://perfectionist.dev)
 */
export const perfectionist = (config = []) =>
  defineConfig([
    { ...plugin.configs['recommended-natural'], files: FILES },
    {
      files: FILES,
      rules: {
        'perfectionist/sort-imports': [
          'warn',
          {
            // Список групп повторяет дефолтный порядок плагина и дополнен
            // Nuxt-алиасами. При обновлении плагина сверяйте его с
            // `defaultOptions.groups` в `sort-imports`.
            customGroups: CUSTOM_GROUPS,
            groups: IMPORT_GROUPS,
            // Алиасы, не попавшие в customGroups, считаются внутренними
            // только при совпадении с internalPattern.
            internalPattern: ['^~/.+', '^@/.+', '^@@/.+', '^#.+'],
            order: 'asc',
            type: 'natural',
          },
        ],
        'perfectionist/sort-interfaces': [
          'warn',
          {
            newlinesBetween: 0,
            order: 'asc',
            partitionByComment: false,
            type: 'natural',
          },
        ],
        'perfectionist/sort-object-types': [
          'warn',
          {
            newlinesBetween: 0,
            order: 'asc',
            partitionByComment: false,
            type: 'natural',
          },
        ],
        'perfectionist/sort-objects': [
          'warn',
          {
            newlinesBetween: 0,
            order: 'asc',
            partitionByComment: false,
            type: 'natural',
          },
        ],
      },
    },

    config,
  ]);
