# Prettier Configuration

[![version](https://npmx.dev/api/registry/badge/version/@alexlit/config-prettier)](https://www.npmjs.com/package/@alexlit/config-prettier)
[![downloads](https://npmx.dev/api/registry/badge/downloads/@alexlit/config-prettier)](https://npmx.dev/package/@alexlit/config-prettier)
[![license](https://npmx.dev/api/registry/badge/license/@alexlit/config-prettier)](LICENSE)

Готовая конфигурация [Prettier](https://prettier.io/) с плагинами для
форматирования языков и форматов, которых Prettier не поддерживает из коробки
(PHP, SQL, шаблоны, shell-скрипты и т.д.), а также расширений для сортировки
JSON и утилит Tailwind CSS. Вместо того чтобы подключать и настраивать каждый
плагин вручную, соберите конфигурацию из готовых модулей.

Плагины модульные: по умолчанию ничего не включено - вы сами перечисляете нужные
в `defineConfig`.

## Содержание

- [Установка](#установка)
- [Быстрый старт](#быстрый-старт)
- [До и после](#до-и-после)
- [Пример скриптов для package.json](#пример-скриптов-для-packagejson)
- [Настройка](#настройка)
  - [Настройки конкретного плагина](#настройки-конкретного-плагина)
  - [Общие настройки Prettier](#общие-настройки-prettier)
  - [Приоритет настроек](#приоритет-настроек)
  - [Правила для отдельных файлов](#правила-для-отдельных-файлов)
- [Плагины](#плагины)
  - [Tailwind CSS](#tailwind-css)
  - [Yuku](#yuku)
- [Миграция с v26](#миграция-с-v26)
- [Миграция с v25](#миграция-с-v25)
- [Миграция с v24](#миграция-с-v24)
- [Миграция с v23](#миграция-с-v23)
- [Известные проблемы](#известные-проблемы)

## Установка

```bash
npm i @alexlit/config-prettier -D
```

Или интерактивно, вместе с остальными пакетами:

```bash
npx @alexlit/lint-kit
```

## Быстрый старт

```js
// prettier.config.js
import { defineConfig, plugins } from '@alexlit/config-prettier';

export default defineConfig({
  plugins: [plugins.packageJson(), plugins.xml()],
});
```

## До и после

![Prettier приводит Vue-компонент с TypeScript и Tailwind CSS к единому стилю](https://raw.githubusercontent.com/alex-lit/lint-kit/master/packages/config-prettier/docs/before-after.gif)

До:

<!-- prettier-ignore -->
```vue
<script setup lang="ts">
import { computed } from "vue";
interface Props{title:string;count?:number;items:string[]}
const props=defineProps<Props>();const total=computed(()=>props.count??0);
const format=(value:number):string=>`${value} items`;
</script>

<template>
  <div class="p-4 bg-white flex items-center justify-between rounded-lg shadow">
    <h2 class="text-lg text-gray-900 font-semibold">{{ props.title }}</h2>
    <span class="text-gray-500 text-sm">{{ format(total) }}</span>
    <ul class="mt-2 space-y-1"><li v-for="item in items" :key="item"
      class="text-sm text-gray-700">{{ item }}</li></ul>
  </div>
</template>

<style scoped>
.card{@apply p-4 bg-white flex items-center rounded-lg;}
</style>
```

После `prettier --write`:

<!-- prettier-ignore -->
```vue
<script setup lang="ts">
  import { computed } from 'vue';
  interface Props {
    title: string;
    count?: number;
    items: string[];
  }
  const props = defineProps<Props>();
  const total = computed(() => props.count ?? 0);
  const format = (value: number): string => `${value} items`;
</script>

<template>
  <div class="p-4 bg-white flex items-center justify-between rounded-lg shadow">
    <h2 class="text-lg text-gray-900 font-semibold">{{ props.title }}</h2>
    <span class="text-gray-500 text-sm">{{ format(total) }}</span>
    <ul class="mt-2 space-y-1">
      <li
        v-for="item in items"
        :key="item"
        class="text-sm text-gray-700"
      >
        {{ item }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
  .card {
    @apply flex items-center rounded-lg bg-white p-4;
  }
</style>
```

`--write` форматирует `<script setup lang="ts">`, шаблон и стили, приводит
кавычки к одинарным, разбивает длинные атрибуты и сортирует классы в `@apply`.
Классы в разметке Prettier не трогает: по задумке конфигурации их сортирует
`eslint-plugin-better-tailwindcss` в ESLint.

## Пример скриптов для package.json

```json
{ "scripts": { "lint:format": "prettier . --check --write" } }
```

Каждый вызов `plugins.*()` - отдельный плагин. Добавьте только то, что нужно
проекту; полный список - в разделе [Плагины](#плагины).

Больше плагинов - просто допишите их в массив:

```js
// prettier.config.js
import { defineConfig, plugins } from '@alexlit/config-prettier';

export default defineConfig({
  plugins: [
    plugins.jsdoc(),
    plugins.mdc(),
    plugins.packageJson(),
    plugins.php(),
    plugins.pug(),
    plugins.ruby(),
    plugins.sh(),
    plugins.sortJson(),
    plugins.solidity(),
    plugins.sql(),
    plugins.tailwindcss(),
    plugins.xml(),
    // plugins.yuku(), // экспериментальный парсер JS/TS, см. раздел Yuku
  ],
});
```

## Настройка

### Настройки конкретного плагина

Чтобы переопределить настройки одного плагина, передайте объект в его вызов:

```js
// prettier.config.js
import { defineConfig, plugins } from '@alexlit/config-prettier';

export default defineConfig({
  plugins: [
    plugins.sortJson({ jsonRecursiveSort: false }),
    plugins.xml({ xmlWhitespaceSensitivity: 'preserve' }),
  ],
});
```

Скалярные опции заменяют значения плагина, а `plugins` и `overrides` дополняют
дефолтные списки. Подробнее - в разделе
[Приоритет настроек](#приоритет-настроек).

### Общие настройки Prettier

Свойство `options` - общие опции Prettier. Они перебивают настройки всех
плагинов:

```js
// prettier.config.js
import { defineConfig, plugins } from '@alexlit/config-prettier';

export default defineConfig({
  plugins: [plugins.php()],
  options: { printWidth: 100, singleQuote: false },
});
```

### Приоритет настроек

Настройки применяются в таком порядке:

1. Базовые опции пакета.
2. Конфиги плагинов в порядке массива `plugins`.
3. Опции из `options`.

Скалярные опции перекрывают друг друга. Коллекции `plugins` и `overrides` в
конфигах плагинов дополняются, а не заменяются. `plugins` дедуплицируются,
поэтому один и тот же плагин можно безопасно указать несколько раз.

Для `overrides` более позднее правило выигрывает: пользовательские overrides
идут после дефолтных и перекрывают их при совпадении `files`.

### Правила для отдельных файлов

`overrides` из фабрики добавляются к дефолтным. Например, чтобы форматировать
документацию как обычный Markdown, оставив MDC для остальных файлов:

```js
// prettier.config.js
import { defineConfig, plugins } from '@alexlit/config-prettier';

export default defineConfig({
  plugins: [
    plugins.mdc({
      overrides: [{ files: ['docs/**/*.md'], options: { parser: 'markdown' } }],
    }),
  ],
});
```

Пустой массив `overrides: []` не отключает дефолтные правила. Чтобы
переопределить поведение, добавьте свой override с теми же `files` - он будет
применён после дефолтного.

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
HTML.

Классы в шаблонах Vue/JSX форматирует `eslint-plugin-better-tailwindcss` из
`@alexlit/config-eslint`: он сортирует их и переносит по вариантам.

### Yuku

`plugins.yuku()` включает экспериментальные парсеры `yuku` и `yuku-ts` для
JavaScript и TypeScript. Плагин пока не стабилен, требует Prettier >= 3.6 и
нативные бинарники `yuku`. Для JS/TS под Yuku не загружается
`prettier-plugin-jsdoc`, поэтому JSDoc для этих файлов не форматируется.

В корневом конфиге репозитория Yuku не включён. Костыли с `overrides` и
`plugins` внутри них описаны в `plugins/yuku.js`: когда плагин стабилизируется,
их можно будет упростить.

## Миграция с v26

v27 - breaking-релиз: позиционные аргументы заменены одним объектом.

| v26                                    | v27                                  |
| -------------------------------------- | ------------------------------------ |
| `defineConfig()`                       | `defineConfig()`                     |
| `defineConfig(pluginConfigs)`          | `defineConfig({ plugins })`          |
| `defineConfig(pluginConfigs, options)` | `defineConfig({ plugins, options })` |

## Миграция с v25

ERB-плагин заменён: `prettier-plugin-eruby` удалён, вместо него используется
`@4az/prettier-plugin-html-erb`.

| v25                     | После обновления                |
| ----------------------- | ------------------------------- |
| `prettier-plugin-eruby` | `@4az/prettier-plugin-html-erb` |
| `parser: 'eruby-parse'` | `parser: 'erb-template'`        |

`plugins.ruby()` остаётся: `.rb` и `.html.erb` форматируются как раньше. Для ERB
нужны установленные Ruby-гемы `prettier_print` и `syntax_tree`.

## Миграция с v24

v25 - breaking-релиз: `plugins` и `overrides`, переданные в фабрику, теперь
дополняют дефолтные значения, а не заменяют их.

| v24                                                       | v25                                              |
| --------------------------------------------------------- | ------------------------------------------------ |
| `plugins.mdc({ plugins: ['custom'] })` заменял MDC-плагин | добавляет `custom` к `prettier-plugin-mdc`       |
| `plugins.mdc({ overrides: [...] })` заменял MDC-override  | добавляет overrides после дефолтного             |
| `plugins.ruby({ overrides: [] })` отключал ERB-override   | не отключает; добавьте override для `*.html.erb` |

Скалярные опции работают как раньше: значения из `options` заменяют дефолтные.

## Миграция с v23

v24 - breaking-релиз: плагинов по умолчанию больше нет, всё подключается явно.

| v23                            | v24                                           |
| ------------------------------ | --------------------------------------------- |
| `createConfig()`               | перечислите нужные плагины явно               |
| `createConfig({ php: true })`  | `defineConfig([plugins.php()])`               |
| `createConfig({ sql: false })` | просто не добавляйте `plugins.sql()` в список |
| `createConfig({}, options)`    | `defineConfig([...], options)`                |

Плагины, включённые по умолчанию в v23: `jsdoc`, `mdc`, `packagejson`, `pug`,
`sh`, `solidity`, `sort-json`, `xml`.

## Известные проблемы

- **yuku** экспериментальный: требует Prettier >= 3.6, тянет нативные бинарники
  и заменяет парсеры Babel/TypeScript. Для JS/TS под Yuku не работает
  `prettier-plugin-jsdoc`.
- **ERB** требует установленных Ruby-гемов `prettier_print` и `syntax_tree`.
