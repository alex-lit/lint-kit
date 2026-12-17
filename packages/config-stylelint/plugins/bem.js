/* eslint-disable unicorn/no-null */
import { createDefineRules } from '@morev/bem-stylelint-plugin';

import { mergeConfigs } from '../utils/merge-configs.js';

const defineRules = createDefineRules({
  separators: { element: '__', modifier: '--', modifierValue: '--' },
});

const DEFAULTS = {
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
      files: ['**/*.{css,pcss,postcss,sass,scss}', '**/*.*.vue'],
      rules: defineRules({ '@morev/bem/match-file-name': null }),
    },
  ],
  plugins: ['@morev/bem-stylelint-plugin'],
};

/**
 * Настраивает линтинг по методологии БЭМ.
 *
 * @param {Partial<import('stylelint').Config>} [options]
 *
 * @returns {import('stylelint').Config}
 *
 * @see [@morev/bem-stylelint-plugin](https://morevm.github.io/bem-stylelint-plugin/)
 */
export const bem = (options = {}) => mergeConfigs(DEFAULTS, options);
