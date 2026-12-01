# Lint Kit

[![version](https://npmx.dev/api/registry/badge/version/@alexlit/lint-kit)](https://www.npmjs.com/package/@alexlit/lint-kit)
[![downloads](https://npmx.dev/api/registry/badge/downloads/@alexlit/lint-kit)](https://npmx.dev/package/@alexlit/lint-kit)
[![license](https://npmx.dev/api/registry/badge/license/@alexlit/lint-kit)](LICENSE)

Набор пакетов с конфигурациями для линтинга и форматирования кода Vue +
TypeScript проектов.

## Быстрый старт

Рекомендуемый способ установки - интерактивный установщик. Запустите его в корне
проекта:

```bash
npx @alexlit/lint-kit
```

Установщик спросит, какие линтеры подключить и какие плагины включить, поставит
выбранные пакеты, создаст конфиги, добавит скрипты в `package.json` и настроит
git-хуки.

Требования: Node.js >= 22.22.2 и ESM-проект (`"type": "module"` в
`package.json`).

### Один пакет

Можно поставить только нужный линтер. Идентификатор пакета - первая колонка
таблицы [«Пакеты»](#пакеты), пример:

```bash
npx @alexlit/lint-kit --only eslint
```

Установщик спросит только плагины выбранного пакета; рекомендуемый набор уже
отмечен в списке - оставьте как есть или поправьте. Несколько пакетов - через
запятую: `--only eslint,prettier`.

### Что делает установщик

- ставит только выбранные пакеты (`@alexlit/config-eslint` и т.д.) в
  `devDependencies`;
- создаёт рабочие конфиги, если файла ещё нет;
- если конфиг уже существует, создаёт рядом файл с суффиксом `.example`
  (`eslint.config.js.example`) и не трогает ваш - перенесите нужные настройки
  вручную;
- добавляет недостающие npm-скрипты (`lint:es`, `lint:format`, ...) и
  `simple-git-hooks` в `package.json`;
- устанавливает git-хуки через `simple-git-hooks`.

Для npm при выборе Stylelint установщик добавляет `--legacy-peer-deps` в команду
установки и строку `legacy-peer-deps=true` в `.npmrc` проекта: часть
stylelint-плагинов пока объявляет несовместимые peer-диапазоны. Запись `.npmrc`
можно отключить флагом `--no-npmrc`.

## Пакеты

| Пакет                                                  | Назначение                         |
| :----------------------------------------------------- | :--------------------------------- |
| [eslint](packages/config-eslint/README.md)             | Линтинг JavaScript и TypeScript    |
| [hooks](packages/config-hooks/README.md)               | Git-хуки (commitlint, lint-staged) |
| [htmllint](packages/config-htmllint/README.md)         | Линтинг HTML                       |
| [markdownlint](packages/config-markdownlint/README.md) | Линтинг Markdown                   |
| [npmlint](packages/config-npmlint/README.md)           | Линтинг `package.json`             |
| [prettier](packages/config-prettier/README.md)         | Форматирование кода                |
| [stylelint](packages/config-stylelint/README.md)       | Линтинг CSS                        |

## Флаги

| Флаг                          | Назначение                                  |
| :---------------------------- | :------------------------------------------ |
| `--dry-run`                   | Показать план и ничего не менять            |
| `--example`                   | Всегда создавать `<файл>.example`           |
| `--force`                     | Перезаписать конфиги, сохранив копии `.bak` |
| `--no-install`                | Не устанавливать пакеты                     |
| `--no-npmrc`                  | Не менять `.npmrc`                          |
| `--no-scripts`                | Не менять `package.json`                    |
| `--only eslint,prettier`      | Только указанные пакеты                     |
| `--plugins eslint=javascript` | Свой набор плагинов пакета                  |
| `--pm pnpm`                   | Пакетный менеджер: npm, pnpm, yarn, bun     |
| `--skip hooks`                | Исключить пакеты                            |
| `--yes`, `-y`                 | Все пакеты с рекомендуемыми плагинами       |

Полная справка: `npx @alexlit/lint-kit --help`.

## Ручная установка

Обычно этот способ не нужен: установщик сам ставит пакеты и создаёт конфиги. Он
пригодится, если нужен полный контроль над версиями и конфигами.

```bash
# установка необходимых пакетов
npm i -D @alexlit/config-eslint @alexlit/config-prettier
```

Инструкции по настройке каждого пакета приведены в его README (см. ссылки в
разделе [«Пакеты»](#пакеты)).
