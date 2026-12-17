# Hooks Configuration

[![version](https://npmx.dev/api/registry/badge/version/@alexlit/config-hooks)](https://www.npmjs.com/package/@alexlit/config-hooks)
[![downloads](https://npmx.dev/api/registry/badge/downloads/@alexlit/config-hooks)](https://npmx.dev/package/@alexlit/config-hooks)
[![license](https://npmx.dev/api/registry/badge/license/@alexlit/config-hooks)](LICENSE)

Готовые конфигурации для git-хуков проекта:

- **commitlint** - проверяет, что сообщение коммита написано по
  [Conventional Commits](https://www.conventionalcommits.org/) (`fix: ...`,
  `feat: ...` и т.д.);
- **lint-staged** - запускает линтеры и форматтеры только на файлах, попавших в
  коммит;
- **simple-git-hooks** - устанавливает сами хуки в `.git/hooks`.

## Содержание

- [Быстрый старт](#быстрый-старт)
- [Настройка lint-staged](#настройка-lint-staged)
  - [Линтеры](#линтеры)
  - [Свои правила](#свои-правила)
- [Ручная установка](#ручная-установка)
  - [1. commitlint](#1-commitlint)
  - [2. lint-staged](#2-lint-staged)
  - [3. simple-git-hooks](#3-simple-git-hooks)
- [Полезные ссылки](#полезные-ссылки)

## Быстрый старт

Рекомендуемый способ -
[установщик Lint Kit](https://github.com/alex-lit/lint-kit#readme):

```bash
npx @alexlit/lint-kit --only hooks
```

Он установит `@alexlit/config-hooks`, создаст `commitlint.config.js` и
`lint-staged.config.js`, добавит в `package.json` скрипт `prepare` и настройку
`simple-git-hooks`, а затем установит хуки.

## Настройка lint-staged

У `defineConfig` один необязательный аргумент - объект с настройками.

### Линтеры

Свойство `plugins` включает и выключает линтеры (по умолчанию включены все):

| Линтер         | Команда                                             | Файлы                                                     |
| -------------- | --------------------------------------------------- | --------------------------------------------------------- |
| `eslint`       | `eslint --fix`                                      | `*.js`, `*.ts`, `*.jsx`, `*.tsx`, `*.vue`, `*.json` и др. |
| `prettier`     | `prettier --write`                                  | почти все текстовые файлы                                 |
| `stylelint`    | `stylelint --fix`                                   | `*.css`, `*.scss`, `*.sass`, `*.pcss`, `*.vue`            |
| `htmllint`     | `linthtml`                                          | `*.html`                                                  |
| `markdownlint` | `markdownlint --fix`                                | `*.md`                                                    |
| `npmlint`      | `npmPkgJsonLint`                                    | `package.json`                                            |
| `lockfilelint` | `lockfile-lint --type npm --path package-lock.json` | `package-lock.json`                                       |

Выключенный линтер заменяется на `echo "... disabled"` - правило остаётся, но
ничего не делает.

```js
// stylelint и htmllint выключены
export default defineConfig({ plugins: { stylelint: false, htmllint: false } });
```

### Свои правила

Свойство `config` дополняет или переопределяет карту по паттернам:

```js
// lint-staged.config.js
import { defineConfig } from '@alexlit/config-hooks';

export default defineConfig({
  plugins: { stylelint: false },

  config: {
    '*.css': [], // пустой массив - отключить правило для css
    '*.yaml': ['echo "Hello, .yaml!"'], // своя команда
  },
});
```

## Ручная установка

Если не хотите использовать установщик:

```bash
npm i @alexlit/config-hooks -D
```

Дальше подключите пакет вручную.

### 1. commitlint

```js
// commitlint.config.js
export default { extends: ['@alexlit/config-hooks/commitlint'] };
```

Коммит с сообщением не по Conventional Commits будет отклонён.

### 2. lint-staged

```js
// lint-staged.config.js
import { defineConfig } from '@alexlit/config-hooks';

export default defineConfig();
```

`defineConfig()` возвращает готовую карту «тип файла → команды»: при
`git commit` к изменённым файлам применяются только подходящие линтеры
(например, `.vue` - eslint + stylelint + prettier, `.md` - prettier +
markdownlint). Настройка описана выше, в разделе
[«Настройка lint-staged»](#настройка-lint-staged).

### 3. simple-git-hooks

Пропишите хуки в `package.json` и установите их:

```json
// package.json
{
  "scripts": { "prepare": "simple-git-hooks" },
  "simple-git-hooks": {
    "commit-msg": "npx commitlint --edit",
    "pre-commit": "npx lint-staged"
  }
}
```

```bash
git config --unset core.hooksPath || true
rm -rf .git/hooks/*
npx simple-git-hooks
```

Скрипт `prepare` установит хуки автоматически после `npm install`.

## Полезные ссылки

- [conventionalcommits](https://www.conventionalcommits.org/)
- [commitlint](https://commitlint.org/)
- [lint-staged](https://github.com/lint-staged/lint-staged)
- [simple-git-hooks](https://github.com/typicode/simple-git-hooks)
