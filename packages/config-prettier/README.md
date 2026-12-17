# Prettier Configuration

[![version](https://npmx.dev/api/registry/badge/version/@alexlit/config-prettier)](https://www.npmjs.com/package/@alexlit/config-prettier)
[![downloads](https://npmx.dev/api/registry/badge/downloads/@alexlit/config-prettier)](https://npmx.dev/package/@alexlit/config-prettier)
[![license](https://npmx.dev/api/registry/badge/license/@alexlit/config-prettier)](LICENSE)

Готовая конфигурация [Prettier](https://prettier.io/) с плагинами для PHP, SQL,
Pug, shell-скриптов, XML и других форматов, которые Prettier не поддерживает из
коробки. Плагины модульные: подключайте только нужные.

## Содержание

- [Быстрый старт](#быстрый-старт)
- [Конфигурация](#конфигурация)
- [Плагины](#плагины)
  - [Tailwind CSS](#tailwind-css)
  - [Yuku](#yuku)
- [Известные проблемы](#известные-проблемы)
- [Ручная установка](#ручная-установка)

## Быстрый старт

Рекомендуемый способ -
[установщик Lint Kit](https://github.com/alex-lit/lint-kit#readme):

```bash
npx @alexlit/lint-kit --only prettier
```

Он установит `@alexlit/config-prettier`, создаст `prettier.config.js` с
рекомендуемым набором плагинов и добавит скрипт `lint:format` в `package.json`.
Если конфиг уже существует, рядом появится `prettier.config.js.example`.

Плагины установщик предложит списком, где рекомендуемый набор уже отмечен -
оставьте как есть или поправьте.

## Конфигурация

`defineConfig` собирает конфиг из базовых настроек и выбранных плагинов:

```js
// prettier.config.js
import { defineConfig, plugins } from '@alexlit/config-prettier';

export default defineConfig({
  plugins: [plugins.packageJson(), plugins.xml()],
});
```

- Каждая фабрика - отдельный плагин. Передавайте в массив только нужные, полный
  список - в разделе [Плагины](#плагины).
- Каждая фабрика принимает объект с настройками. Скалярные опции заменяют
  значения плагина, а `plugins` и `overrides` дополняют дефолтные списки.
- `options` - общие настройки Prettier. Они применяются последними и перебивают
  настройки всех плагинов.

```js
// prettier.config.js
import { defineConfig, plugins } from '@alexlit/config-prettier';

export default defineConfig({
  plugins: [
    plugins.sortJson({ jsonRecursiveSort: false }),
    plugins.mdc({
      overrides: [{ files: ['docs/**/*.md'], options: { parser: 'markdown' } }],
    }),
  ],

  options: { printWidth: 100, singleQuote: false },
});
```

Порядок применения: базовые опции пакета → плагины в порядке массива →
`options`. Коллекции (`plugins`, `overrides`) дополняются и дедуплицируются,
скаляры заменяются. Пользовательские `overrides` идут после дефолтных, поэтому
выигрывают при совпадении `files`.

Скрипт для `package.json` (установщик добавляет его сам):

```json
{ "scripts": { "lint:format": "prettier . --check --write" } }
```

`prettier --write` форматирует Vue SFC целиком: script, template и styles.
Классы в разметке Prettier не сортирует - это делает
`eslint-plugin-better-tailwindcss` из `@alexlit/config-eslint`.

## Плагины

| Плагин                  | Что делает                                      | Пакет                                                                                                                                                      |
| ----------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `plugins.jsdoc()`       | Нормализует JSDoc-комментарии                   | [`prettier-plugin-jsdoc`](https://github.com/hosseinmd/prettier-plugin-jsdoc)                                                                              |
| `plugins.mdc()`         | Форматирует MDC-документы (Nuxt Content)        | [`prettier-plugin-mdc`](https://github.com/so1ve/prettier-plugin-mdc)                                                                                      |
| `plugins.packageJson()` | Сортирует ключи в package.json                  | [`prettier-plugin-packagejson`](https://github.com/matzkoh/prettier-plugin-packagejson)                                                                    |
| `plugins.php()`         | Форматирует PHP-файлы                           | [`@prettier/plugin-php`](https://github.com/prettier/plugin-php)                                                                                           |
| `plugins.pug()`         | Форматирует Pug-шаблоны с сортировкой атрибутов | [`@prettier/plugin-pug`](https://github.com/prettier/plugin-pug)                                                                                           |
| `plugins.ruby()`        | Форматирует Ruby и ERB файлы                    | [`@prettier/plugin-ruby`](https://github.com/prettier/plugin-ruby) + [`@4az/prettier-plugin-html-erb`](https://github.com/Nilkee/prettier-plugin-html-erb) |
| `plugins.sh()`          | Форматирует shell-скрипты                       | [`prettier-plugin-sh`](https://github.com/astorije/prettier-plugin-sh)                                                                                     |
| `plugins.sortJson()`    | Рекурсивно сортирует ключи JSON-объектов        | [`prettier-plugin-sort-json`](https://github.com/Gudahtt/prettier-plugin-sort-json)                                                                        |
| `plugins.solidity()`    | Форматирует контракты Solidity                  | [`prettier-plugin-solidity`](https://github.com/prettier-solidity/prettier-plugin-solidity)                                                                |
| `plugins.sql()`         | Форматирует SQL-запросы                         | [`prettier-plugin-sql`](https://github.com/un-ts/prettier/tree/master/packages/sql)                                                                        |
| `plugins.tailwindcss()` | Сортирует классы в `@apply` для CSS/SCSS/LESS   | [`prettier-plugin-tailwindcss`](https://github.com/tailwindlabs/prettier-plugin-tailwindcss)                                                               |
| `plugins.xml()`         | Форматирует XML-файлы                           | [`@prettier/plugin-xml`](https://github.com/prettier/plugin-xml)                                                                                           |
| `plugins.yuku()`        | Форматирует JS/TS экспериментальным парсером    | [`@prettier/plugin-yuku`](https://github.com/prettier/prettier/tree/main/packages/plugin-yuku)                                                             |

### Tailwind CSS

`plugins.tailwindcss()` сортирует классы только в `@apply` для CSS, SCSS и LESS.
Плагин регистрирует только CSS-парсеры, поэтому не трогает разметку Vue, JSX и
HTML. Классы в разметке сортирует `eslint-plugin-better-tailwindcss` из
`@alexlit/config-eslint`.

### Yuku

`plugins.yuku()` включает экспериментальные парсеры `yuku` и `yuku-ts` для
JavaScript и TypeScript. Плагин пока не стабилен: требует Prettier >= 3.6 и
нативные бинарники `yuku`. Для JS/TS под Yuku не загружается
`prettier-plugin-jsdoc`, поэтому JSDoc для этих файлов не форматируется.

## Известные проблемы

- **yuku** экспериментальный: требует Prettier >= 3.6, тянет нативные бинарники
  и заменяет парсеры Babel/TypeScript. Для JS/TS под Yuku не работает
  `prettier-plugin-jsdoc`.
- **ERB** требует установленных Ruby-гемов `prettier_print` и `syntax_tree`.

## Ручная установка

Если не хотите использовать установщик:

```bash
npm i @alexlit/config-prettier -D
```

Дальше возьмите конфиг из раздела [«Конфигурация»](#конфигурация) и добавьте
скрипт `lint:format` в `package.json`.
