import { mergeConfigs } from '../utils/merge-configs.js';

const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');

/**
 * Кастомные медиавыражения в порядке применения: от большего брейкпоинта к
 * меньшему. Порядок значим и намеренно не сортируется.
 */
const CUSTOM_MEDIA_FEATURES = [
  '--laptop',
  '--tablet',
  '--mobile',
  '--reduce-motion',
];

const MEDIA_FEATURES = [
  'any-hover',
  'any-pointer',
  'aspect-ratio',
  'color',
  'color-gamut',
  'color-index',
  'device-aspect-ratio',
  'device-height',
  'device-width',
  'display-mode',
  'dynamic-range',
  'environment-blending',
  'forced-colors',
  'grid',
  'height',
  'horizontal-viewport-segments',
  'hover',
  'inverted-colors',
  'monochrome',
  'nav-controls',
  'orientation',
  'overflow-block',
  'overflow-inline',
  'pointer',
  'prefers-color-scheme',
  'prefers-contrast',
  'prefers-reduced-data',
  'prefers-reduced-motion',
  'prefers-reduced-transparency',
  'resolution',
  'scan',
  'scripting',
  'update',
  'vertical-viewport-segments',
  'video-color-gamut',
  'video-dynamic-range',
  'width',
];

const AT_RULES = [
  'annotation',
  'character-variant',
  'container',
  'counter-style',
  'custom-media',
  'custom-selector',
  'document',
  'font-face',
  'font-feature-values',
  'keyframes',
  'layer',
  'media',
  'ornaments',
  'page',
  'position-try',
  'property',
  'scope',
  'starting-style',
  'styleset',
  'stylistic',
  'supports',
  'swash',
  'view-transition',
  'viewport',
];

const DEEP_PSEUDO_CLASSES = ['deep', 'global', 'slotted'];

const escapeRegExp = (value) =>
  value.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

/**
 * Начало селектора с класса.
 *
 * `(?![\w-]*(?:--|__))` не даёт обычным классовым паттернам перехватывать
 * BEM-модификаторы и элементы вида `.block--modifier` и `.block__element`.
 *
 * @param {string} prefix - Префикс класса.
 *
 * @returns {string} Regex-паттерн начала класса.
 */
const buildClassSelector = (prefix) =>
  String.raw`^&?\.(?![\w-]*(?:--|__))${prefix}`;

/**
 * Классы: двухбуквенные префиксы, чтобы приблизиться к алфавитному порядку.
 *
 * Сначала идут классы, начинающиеся не с буквы, затем для каждой буквы:
 * одиночная буква (`.a`, `.a1`, `.a-b`) и пары (`.aa`...`.az`).
 */
const buildClassRules = () => [
  { selector: new RegExp(`${buildClassSelector('')}(?![a-z])`), type: 'rule' },
  ...LETTERS.flatMap((first) => [
    {
      selector: new RegExp(`${buildClassSelector(first)}(?![a-z])`),
      type: 'rule',
    },
    ...LETTERS.map((second) => ({
      selector: new RegExp(buildClassSelector(first + second)),
      type: 'rule',
    })),
  ]),
];

/**
 * BEM-модификаторы и элементы.
 *
 * Паттерны намеренно не привязаны к началу: они должны находить `--modifier` и
 * `__element` и в `&--modifier`, и в полном `.block--modifier`.
 *
 * @param {string} prefix - Префикс BEM-суффикса.
 *
 * @returns {object[]} Правила порядка для суффиксов.
 */
const buildSuffixRules = (prefix) => [
  ...LETTERS.map((letter) => ({
    selector: new RegExp(`${prefix}${letter}`),
    type: 'rule',
  })),
  { selector: new RegExp(prefix), type: 'rule' },
];

