# Markdownlint Configuration

[![npm version](https://npmx.dev/api/registry/badge/version/@alexlit/config-markdownlint)](https://www.npmjs.com/package/@alexlit/config-markdownlint)
[![downloads](https://npmx.dev/api/registry/badge/downloads/@alexlit/config-markdownlint)](https://npmx.dev/package/@alexlit/config-markdownlint)
[![license](https://npmx.dev/api/registry/badge/license/@alexlit/config-markdownlint)](LICENSE)

Готовый набор правил [markdownlint](https://github.com/DavidAnson/markdownlint)
для Markdown-файлов. Пакет подключается одной строкой через `extends`: включены
все правила линтера по умолчанию, сняты спорные ограничения (длина строки, HTML)
и зафиксирован стиль код-блоков и списков.

Формат пакета - JSON: markdownlint-cli загружает конфиги только в JSON/YAML и не
поддерживает JS-конфиги.

## Содержание

- [Быстрый старт](#быстрый-старт)
- [Конфигурация](#конфигурация)
- [Настройка](#настройка)
- [Ручная установка](#ручная-установка)
- [Полезные ссылки](#полезные-ссылки)

## Быстрый старт

Рекомендуемый способ -
[установщик Lint Kit](https://github.com/alex-lit/lint-kit#readme):

```bash
npx @alexlit/lint-kit --only markdownlint
```

Он установит `@alexlit/config-markdownlint`, создаст `.markdownlint.json` и
добавит скрипт `lint:md` в `package.json`. Если конфиг уже существует, рядом
появится `.markdownlint.json.example`. Плагинов у пакета нет, поэтому выбор
плагинов не появится.

## Конфигурация

```json
// .markdownlint.json
{ "extends": "@alexlit/config-markdownlint" }
```

Скрипт для `package.json` (установщик добавляет его сам):

```json
{
  "scripts": {
    "lint:md": "markdownlint '**/*.md' --fix --ignore-path .gitignore"
  }
}
```

Готово: линтер работает с набором правил пакета.

## Настройка

Перечислите нужные правила в своём `.markdownlint.json` - собственные ключи
перекрывают одноимённые правила из `extends`:

```json
// .markdownlint.json
{
  "extends": "@alexlit/config-markdownlint",

  "no-inline-html": true,
  "ul-style": { "style": "asterisk" }
}
```

## Ручная установка

Если не хотите использовать установщик:

```bash
npm i @alexlit/config-markdownlint -D
```

Дальше возьмите конфиг из раздела [«Конфигурация»](#конфигурация) и добавьте
скрипт `lint:md` в `package.json`.

## Полезные ссылки

- [markdownlint](https://github.com/DavidAnson/markdownlint)
- [Список правил](https://github.com/DavidAnson/markdownlint/blob/main/doc/Rules.md)
- [markdownlint-cli](https://github.com/igorshubovych/markdownlint-cli)
