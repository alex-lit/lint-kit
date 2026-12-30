import plugin from 'eslint-plugin-es-x';
import { defineConfig } from 'eslint/config';

import { FILES } from '../base.js';

/** Конфиги `eslint-plugin-es-x`, реэкспортированные для пользователей пакета. */
export const ES_X_CONFIGS = plugin.configs;

/**
 * Запрещает экспериментальный синтаксис ECMAScript ES Next.
 *
 * Целевая версия ECMAScript не выбирается: чтобы ограничить код определённой
 * версией, передайте соответствующий пресет из `ES_X_CONFIGS`.
 *
 * @param {import('eslint').Linter.Config | import('eslint').Linter.Config[]} [config]
 *
 * @returns {import('eslint').Linter.Config[]}
 *
 * @see [eslint-plugin-es-x](https://github.com/eslint-community/eslint-plugin-es-x)
 */
export const esX = (config = []) =>
  defineConfig([
    { files: FILES, ...plugin.configs['flat/no-new-in-esnext'] },

    config,
  ]);
