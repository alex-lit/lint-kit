import plugin from '@eslint/js';
import { defineConfig } from 'eslint/config';

import { FILES, TEST_FILES } from '../base.js';
import { NO_RESTRICTED_SYNTAX } from '../rules/restricted-syntax.js';
import { STYLE_RULES } from '../rules/style.js';

/**
 * Базовые правила JavaScript.
 *
 * @param {import('eslint').Linter.Config | import('eslint').Linter.Config[]} [config]
 *
 * @returns {import('eslint').Linter.Config[]}
 *
 * @see [eslint](https://eslint.org)
 */
export const javascript = (config = []) =>
  defineConfig([
    { files: FILES, ...plugin.configs.recommended },
    {
      files: FILES,
      rules: {
        'array-callback-return': [
          'error',
          { allowImplicit: false, checkForEach: true },
        ],
        'arrow-body-style': ['error', 'as-needed'],
        ...STYLE_RULES,
        'consistent-return': 'error',
        'default-case-last': 'error',
        'dot-notation': ['error'],
        'eqeqeq': ['error', 'always'],
        'grouped-accessor-pairs': ['error', 'getBeforeSet'],
        'no-alert': 'error',
        'no-console': 'warn',
        'no-duplicate-imports': [
          'error',
          { allowSeparateTypeImports: true, includeExports: false },
        ],
        'no-else-return': 'error',
        'no-implicit-coercion': 'error',
        'no-multi-assign': 'error',
        'no-new-func': 'error',
        'no-param-reassign': ['error', { props: false }],
        'no-promise-executor-return': 'error',
        'no-restricted-exports': [
          'error',
          {
            restrictedNamedExports: ['then'],
            restrictedNamedExportsPattern: '^_',
          },
        ],
        'no-restricted-globals': [
          'error',
          // `event`, `top` и `parent` - глобальные свойства браузера.
          // Используйте `window.event` / `window.top` / `window.parent`.
          { message: 'Use `window.event` instead.', name: 'event' },
          { message: 'Use `window.parent` instead.', name: 'parent' },
          { message: 'Use `window.top` instead.', name: 'top' },
        ],
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              // Алиасы
              { group: ['~/', '~~/'], message: 'Используйте "@" вместо "~".' },
              // Расширения
              {
                message:
                  'Не указывайте расширения .ts или .js в путях импорта.',
                regex: String.raw`\.[jt]sx?$`,
              },
              // Относительные импорты
              {
                group: ['..', '*/..'],
                message: 'Используйте абсолютный путь.',
              },
              {
                message: 'Не используйте индексный импорт.',
                regex: String.raw`^\.$`,
              },
              {
                group: ['**/index'],
                message: 'Не используйте индексный импорт.',
              },
              // Внешние локальные ресурсы
              {
                group: ['@/**/_*', '@@/**/_*', '~/**/_*', '~~/**/_*'],
                message: 'Этот локальный ресурс не преднаназначен для импорта.',
              },
              // Устаревший функционал
              {
                message: 'Этот функционал устарел.',
                regex: '(_deprecated|_legacy)',
              },
            ],
          },
        ],
        'no-restricted-syntax': ['error', ...NO_RESTRICTED_SYNTAX],
        'no-return-assign': ['error', 'always'],
        'no-sequences': 'error',
        'no-shadow': 'error',
        'no-throw-literal': 'error',
        'no-unused-expressions': 'error',
        'no-use-before-define': [
          'error',
          {
            allowNamedExports: false,
            classes: true,
            functions: false,
            variables: true,
          },
        ],
        'no-useless-rename': 'error',
        'prefer-arrow-callback': [
          'error',
          { allowNamedFunctions: false, allowUnboundThis: false },
        ],
        'prefer-const': 'warn',
        'prefer-promise-reject-errors': ['error', { allowEmptyReject: false }],
        'prefer-template': 'warn',
        'require-await': 'error',
      },
    },

    {
      // В тестах разрешено использовать console и alert
      files: TEST_FILES,
      rules: { 'no-alert': 'off', 'no-console': 'off' },
    },

    config,
  ]);
