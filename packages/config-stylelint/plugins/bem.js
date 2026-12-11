/* eslint-disable unicorn/no-null */
import { createDefineRules } from '@morev/bem-stylelint-plugin';

import { mergeConfigs } from '../utils/merge-configs.js';

const defineRules = createDefineRules({
  separators: { element: '__', modifier: '--', modifierValue: '--' },
});

const DEFAULTS = {
  overrides: [
    {
      files: ['**/*.{css,scss,vue}'],
      rules: defineRules({
        '@morev/bem/block-variable': null,
        '@morev/bem/match-file-name': [true, {}],
        '@morev/bem/no-block-properties': [
          true,
          { ignoreBlocks: [], presets: ['EXTERNAL_GEOMETRY'] },
        ],
        '@morev/bem/no-chained-entities': [true, {}],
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
      }),
    },
    {
      files: ['**/*.{css,scss}', '**/*.*.vue'],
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
