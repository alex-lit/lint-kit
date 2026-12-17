# HTMLLint Configuration

[![version](https://npmx.dev/api/registry/badge/version/@alexlit/config-htmllint)](https://www.npmjs.com/package/@alexlit/config-htmllint)
[![downloads](https://npmx.dev/api/registry/badge/downloads/@alexlit/config-htmllint)](https://npmx.dev/package/@alexlit/config-htmllint)
[![license](https://npmx.dev/api/registry/badge/license/@alexlit/config-htmllint)](LICENSE)

Готовая конфигурация [linthtml](https://github.com/linthtml/linthtml) для
HTML-разметки: рекомендованный базовый конфиг
`@linthtml/linthtml-config-recommended` плюс дополнительные правила, включая
проверки доступности и стиля разметки.

## Содержание

- [Быстрый старт](#быстрый-старт)
- [Конфигурация](#конфигурация)
- [Настройка](#настройка)
- [Расширение для VSCode](#расширение-для-vscode)
- [Ручная установка](#ручная-установка)
- [Полезные ссылки](#полезные-ссылки)

## Быстрый старт

Рекомендуемый способ -
[установщик Lint Kit](https://github.com/alex-lit/lint-kit#readme):

```bash
npx @alexlit/lint-kit --only htmllint
```

Он установит `@alexlit/config-htmllint`, создаст `linthtml.config.js` и добавит
скрипт `lint:html` в `package.json`. Если конфиг уже существует, рядом появится
`linthtml.config.js.example`. Плагинов у пакета нет, поэтому выбор плагинов не
появится.

## Конфигурация

```js
// linthtml.config.js
import { defineConfig } from '@alexlit/config-htmllint';

export default defineConfig();
```

Скрипт для `package.json` (установщик добавляет его сам):

```json
{ "scripts": { "lint:html": "linthtml '**/*.html'" } }
```

Готово: подключены рекомендованный конфиг, правила пакета и дефолтные опции
линтера.

## Настройка

Аргумент `options` накладывается поверх значений по умолчанию: `rules` - shallow
merge, `extends` и `ignoreFiles` - конкатенация.

```js
// linthtml.config.js
import { defineConfig } from '@alexlit/config-htmllint';

export default defineConfig({
  'line-max-len-ignore-regex': false,

  'rules': { 'indent-width': [true, 4], 'title-max-len': [true, 60] },
});
```

## Расширение для VSCode

[vscode-linthtml](https://marketplace.visualstudio.com/items?itemName=kamikillerto.vscode-linthtml)

## Ручная установка

Если не хотите использовать установщик:

```bash
npm i @alexlit/config-htmllint -D
```

Дальше возьмите конфиг из раздела [«Конфигурация»](#конфигурация) и добавьте
скрипт `lint:html` в `package.json`.

## Полезные ссылки

- [linthtml](https://github.com/linthtml/linthtml)
- [linthtml-config-recommended](https://github.com/linthtml/linthtml-config-recommended)
