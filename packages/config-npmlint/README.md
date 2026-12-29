# NPMLint Configuration

[![version](https://npmx.dev/api/registry/badge/version/@alexlit/config-npmlint)](https://www.npmjs.com/package/@alexlit/config-npmlint)
[![downloads](https://npmx.dev/api/registry/badge/downloads/@alexlit/config-npmlint)](https://npmx.dev/package/@alexlit/config-npmlint)
[![license](https://npmx.dev/api/registry/badge/license/@alexlit/config-npmlint)](LICENSE)

Готовая конфигурация
[npm-package-json-lint](https://github.com/tclindner/npm-package-json-lint) для
`package.json`: базовый `npm-package-json-lint-config-default` плюс проверки
дубликатов, сортировки зависимостей и запрета `file:`/git/архивных зависимостей.
А также политики [lockfile-lint](https://github.com/lirantal/lockfile-lint) для
`package-lock.json`: только HTTPS, хост `registry.npmjs.org` и строгий
sha512-integrity.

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
`.lockfile-lintrc.js` и добавит скрипт `lint:npm` в `package.json`.

## Конфигурация

```json
// .npmpackagejsonlintrc.json
{ "extends": "@alexlit/config-npmlint" }
```

```js
// .lockfile-lintrc.js
export { default } from '@alexlit/config-npmlint/lockfile-lint';
```

`lockfile-lint` не поддерживает `extends`, поэтому политики подключаются
реэкспортом из пакета. Без `.lockfile-lintrc.*` валидаторы не включаются.

Скрипт для `package.json` (установщик добавляет его сам):

```json
{
  "scripts": {
    "lint:npm": "npmPkgJsonLint . && lockfile-lint --type npm --path package-lock.json"
  }
}
```

## Настройка

Свои правила в `.npmpackagejsonlintrc.json` перекрывают `extends`:

```json
// .npmpackagejsonlintrc.json
{
  "extends": "@alexlit/config-npmlint",

  "rules": { "keywords-type": "warning", "require-version": "error" }
}
```

`require-version` в пакете отключён, потому что пресет рассчитан в том числе на
private-приложения.

Политики lockfile-lint расширяются в JS-конфиге поверх пакета:

```js
// .lockfile-lintrc.js
import config from '@alexlit/config-npmlint/lockfile-lint';

export default {
  ...config,
  'allowed-hosts': [...config['allowed-hosts'], 'npm.example.com'],
};
```

## Ручная установка

Если не хотите использовать установщик:

```bash
npm i @alexlit/config-npmlint -D
```

Дальше создайте конфиги из раздела [«Конфигурация»](#конфигурация) и добавьте
скрипт `lint:npm` в `package.json`.

## Полезные ссылки

- [npm-package-json-lint](https://github.com/tclindner/npm-package-json-lint)
- [Список правил](https://npmpackagejsonlint.org/docs/rules)
- [Конфигурация](https://npmpackagejsonlint.org/docs/configuration)
- [npm-package-json-lint-config-default](https://github.com/tclindner/npm-package-json-lint-config-default)
- [lockfile-lint](https://github.com/lirantal/lockfile-lint)
