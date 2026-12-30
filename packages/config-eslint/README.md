# ESLint Configuration

[![version](https://npmx.dev/api/registry/badge/version/@alexlit/config-eslint)](https://www.npmjs.com/package/@alexlit/config-eslint)
[![downloads](https://npmx.dev/api/registry/badge/downloads/@alexlit/config-eslint)](https://npmx.dev/package/@alexlit/config-eslint)
[![license](https://npmx.dev/api/registry/badge/license/@alexlit/config-eslint)](LICENSE)

Готовая конфигурация [ESLint](https://eslint.org/) в формате flat config для
JavaScript, TypeScript, Vue.js, JSON, YAML и импортов. Правила разложены по
модулям-плагинам: подключайте только нужные, не настраивая каждый плагин
вручную.

## Содержание

- [Быстрый старт](#быстрый-старт)
- [Конфигурация](#конфигурация)
- [Плагины](#плагины)
- [Версия ECMAScript](#версия-ecmascript)
- [Правила с анализом типов](#правила-с-анализом-типов)
- [Tailwind CSS](#tailwind-css)
- [Prettier](#prettier)
- [Ручная установка](#ручная-установка)
- [Полезные ссылки](#полезные-ссылки)

## Быстрый старт

Рекомендуемый способ -
[установщик Lint Kit](https://github.com/alex-lit/lint-kit#readme):

```bash
npx @alexlit/lint-kit --only eslint
```

Он установит `@alexlit/config-eslint`, создаст `eslint.config.js` с
рекомендуемым набором плагинов и добавит скрипт `lint:es` в `package.json`. Если
конфиг уже существует, рядом появится `eslint.config.js.example`.

Плагины установщик предложит списком, где рекомендуемый набор уже отмечен -
оставьте как есть или поправьте.

## Конфигурация

`defineConfig` собирает flat-конфиг из базовых настроек и выбранных плагинов:

```js
// eslint.config.js
import { defineConfig, plugins } from '@alexlit/config-eslint';

export default defineConfig({
  plugins: [
    plugins.javascript(),
    plugins.typescript(),
    plugins.unicorn(),
    plugins.prettier(),
  ],
});
```

- Каждая фабрика возвращает массив блоков flat-конфига. Передавайте её прямо в
  `plugins`, spread не нужен.
- `plugins.prettier()` держите последним: он отключает правила, конфликтующие с
  Prettier.
- Свои блоки и настройки передавайте в `options` - они применяются последними и
  перебивают пресеты.
- Любая фабрика принимает свой flat-конфиг или массив блоков, который
  добавляется после предустановленного. Так можно точечно переопределить
  правила, `settings` и `files`:

```js
// eslint.config.js
import { defineConfig, plugins } from '@alexlit/config-eslint';

export default defineConfig({
  plugins: [
    plugins.javascript(),
    plugins.unicorn({ rules: { 'unicorn/no-null': 'off' } }),
    plugins.vue([
      { files: ['**/*.vue'], rules: { 'vue/max-lines-per-block': 'off' } },
    ]),
  ],

  options: { ignores: ['fixtures/**'], rules: { 'no-console': 'off' } },
});
```

Скрипт для `package.json` (установщик добавляет его сам):

```json
{ "scripts": { "lint:es": "eslint . --fix" } }
```

> [!NOTE]
>
> `plugins.javascript()` включает строгие правила для импортов: запрещает
> относительные импорты вида `..` и `.`, индексные импорты, расширения
> `.ts`/`.js` в путях и алиасы `~` в пользу `@`.

## Плагины

| Плагин                            | Что делает                                    | Пакет                                                                                                           |
| --------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `plugins.deMorgan()`              | Упрощает логические выражения                 | [`eslint-plugin-de-morgan`](https://github.com/azat-io/eslint-plugin-de-morgan)                                 |
| `plugins.esX()`                   | Запрещает синтаксис ECMAScript ES Next        | [`eslint-plugin-es-x`](https://github.com/eslint-community/eslint-plugin-es-x)                                  |
| `plugins.importX()`               | Проверяет импорты и модули                    | [`eslint-plugin-import-x`](https://github.com/un-ts/eslint-plugin-import-x)                                     |
| `plugins.javascript()`            | Базовые правила JavaScript                    | [`@eslint/js`](https://eslint.org/)                                                                             |
| `plugins.jsdoc()`                 | Проверяет JSDoc-комментарии                   | [`eslint-plugin-jsdoc`](https://github.com/gajus/eslint-plugin-jsdoc)                                           |
| `plugins.json()`                  | Проверяет JSON, JSONC, JSON5 и YAML           | [`@eslint/json`](https://github.com/eslint/json)                                                                |
| `plugins.perfectionist()`         | Сортирует импорты, объекты, интерфейсы и типы | [`eslint-plugin-perfectionist`](https://perfectionist.dev)                                                      |
| `plugins.pinia()`                 | Проверяет Pinia-хранилища                     | [`eslint-plugin-pinia`](https://github.com/lisilinhart/eslint-plugin-pinia)                                     |
| `plugins.prettier()`              | Отключает правила, конфликтующие с Prettier   | [`eslint-config-prettier`](https://github.com/prettier/eslint-config-prettier)                                  |
| `plugins.regexp()`                | Проверяет регулярные выражения                | [`eslint-plugin-regexp`](https://github.com/ota-meshi/eslint-plugin-regexp)                                     |
| `plugins.sonar()`                 | Проверяет код по правилам SonarJS             | [`eslint-plugin-sonarjs`](https://github.com/SonarSource/SonarJS/blob/master/packages/jsts/src/rules/README.md) |
| `plugins.stylistic()`             | Проверяет форматирование и стиль кода         | [`@stylistic/eslint-plugin`](https://eslint.style/)                                                             |
| `plugins.tailwindcss()`           | Проверяет и форматирует классы Tailwind CSS   | [`eslint-plugin-better-tailwindcss`](https://github.com/schoero/eslint-plugin-better-tailwindcss)               |
| `plugins.tanstackQuery()`         | Проверяет TanStack Query                      | [`@tanstack/eslint-plugin-query`](https://tanstack.com/query/latest/docs/eslint/eslint-plugin-query)            |
| `plugins.typescript()`            | Проверяет TypeScript без анализа типов        | [`typescript-eslint`](https://github.com/typescript-eslint/typescript-eslint)                                   |
| `plugins.typescriptTypeChecked()` | Проверяет TypeScript с анализом типов         | [`typescript-eslint`](https://github.com/typescript-eslint/typescript-eslint)                                   |
| `plugins.unicorn()`               | Проверяет код по правилам unicorn             | [`eslint-plugin-unicorn`](https://github.com/sindresorhus/eslint-plugin-unicorn)                                |
| `plugins.unocss()`                | Проверяет UnoCSS                              | [`@unocss/eslint-config`](https://unocss.dev/integrations/eslint)                                               |
| `plugins.vitest()`                | Проверяет тесты Vitest                        | [`@vitest/eslint-plugin`](https://github.com/veritem/eslint-plugin-vitest)                                      |
| `plugins.vue()`                   | Проверяет Vue.js-компоненты                   | [`eslint-plugin-vue`](https://eslint.vuejs.org/rules/)                                                          |
| `plugins.vueAccessibility()`      | Проверяет доступность Vue.js-компонентов      | [`eslint-plugin-vuejs-accessibility`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/)            |
| `plugins.vueI18n()`               | Проверяет Vue.js I18n                         | [`@intlify/eslint-plugin-vue-i18n`](https://vue-i18n.intlify.dev/)                                              |
| `plugins.zod()`                   | Проверяет Zod-схемы                           | [`eslint-plugin-zod`](https://github.com/marcalexiei/eslint-zod/tree/main/plugins/eslint-plugin-zod)            |

## Версия ECMAScript

`plugins.esX()` по умолчанию запрещает только экспериментальный синтаксис ES
Next (`flat/no-new-in-esnext`). Целевая версия ECMAScript не выбирается -
ограничения по версиям подключайте самостоятельно.

Для этого передайте нужный пресет из `ES_X_CONFIGS` - реэкспортированных
конфигов `eslint-plugin-es-x`:

```js
// eslint.config.js
import {
  defineConfig,
  ES_X_CONFIGS,
  FILES,
  plugins,
} from '@alexlit/config-eslint';

export default defineConfig({
  plugins: [
    plugins.esX({ files: FILES, ...ES_X_CONFIGS['flat/restrict-to-es2022'] }),
  ],
});
```

Встроенный `no-new-in-esnext` остаётся в силе, а переданные пресеты и настройки
применяются после него. Отключить отдельное правило можно последующим блоком с
`'off'`.

Пресет и точечное переопределение правил можно совместить, передав массив
конфигов - они применяются по порядку:

```js
// eslint.config.js
import {
  defineConfig,
  ES_X_CONFIGS,
  FILES,
  plugins,
} from '@alexlit/config-eslint';

export default defineConfig({
  plugins: [
    plugins.esX([
      { files: FILES, ...ES_X_CONFIGS['flat/restrict-to-es2022'] },
      { files: FILES, rules: { 'es-x/no-array-fromasync': 'off' } },
    ]),
  ],
});
```

Как и у остальных плагинов, правила можно переопределить переданным конфигом:

```js
// eslint.config.js
import { defineConfig, plugins } from '@alexlit/config-eslint';

export default defineConfig({
  plugins: [plugins.esX({ rules: { 'es-x/no-array-fromasync': 'off' } })],
});
```

## Правила с анализом типов

Часть правил (`no-floating-promises`, `no-misused-promises`, `await-thenable`,
`no-unsafe-*`, `switch-exhaustiveness-check`, `no-unnecessary-condition` и
другие) требует информации о типах: линтинг работает медленнее, поэтому по
умолчанию они выключены.

Включить их можно, заменив `plugins.typescript()` на
`plugins.typescriptTypeChecked()`:

```js
// eslint.config.js
import { defineConfig, plugins } from '@alexlit/config-eslint';

export default defineConfig({
  plugins: [
    plugins.javascript(),
    plugins.typescriptTypeChecked(),
    plugins.prettier(),
  ],
});
```

> [!NOTE]
>
> Нужен `tsconfig.json` в корне проекта: используется `projectService`.
> Используйте `plugins.typescriptTypeChecked()` вместо `plugins.typescript()`, а
> не вместе с ним.

## Tailwind CSS

`plugins.tailwindcss()` читает конфигурацию из `./styles/tailwind.css`. Чтобы
указать другой файл, передайте `entryPoint`:

```js
// eslint.config.js
import path from 'node:path';

import { defineConfig, plugins } from '@alexlit/config-eslint';

export default defineConfig({
  plugins: [
    plugins.tailwindcss({
      settings: {
        'better-tailwindcss': {
          entryPoint: path.resolve(import.meta.dirname, 'src/main.css'),
        },
      },
    }),
  ],
});
```

Плагин сортирует классы и переносит их по вариантам. Для Vue статический `class`
преобразуется в `:class` с шаблонным литералом, чтобы Prettier не схлопывал
переносы обратно. По этой же причине для Vue отключаются
`vue/no-useless-v-bind`, `vue/prefer-separate-static-class` и
`vue/static-class-names-order`.

`plugins.tailwindcss()` из `@alexlit/config-prettier` сортирует только `@apply`
в CSS/SCSS/LESS и не конфликтует с форматированием разметки.

Атрибуты `ui` и `:ui` из Nuxt UI уже добавлены в `selectors`, включая объектные
значения.

## Prettier

`plugins.prettier()` отключает правила ESLint, конфликтующие с Prettier, но сам
Prettier **не запускает**. Запускайте его отдельно: в редакторе, через
`prettier --check`/`--write` или lint-staged. `eslint-plugin-prettier` в пакет
не входит.

Держите `plugins.prettier()` последним среди пресетов, а форматирующие правила
не добавляйте в `options`: иначе они снова начнут конфликтовать с Prettier.

## Ручная установка

Если не хотите использовать установщик:

```bash
npm i @alexlit/config-eslint -D
```

Дальше возьмите конфиг из раздела [«Конфигурация»](#конфигурация) и добавьте
скрипт `lint:es` в `package.json`.

## Полезные ссылки

- [Awesome ESLint](https://github.com/dustinspecker/awesome-eslint)
- [ESLint - Documentation](https://eslint.org/docs/latest/)
