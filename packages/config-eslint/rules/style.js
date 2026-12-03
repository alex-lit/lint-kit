/**
 * Правила форматирования, которые должны пережить `eslint-config-prettier`.
 *
 * `eslint-config-prettier` отключает все основные правила форматирования,
 * поэтому эти правила объявлены в одном месте. `javascript.js` включает их как
 * базовые, а `prettier.js` повторно применяет после `eslint-config-prettier`.
 */
export const STYLE_RULES = {
  curly: 'error',
  quotes: [
    'error',
    'single',
    { allowTemplateLiterals: false, avoidEscape: true },
  ],
};

/**
 * Общая настройка `vue/html-self-closing`.
 *
 * `eslint-config-prettier` отключает это правило, поэтому `prettier.js`
 * повторно применяет его после Prettier. Конфигурация вынесена в константу,
 * чтобы `vue.js` и `prettier.js` не расходились.
 */
export const VUE_HTML_SELF_CLOSING = [
  'error',
  {
    html: { component: 'always', normal: 'never', void: 'always' },
    math: 'always',
    svg: 'always',
  },
];
