/* eslint-disable unicorn/no-null */
import { createDefineRules } from '@morev/bem-stylelint-plugin';

import { mergeConfigs } from '../utils/merge-configs.js';

const defineRules = createDefineRules({
  separators: { element: '__', modifier: '--', modifierValue: '--' },
});

const DEFAULTS = {
  // Правила лежат в overrides, как рекомендует плагин: так проверки БЭМ
  // не затрагивают глобальные стили (reset, переменные, утилиты).
  overrides: [
    {
      files: ['**/*.{css,pcss,postcss,sass,scss,vue}'],
      rules: {
        'selector-class-pattern': null,
        ...defineRules({
          '@morev/bem/block-variable': null,
          '@morev/bem/match-file-name': [true, {}],
          '@morev/bem/no-block-properties': [
            true,
            {
              allowProperties: ['position'],
              ignoreBlocks: [],
              presets: [
                'EXTERNAL_GEOMETRY',
                'CONTEXT_DEPENDENT',
                'POSITIONING',
              ],
            },
          ],
          '@morev/bem/no-chained-entities': [true, {}],
          '@morev/bem/no-detached-entities': [true, {}],
          '@morev/bem/no-grouped-entities': [true, {}],
          '@morev/bem/no-misplaced-relational-styles': [true, {}],
          '@morev/bem/no-selectors-in-at-rules': [
            true,
            { ignore: { layer: '*' } },
          ],
          '@morev/bem/no-side-effects': [
            true,
            { ignore: ['/^>/', '/^:deep/', '/^:global/'] },
          ],
          '@morev/bem/no-unused-variables': [true, { ignore: [] }],
          '@morev/bem/selector-pattern': [true, {}],
          '@morev/bem/selector-variable-pattern': [true, {}],
        }),
      },
    },
    {
      // Имя файла сверяем с блоком только в обычных Vue-компонентах.
      // В CSS/SCSS и составных `*.*.vue` (stories, spec и т.п.)
      // имя файла не обязано совпадать с именем блока.
      files: ['**/*.{css,pcss,postcss,sass,scss}', '**/*.*.vue'],
      rules: defineRules({ '@morev/bem/match-file-name': null }),
    },
  ],
  plugins: ['@morev/bem-stylelint-plugin'],
};

/**
 * Настраивает линтинг по методологии БЭМ.
 *
 * Дефолтные правила заданы в `overrides`, чтобы проверки применялись только к
 * стилевым файлам, а не к глобальным стилям. Поэтому переопределять их нужно
 * тоже через `overrides` с подходящими `files` (например, `bem({ overrides:
 * [...] })`), а не через `rules`.
 *
 * @param {Partial<import('stylelint').Config>} [options]
 *
 * @returns {import('stylelint').Config}
 *
 * @see [@morev/bem-stylelint-plugin](https://morevm.github.io/bem-stylelint-plugin/)
 */
export const bem = (options = {}) => mergeConfigs(DEFAULTS, options);
