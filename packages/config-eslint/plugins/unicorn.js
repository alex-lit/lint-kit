import plugin from 'eslint-plugin-unicorn';
import { defineConfig } from 'eslint/config';

import { DTS_FILES, FILES, TEST_FILES, VUE_FILES } from '../base.js';

/**
 * Правила unicorn.
 *
 * @param {import('eslint').Linter.Config | import('eslint').Linter.Config[]} [config]
 *
 * @returns {import('eslint').Linter.Config[]}
 *
 * @see [eslint-plugin-unicorn](https://github.com/sindresorhus/eslint-plugin-unicorn)
 */
export const unicorn = (config = []) =>
  defineConfig([
    { ...plugin.configs.recommended, files: FILES },
    {
      files: FILES,
      rules: {
        'unicorn/comment-content': 'warn',
        'unicorn/consistent-class-member-order': 'off', // perfectionist/sort-classes
        'unicorn/consistent-function-scoping': [
          'error',
          { checkArrowFunctions: false },
        ],
        'unicorn/consistent-function-style': [
          'error',
          { default: 'arrow-function' },
        ],
        'unicorn/filename-case': ['error', { case: 'kebabCase' }],
        'unicorn/iteration-fallback-style': ['error', 'guard'],
        'unicorn/name-replacements': 'off',
        'unicorn/no-array-reduce': ['error', { allowSimpleOperations: true }],
        'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
        'unicorn/no-empty-file': 'off',
        'unicorn/no-for-each': 'off',
        'unicorn/no-this-outside-of-class': 'off', // Vue.js Options API использует this в методах
        'unicorn/no-top-level-side-effects': 'off', // специфика Vue.js
        // Проверяет только getHTML(): setHTML() в дефолте выключен из-за Safari.
        'unicorn/prefer-dom-node-html-methods': [
          'error',
          { checkGetHTML: true, checkSetHTML: false },
        ],
        'unicorn/prefer-export-from': ['error', { checkUsedVariables: true }],
        'unicorn/prefer-https': 'error',
        'unicorn/prefer-import-meta-properties': 'warn',
        // Iterator#toArray() из ES2025 не поддерживается в Safari до 18.4,
        // поэтому для итераторов используем spread или Array.from.
        'unicorn/prefer-iterator-to-array': 'off',
        'unicorn/prefer-json-import': 'warn',
        'unicorn/prefer-module': 'warn',
        'unicorn/prefer-node-protocol': 'warn',
        'unicorn/prefer-type-literal-last': 'off', // perfectionist/sort-intersection-types
        'unicorn/prefer-uint8array-hex': 'warn',
        'unicorn/relative-url-style': ['error', 'always'],
        'unicorn/single-line-block-comment-style': 'off',
      },
    },
    { files: ['**/.*'], rules: { 'unicorn/no-null': 'off' } },
    {
      // В конфигах `null` часто является допустимым значением.
      files: ['**/*.config.{js,cjs,mjs,ts,mts,cts}'],
      rules: { 'unicorn/no-null': 'off' },
    },
    {
      files: ['**/pages/**'],
      rules: {
        'unicorn/filename-case': [
          'error',
          { case: 'kebabCase', ignore: [/^\[.*\]$/] },
        ],
      },
    },
    { files: DTS_FILES, rules: { 'unicorn/prefer-export-from': 'off' } },
    {
      // `null` - часть контракта типов в Vue.js:
      // `ref<Type | null>(null)` - идиоматичный способ объявить изначально
      // пустое реактивное значение. Композаблы и сторы тоже пишутся на TS,
      // поэтому исключение распространяется и на них.
      files: [
        ...VUE_FILES,
        '**/composables/**/*.{ts,tsx}',
        '**/stores/**/*.{ts,tsx}',
      ],
      rules: {
        'unicorn/no-null': 'off',
        'unicorn/no-useless-undefined': 'off',
      },
    },
    {
      files: [
        ...TEST_FILES,
        '**/*.{api,endpoints,fixtures,schemas,service}.{js,ts}',
      ],
      rules: {
        'unicorn/max-nested-calls': 'off',
        'unicorn/no-null': 'off',
        'unicorn/no-object-as-default-parameter': 'off',
        'unicorn/no-useless-undefined': 'off',
      },
    },

    config,
  ]);
