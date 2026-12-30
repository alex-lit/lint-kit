/**
 * Каталог подпакетов Lint Kit.
 *
 * Здесь собраны имена пакетов, создаваемые конфиги, npm-скрипты и плагины,
 * которые установщик предлагает пользователю.
 */

/**
 * Плагины ESLint в порядке подключения; `prettier` всегда последний.
 *
 * `excludedBy` перечисляет плагины, которые заменяют этот: если выбран
 * заменяющий, этот отбрасывается установщиком.
 */
const ESLINT_PLUGINS = [
  { hint: 'Упрощает логические выражения', id: 'deMorgan', recommended: true },
  { hint: 'Запрещает синтаксис ECMAScript ES Next', id: 'esX' },
  { hint: 'Базовые правила JavaScript', id: 'javascript', recommended: true },
  { hint: 'Проверяет импорты и модули', id: 'importX', recommended: true },
  { hint: 'Проверяет JSDoc-комментарии', id: 'jsdoc', recommended: true },
  { hint: 'Правила для JSON', id: 'json', recommended: true },
  {
    hint: 'Сортировка импортов и ключей',
    id: 'perfectionist',
    recommended: true,
  },
  { hint: 'Правила Pinia', id: 'pinia' },
  { hint: 'Регулярные выражения', id: 'regexp', recommended: true },
  { hint: 'Качество кода', id: 'sonar', recommended: true },
  { hint: 'Стилистические правила', id: 'stylistic', recommended: true },
  {
    extraDeps: ['tailwindcss'],
    hint: 'Правила Tailwind CSS',
    id: 'tailwindcss',
  },
  { hint: 'Правила TanStack Query', id: 'tanstackQuery' },
  {
    excludedBy: ['typescriptTypeChecked'],
    hint: 'Правила TypeScript',
    id: 'typescript',
    recommended: true,
  },
  {
    hint: 'TypeScript с анализом типов, вместо typescript',
    id: 'typescriptTypeChecked',
  },
  { hint: 'Правила unicorn', id: 'unicorn', recommended: true },
  { hint: 'Правила UnoCSS', id: 'unocss' },
  { hint: 'Правила Vitest', id: 'vitest' },
  { hint: 'Правила Vue.js', id: 'vue', recommended: true },
  { hint: 'Доступность Vue.js', id: 'vueAccessibility', recommended: true },
  { hint: 'Правила vue-i18n', id: 'vueI18n' },
  { hint: 'Правила Zod', id: 'zod' },
  { hint: 'Отключает конфликты с Prettier', id: 'prettier', recommended: true },
];

/** Плагины Prettier в порядке подключения. */
const PRETTIER_PLUGINS = [
  { hint: 'Форматирует JSDoc', id: 'jsdoc', recommended: true },
  { hint: 'Форматирует MDC-документы', id: 'mdc', recommended: true },
  { hint: 'Сортирует package.json', id: 'packageJson', recommended: true },
  { hint: 'Форматирует PHP', id: 'php' },
  { hint: 'Форматирует Pug', id: 'pug' },
  { hint: 'Форматирует Ruby и ERB', id: 'ruby' },
  { hint: 'Форматирует shell-скрипты', id: 'sh', recommended: true },
  { hint: 'Сортирует ключи JSON', id: 'sortJson', recommended: true },
  { hint: 'Форматирует Solidity', id: 'solidity' },
  { hint: 'Форматирует SQL', id: 'sql' },
  {
    extraDeps: ['tailwindcss'],
    hint: 'Сортирует классы в @apply',
    id: 'tailwindcss',
  },
  { hint: 'Форматирует XML', id: 'xml', recommended: true },
  { hint: 'Экспериментальный парсер JS/TS', id: 'yuku' },
];

/** Плагины Stylelint в порядке подключения; `prettier` всегда последний. */
const STYLELINT_PLUGINS = [
  { hint: 'Доступность', id: 'a11y', recommended: true },
  { hint: 'Правила БЭМ', id: 'bem' },
  { hint: 'Формат цветов', id: 'colorFormat', recommended: true },
  {
    hint: 'Бесполезные свойства',
    id: 'declarationBlockNoIgnoredProperties',
    recommended: true,
  },
  { hint: 'Цветовой охват', id: 'gamut', recommended: false },
  {
    hint: 'Производительность анимаций',
    id: 'highPerformanceAnimation',
    recommended: true,
  },
  { hint: 'Логические CSS-свойства', id: 'logicalCss', recommended: true },
  {
    hint: 'Кастомные медиа-запросы',
    id: 'mediaUseCustomMedia',
    recommended: true,
  },
  { hint: 'Неразличимые цвета', id: 'noIndistinguishableColors' },
  { hint: 'Вложенные медиа-запросы', id: 'noNestedMedia', recommended: true },
  { hint: 'Разрешение импортов', id: 'noUnresolvedModule', recommended: false },
  {
    hint: 'Поддержка браузерами',
    id: 'noUnsupportedBrowserFeatures',
    recommended: false,
  },
  { hint: 'Порядок свойств и селекторов', id: 'order', recommended: true },
  {
    hint: 'Числовые шкалы (нужна своя конфигурация)',
    id: 'scales',
    recommended: false,
  },
  { hint: 'Правила SCSS', id: 'scss', recommended: true },
  { hint: 'Пустые селекторы', id: 'selectorNoEmpty', recommended: true },
  { hint: 'CSS-вложенность', id: 'useNesting', recommended: true },
  { hint: 'Поддержка Vue SFC', id: 'vue', recommended: true },
  { hint: 'Интеграция Prettier', id: 'prettier', recommended: true },
];

