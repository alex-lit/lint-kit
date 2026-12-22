import plugin from 'eslint-plugin-vue';
import { defineConfig } from 'eslint/config';
import typescript from 'typescript-eslint';

import { DATA_FILES, TEST_FILES, VUE_FILES } from '../base.js';
import { NO_RESTRICTED_SYNTAX } from '../rules/restricted-syntax.js';
import { VUE_HTML_SELF_CLOSING } from '../rules/style.js';

/** Максимальное количество props у компонента */
const MAX_PROPS = 12;

/** Максимальная глубина вложенности шаблона */
const MAX_TEMPLATE_DEPTH = 8;

/**
 * Правила для Vue.js.
 *
 * @param {import('eslint').Linter.Config | import('eslint').Linter.Config[]} [config]
 *
 * @returns {import('eslint').Linter.Config[]}
 *
 * @see [eslint-plugin-vue](https://eslint.vuejs.org/rules/)
 */
export const vue = (config = []) =>
  defineConfig([
    ...plugin.configs['flat/recommended'].map((preset) => ({
      ...preset,
      ignores: [...(preset.ignores ?? []), ...DATA_FILES],
    })),

    {
      files: VUE_FILES,
      languageOptions: { parserOptions: { parser: typescript.parser } },
      rules: {
        '@typescript-eslint/no-empty-object-type': [
          'error',
          { allowWithName: 'Props$' },
        ],
        'no-restricted-syntax': [
          'error',
          // Объединяем общий список, а не заменяем его
          ...NO_RESTRICTED_SYNTAX,
          {
            message:
              'Запрещено использовать имя "Props". Используйте именованный формат, например: <ИмяКомпонента>Props.',
            selector:
              "TSInterfaceDeclaration[id.name='Props'], TSTypeAliasDeclaration[id.name='Props']",
          },
        ],
        'vue/attributes-order': ['error', { alphabetical: true }],
        'vue/block-lang': [
          'error',
          {
            script: { lang: 'ts' },
            style: { allowNoLang: true, lang: ['postcss', 'scss'] },
          },
        ],
        'vue/block-order': [
          'error',
          { order: ['script', 'template', 'style'] },
        ],
        'vue/component-api-style': ['error', ['script-setup']],
        'vue/component-definition-name-casing': ['error', 'PascalCase'],
        'vue/component-name-in-template-casing': [
          'error',
          'PascalCase',
          {
            ignores: [String.raw`/^[A-Z][a-zA-Z]*\.[A-Z][a-zA-Z]*$/`],
            registeredComponentsOnly: false,
          },
        ],
        'vue/component-options-name-casing': ['error', 'PascalCase'],
        'vue/custom-event-name-casing': ['error', 'camelCase'],
        'vue/define-emits-declaration': ['error', 'type-based'],
        'vue/define-macros-order': [
          'error',
          {
            defineExposeLast: true,
            order: [
              'definePageMeta', // nuxt

              'defineProps',
              'defineModel',
              'defineEmits',
              'defineOptions',
              'defineSlots',

              // Nuxt (могут использоваться props)
              'createUseAsyncData',
              'createUseFetch',

              'onPrehydrate',
              // /Nuxt (могут использоваться props)

              // nuxt-ui
              'defineLocale',
              'defineShortcuts',
              'extendLocale',
              'extractShortcuts',
              // /nuxt-ui
            ],
          },
        ],
        'vue/define-props-declaration': ['error', 'type-based'],
        'vue/define-props-destructuring': [
          'warn',
          { destructure: 'only-when-assigned' },
        ],
        'vue/dot-notation': 'error',
        'vue/enforce-style-attribute': ['error', { allow: ['scoped'] }],
        'vue/eqeqeq': 'error',
        'vue/html-button-has-type': 'error',
        'vue/html-comment-content-newline': 'warn',
        'vue/html-comment-content-spacing': 'warn',
        'vue/html-comment-indent': 'warn',
        'vue/html-self-closing': VUE_HTML_SELF_CLOSING,
        // Синхронизировано с `unicorn/filename-case` в `unicorn.js`:
        // компоненты лежат в kebab-case-файлах, поэтому имя компонента
        // выводится из имени kebab-case-файла, а не требуется
        // PascalCase в самом имени файла.
        'vue/match-component-file-name': [
          'error',
          { extensions: ['vue'], shouldMatchCase: false },
        ],
        'vue/match-component-import-name': 'error',
        'vue/max-lines-per-block': [
          'warn',
          { script: 500, skipBlankLines: true, style: 500, template: 500 },
        ],
        'vue/max-props': ['warn', { maxProps: MAX_PROPS }],
        'vue/max-template-depth': ['warn', { maxDepth: MAX_TEMPLATE_DEPTH }],
        'vue/next-tick-style': ['error', 'promise'],
        'vue/no-boolean-default': ['warn', 'default-false'],
        'vue/no-console': 'warn',
        'vue/no-constant-condition': 'error',
        'vue/no-content-outside-block': 'error',
        'vue/no-define-model-default': 'error',
        'vue/no-deprecated-html-elements': 'error',
        'vue/no-dollar-el': 'error',
        'vue/no-duplicate-attr-inheritance': 'error',
        'vue/no-duplicate-class-names': 'error',
        'vue/no-empty-component-block': 'error',
        'vue/no-empty-pattern': 'error',
        'vue/no-implicit-coercion': 'error',
        'vue/no-import-compiler-macros': 'error',
        'vue/no-irregular-whitespace': 'error',
        'vue/no-loss-of-precision': 'error',
        'vue/no-multiple-objects-in-class': 'error',
        'vue/no-negated-condition': 'error',
        'vue/no-negated-v-if-condition': 'error',
        'vue/no-potential-component-option-typo': 'error',
        'vue/no-props-shadow': 'error',
        'vue/no-ref-object-reactivity-loss': 'error',
        'vue/no-required-prop-with-default': ['error', { autofix: true }],
        'vue/no-reserved-component-names': [
          'error',
          {
            disallowVue3BuiltInComponents: true,
            disallowVueBuiltInComponents: true,
          },
        ],
        'vue/no-restricted-html-elements': [
          'error',
          {
            element: [
              'blink',
              'center',
              'font',
              'frame',
              'frameset',
              'marquee',
              'strike',
              'tt',
            ],
            message: 'Используйте CSS вместо устаревшего HTML-элемента.',
          },
        ],
        'vue/no-root-v-if': 'error',
        'vue/no-setup-props-reactivity-loss': 'error',
        'vue/no-shadow-native-events': 'error',
        'vue/no-sparse-arrays': 'error',
        'vue/no-static-inline-styles': ['error', { allowBinding: true }],
        'vue/no-this-in-before-route-enter': 'error',
        'vue/no-undef-components': 'error',
        'vue/no-undef-directives': 'error',
        'vue/no-undef-properties': 'error',
        'vue/no-unsupported-features': 'error',
        'vue/no-unused-emit-declarations': 'error',
        'vue/no-unused-properties': [
          'error',
          { groups: ['inject', 'props', 'asyncData', 'computed', 'methods'] },
        ],
        'vue/no-unused-refs': 'error',
        'vue/no-use-v-else-with-v-for': 'warn',
        'vue/no-use-v-if-with-v-for': [
          'error',
          { allowUsingIterationVar: true },
        ],
        'vue/no-useless-concat': 'error',
        'vue/no-useless-mustaches': 'error',
        'vue/no-useless-v-bind': 'error',
        'vue/no-v-html': ['error', { ignorePattern: '^html' }],
        'vue/no-v-text': 'error',
        'vue/object-shorthand': 'error',
        'vue/order-in-components': 'off',
        'vue/padding-line-between-blocks': 'error',
        'vue/padding-line-between-tags': [
          'error',
          [{ blankLine: 'always', next: '*', prev: '*' }],
        ],
        'vue/padding-lines-in-component-definition': [
          'error',
          { groupSingleLineProperties: true },
        ],
        'vue/prefer-define-options': 'error',
        'vue/prefer-prop-type-boolean-first': 'error',
        'vue/prefer-separate-static-class': 'error',
        'vue/prefer-single-event-payload': 'error',
        'vue/prefer-template': 'warn',
        'vue/prefer-true-attribute-shorthand': 'error',
        'vue/prefer-use-template-ref': 'error',
        'vue/prefer-v-model': 'error',
        'vue/require-explicit-slots': 'warn',
        'vue/require-macro-variable-name': [
          'error',
          {
            defineEmits: '$emit',
            defineProps: '$props',
            defineSlots: '$slots',
            useAttrs: '$attrs',
            useSlots: '$slots',
          },
        ],
        'vue/require-prop-comment': 'warn',
        'vue/require-typed-object-prop': 'error',
        'vue/require-typed-ref': 'error',
        'vue/slot-name-casing': ['error', 'kebab-case'],
        'vue/static-class-names-order': 'warn',
        'vue/this-in-template': ['error', 'never'],
        'vue/v-bind-style': [
          'error',
          'shorthand',
          { sameNameShorthand: 'always' },
        ],
        'vue/v-for-delimiter-style': ['error', 'in'],
        'vue/v-if-else-key': 'error',
        'vue/v-on-event-hyphenation': ['error', 'always', { autofix: true }],
        'vue/v-on-handler-style': ['error', ['method', 'inline-function']],
      },
    },

    {
      files: VUE_FILES,
      rules: {
        // Форматирование шаблонов, которое отключает `plugins.prettier()`.
        // Блок оставлен для проектов без Prettier.
        'vue/html-end-tags': 'error',
        'vue/max-attributes-per-line': ['error', { singleline: 3 }],
        'vue/quote-props': ['error', 'as-needed'],
      },
    },

    {
      files: [
        '**/app/*.vue',
        '**/error.vue',
        '**/layouts/**/*.vue',
        '**/pages/**/*.vue',
        '**/src/*.vue',
      ],
      rules: { 'vue/multi-word-component-names': 'off' },
    },

    {
      files: TEST_FILES,
      rules: {
        'vue/one-component-per-file': 'off',
        'vue/order-in-components': 'off',
      },
    },

    config,
  ]);
