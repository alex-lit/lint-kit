# NPMLint Configuration

[![version](https://npmx.dev/api/registry/badge/version/@alexlit/config-npmlint)](https://www.npmjs.com/package/@alexlit/config-npmlint)
[![downloads](https://npmx.dev/api/registry/badge/downloads/@alexlit/config-npmlint)](https://npmx.dev/package/@alexlit/config-npmlint)
[![license](https://npmx.dev/api/registry/badge/license/@alexlit/config-npmlint)](LICENSE)

Готовая конфигурация
[npm-package-json-lint](https://github.com/tclindner/npm-package-json-lint) для
`package.json`: рекомендованный базовый конфиг
`npm-package-json-lint-config-default` (обязательные `name` и `version`,
корректный формат имени и версии, типы всех разделов манифеста) плюс подключение
одной строкой через `extends`.

Формат пакета - JSON: npm-package-json-lint загружает конфиги только в JSON/YAML
и не поддерживает JS-конфиги.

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
npx @alexlit/lint-kit --only npmlint
```

Он установит `@alexlit/config-npmlint`, создаст `.npmpackagejsonlintrc.json` и
добавит скрипт `lint:npm` в `package.json`. Если конфиг уже существует, рядом
появится `.npmpackagejsonlintrc.json.example`. Плагинов у пакета нет, поэтому
выбор плагинов не появится.

## Конфигурация

```json
// .npmpackagejsonlintrc.json
{ "extends": "@alexlit/config-npmlint" }
```

Скрипт для `package.json` (установщик добавляет его сам):

```json
{
  "scripts": {
    "lint:lockfile": "lockfile-lint --type npm --path package-lock.json && npmPkgJsonLint ."
  }
}
```

Готово: линтер работает с набором правил пакета.

## Настройка

Перечислите нужные правила в своём `.npmpackagejsonlintrc.json` - собственные
ключи перекрывают одноимённые правила из `extends`. Значение правила: `"error"`,
`"warning"` или `"off"`.

```json
// .npmpackagejsonlintrc.json
{
  "extends": "@alexlit/config-npmlint",

  "rules": { "keywords-type": "warning", "require-version": "off" }
}
```

Ошибку можно не снять, а ослабить - замените `"error"` на `"warning"`, чтобы
проблема не ломала сборку.

Кроме `package.json` пакет умеет проверять `package-lock.json` через
[lockfile-lint](https://github.com/lirantal/lockfile-lint) - бинарь уже входит в
зависимости пакета.

## Ручная установка

Если не хотите использовать установщик:

```bash
npm i @alexlit/config-npmlint -D
```

Дальше возьмите конфиг из раздела [«Конфигурация»](#конфигурация) и добавьте
скрипт `lint:npm` в `package.json`.

## Полезные ссылки

- [npm-package-json-lint](https://github.com/tclindner/npm-package-json-lint)
- [Список правил](https://npmpackagejsonlint.org/docs/rules)
- [Конфигурация](https://npmpackagejsonlint.org/docs/configuration)
- [npm-package-json-lint-config-default](https://github.com/tclindner/npm-package-json-lint-config-default)
- [lockfile-lint](https://github.com/lirantal/lockfile-lint)