const buildAttributeRules = () => [
  ...LETTERS.map((letter) => ({
    selector: new RegExp(String.raw`^&?\[${letter}`),
    type: 'rule',
  })),
  { selector: /^&?\[/, type: 'rule' },
];

const buildPseudoClassBemRules = (prefix) =>
  DEEP_PSEUDO_CLASSES.flatMap((pseudo) => [
    ...LETTERS.map((letter) => ({
      selector: new RegExp(String.raw`^:${pseudo}\(&${prefix}${letter}`),
      type: 'rule',
    })),
    { selector: new RegExp(String.raw`^:${pseudo}\(&${prefix}`), type: 'rule' },
  ]);

const buildMediaFeatureRules = () =>
  [
    ...CUSTOM_MEDIA_FEATURES,
    ...MEDIA_FEATURES.toSorted((a, b) => a.localeCompare(b)),
  ].map((parameter) => ({
    name: 'media',
    parameter: new RegExp(
      String.raw`(?:^|[\s(])(?:min-|max-)?${escapeRegExp(parameter)}(?![\w-])`,
      'i',
    ),
    type: 'at-rule',
  }));

const buildPseudoClassRules = () => [
  ...LETTERS.map((letter) => ({
    selector: new RegExp(
      String.raw`^&?:(?!deep\b|slotted\b|global\b)${letter}`,
    ),
    type: 'rule',
  })),
  { selector: /^&?:(?!deep\b|slotted\b|global\b)/, type: 'rule' },
];

const buildPseudoElementRules = () => [
  ...LETTERS.map((letter) => ({
    selector: new RegExp(`^&?::${letter}`),
    type: 'rule',
  })),
  { selector: /^&?::/, type: 'rule' },
];

const DEFAULTS = {
  plugins: ['stylelint-order'],
  rules: {
    'order/custom-properties-alphabetical-order': true,
    'order/order': [
      // Переменные SASS
      'dollar-variables',

      // Переменные LESS
      'at-variables',

      // SASS-расширения (extend)
      { name: 'extend', type: 'at-rule' },

      // SASS-директивы include
      { hasBlock: false, name: 'include', type: 'at-rule' },

      // Директивы @apply Tailwind
      { name: 'apply', type: 'at-rule' },

      // CSS-кастомные свойства
      'custom-properties',

      // Объявления
      'declarations',

      // Кастомные медиавыражения в порядке объявления,
      // стандартные медиафичи в алфавитном порядке
      ...buildMediaFeatureRules(),

      // At-правила
      ...AT_RULES.map((name) => ({ name, type: 'at-rule' })),
      'at-rules',

      // Псевдоэлементы
      ...buildPseudoElementRules(),

      // Псевдоклассы
      ...buildPseudoClassRules(),

      // BEM в функциях псевдоклассов (:deep, :global, :slotted)
      ...buildPseudoClassBemRules('--'),
      ...buildPseudoClassBemRules('__'),

      // Селектор по ID
      { selector: /^&?#/, type: 'rule' },

      // Список селекторов
      { selector: /,/, type: 'rule' },

      // Селекторы классов
      ...buildClassRules(),

      // Селекторы атрибутов
      ...buildAttributeRules(),

      // Комбинаторы
      { selector: /^&?\s*\*/, type: 'rule' },
      { selector: /^&?\s*\+/, type: 'rule' },
      { selector: /^&?\s*>/, type: 'rule' },
      { selector: /^&?\s*\|\|/, type: 'rule' },
      { selector: /^&?\s*~/, type: 'rule' },
      'rules',

      // BEM-модификатор
      ...buildSuffixRules('--'),

      // BEM-элемент
      ...buildSuffixRules('__'),
    ],
    'order/properties-alphabetical-order': true,
  },
};

/**
 * Настраивает порядок свойств и селекторов.
 *
 * @param {Partial<import('stylelint').Config>} [options]
 *
 * @returns {import('stylelint').Config}
 *
 * @see [stylelint-order](https://github.com/hudochenkov/stylelint-order)
 */
export const order = (options = {}) => mergeConfigs(DEFAULTS, options);