/**
 * Пакеты Lint Kit.
 *
 * `preselected` отмечает пакеты, которые интерактивный установщик включает по
 * умолчанию. Флаг `--yes` включает все пакеты независимо от этого поля.
 */
export const PACKAGES = [
  {
    configs: [{ file: 'eslint.config.js', kind: 'eslint' }],
    hint: 'JavaScript, TypeScript, Vue',
    id: 'eslint',
    name: '@alexlit/config-eslint',
    plugins: ESLINT_PLUGINS,
    preselected: true,
    script: { name: 'lint:es', value: 'eslint . --fix' },
    title: 'ESLint',
  },
  {
    configs: [{ file: 'prettier.config.js', kind: 'prettier' }],
    hint: 'Форматирование кода',
    id: 'prettier',
    name: '@alexlit/config-prettier',
    plugins: PRETTIER_PLUGINS,
    preselected: true,
    script: { name: 'lint:format', value: 'prettier . --write' },
    title: 'Prettier',
  },
  {
    configs: [{ file: 'stylelint.config.js', kind: 'stylelint' }],
    hint: 'CSS, SCSS, Vue',
    id: 'stylelint',
    name: '@alexlit/config-stylelint',
    plugins: STYLELINT_PLUGINS,
    preselected: true,
    script: {
      name: 'lint:css',
      value:
        'stylelint "**/*.{css,pcss,postcss,sass,scss,vue}" --fix --allow-empty-input --ignore-path .gitignore',
    },
    title: 'Stylelint',
  },
  {
    configs: [{ file: 'linthtml.config.js', kind: 'htmllint' }],
    hint: 'HTML',
    id: 'htmllint',
    name: '@alexlit/config-htmllint',
    plugins: [],
    preselected: false,
    script: { name: 'lint:html', value: 'linthtml "**/*.html"' },
    title: 'HTMLLint',
  },
  {
    configs: [{ file: '.markdownlint.json', kind: 'markdownlint' }],
    hint: 'Markdown',
    id: 'markdownlint',
    name: '@alexlit/config-markdownlint',
    plugins: [],
    preselected: true,
    script: {
      name: 'lint:md',
      value: 'markdownlint "**/*.md" --fix --ignore-path .gitignore',
    },
    title: 'Markdownlint',
  },
  {
    configs: [
      { file: '.npmpackagejsonlintrc.json', kind: 'npmlint' },
      { file: '.lockfile-lintrc.js', kind: 'lockfilelint' },
    ],
    hint: 'package.json и lockfile',
    id: 'npmlint',
    name: '@alexlit/config-npmlint',
    plugins: [],
    preselected: false,
    script: {
      name: 'lint:npm',
      value:
        'npmPkgJsonLint . && lockfile-lint --type npm --path package-lock.json',
    },
    title: 'NPMLint',
  },
  {
    configs: [
      { file: 'commitlint.config.js', kind: 'commitlint' },
      { file: 'lint-staged.config.js', kind: 'lint-staged' },
    ],
    hint: 'commitlint + lint-staged',
    id: 'hooks',
    name: '@alexlit/config-hooks',
    plugins: [],
    preselected: true,
    title: 'Git-хуки',
  },
];

/** Идентификаторы линтеров в `lint-staged` и пакеты, которые их включают. */
export const LINT_STAGED_PLUGINS = [
  { id: 'eslint', packageId: 'eslint' },
  { id: 'htmllint', packageId: 'htmllint' },
  { id: 'lockfilelint', packageId: 'npmlint' },
  { id: 'markdownlint', packageId: 'markdownlint' },
  { id: 'npmlint', packageId: 'npmlint' },
  { id: 'prettier', packageId: 'prettier' },
  { id: 'stylelint', packageId: 'stylelint' },
];

/** Версия Node.js, которую требует Lint Kit. */
export const MIN_NODE_VERSION = '22.22.2';

/** Пакетный менеджер по умолчанию. */
export const DEFAULT_PACKAGE_MANAGER = 'npm';
