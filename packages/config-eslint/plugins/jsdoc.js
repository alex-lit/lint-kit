import plugin from 'eslint-plugin-jsdoc';
import { defineConfig } from 'eslint/config';

import { FILES, TS_FILES, VUE_FILES } from '../base.js';

/**
 * Правила для JSDoc-комментариев.
 *
 * Для `.js` и `.ts` используются готовые пресеты плагина:
 * `flat/recommended-mixed` выбирает `recommended-typescript-flavor` для
 * `js/jsx/cjs/mjs` и `recommended-typescript` для `ts/tsx/cts/mts`.
 *
 * `.vue` обрабатывается отдельно: скрипт в SFC может быть как JavaScript, так и
 * TypeScript, поэтому тип-зависимые правила для него отключены.
 *
 * @param {import('eslint').Linter.Config | import('eslint').Linter.Config[]} [config]
 *
 * @returns {import('eslint').Linter.Config[]}
 *
 * @see [eslint-plugin-jsdoc](https://github.com/gajus/eslint-plugin-jsdoc)
 */
export const jsdoc = (config = []) =>
  defineConfig([
    ...plugin.configs['flat/recommended-mixed'],

    {
      files: VUE_FILES,
      ...plugin.configs['flat/recommended'],
      rules: {
        ...plugin.configs['flat/recommended'].rules,

        // Скрипт в `.vue` может быть на JavaScript или TypeScript.
        // Не требуем типы (иначе страдает TS) и не запрещаем их
        // (иначе страдает JS).
        'jsdoc/no-types': 'off',
        'jsdoc/no-undefined-types': 'off',
        'jsdoc/require-next-type': 'off',
        'jsdoc/require-param-type': 'off',
        'jsdoc/require-property-type': 'off',
        'jsdoc/require-returns-type': 'off',
        'jsdoc/require-throws-type': 'off',
        'jsdoc/require-yields-type': 'off',
      },
    },

    {
      files: FILES,
      rules: {
        // Осмысленность и корректность блоков.
        'jsdoc/informative-docs': 'warn',
        'jsdoc/no-bad-blocks': 'warn',
        'jsdoc/require-description': 'warn',
        // JSDoc не обязателен, проверяются только существующие блоки.
        'jsdoc/require-jsdoc': 'off',
        // Описания не обязательны, проверяются синтаксис и имена тегов.
        'jsdoc/require-param-description': 'off',
        'jsdoc/require-property-description': 'off',
        'jsdoc/require-returns': 'off',
        'jsdoc/require-returns-description': 'off',
        // Форматирование JSDoc делает prettier-plugin-jsdoc
        // (`jsdocSeparateTagGroups`, `jsdocSeparateReturnsFromParam`).
        'jsdoc/tag-lines': 'off',
      },
      settings: { jsdoc: { mode: 'typescript' } },
    },

    {
      files: [...TS_FILES, ...VUE_FILES],
      rules: {
        // В TS типы живут в коде, а не в JSDoc.
        'jsdoc/require-next-type': 'off',
        'jsdoc/require-throws-type': 'off',
        'jsdoc/require-yields-type': 'off',
      },
    },

    config,
  ]);
