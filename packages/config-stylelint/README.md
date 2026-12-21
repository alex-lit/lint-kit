# Stylelint Configuration

[![version](https://npmx.dev/api/registry/badge/version/@alexlit/config-stylelint)](https://www.npmjs.com/package/@alexlit/config-stylelint)
[![downloads](https://npmx.dev/api/registry/badge/downloads/@alexlit/config-stylelint)](https://npmx.dev/package/@alexlit/config-stylelint)
[![license](https://npmx.dev/api/registry/badge/license/@alexlit/config-stylelint)](LICENSE)

Готовая конфигурация [Stylelint](https://stylelint.io/) для CSS, SCSS и
Vue-файлов: порядок свойств, доступность, БЭМ, поддержка SCSS и другие проверки
из популярных stylelint-плагинов. Проверки модульные: подключайте только нужные.

## Содержание

- [Быстрый старт](#быстрый-старт)
- [Конфигурация](#конфигурация)
- [Проверки](#проверки)
- [Ручная установка](#ручная-установка)
- [Полезные ссылки](#полезные-ссылки)

## Быстрый старт

Рекомендуемый способ -
[установщик Lint Kit](https://github.com/alex-lit/lint-kit#readme):

```bash
npx @alexlit/lint-kit --only stylelint
```

Он установит `@alexlit/config-stylelint`, создаст `stylelint.config.js` с
рекомендуемым набором плагинов и добавит скрипт `lint:css` в `package.json`.
Если конфиг уже существует, рядом появится `stylelint.config.js.example`.

Плагины установщик предложит списком, где рекомендуемый набор уже отмечен -
оставьте как есть или поправьте.

## Конфигурация

`defineConfig` собирает конфиг из базовых настроек и выбранных проверок:

```js
// stylelint.config.js
import { defineConfig, plugins } from '@alexlit/config-stylelint';

export default defineConfig({
  plugins: [plugins.scss(), plugins.vue(), plugins.prettier()],
});
```

- Каждая фабрика - отдельная проверка. Добавляйте только нужные, полный список -
  в разделе [Проверки](#проверки).
- `options` - общие настройки Stylelint: правила, `ignoreFiles` и т.д. Они
  применяются последними и перебивают настройки проверок в корневых `rules`.
- Фабрика принимает `rules` и `overrides`. `rules` мержатся поверхностно:
  одноимённое правило заменяет дефолтное целиком. `files` в override
  обязателен - без него Stylelint падает с ошибкой.
- Stylelint применяет `overrides` поверх корневых `rules`: последний подходящий
  override имеет наивысший приоритет. Если проверка задаёт правила в `overrides`
  (например, `plugins.bem()`), переопределяйте их тоже через `overrides` с
  подходящими `files`, а не через `rules` или `options.rules`.

```js
// stylelint.config.js
import { defineConfig, plugins } from '@alexlit/config-stylelint';

export default defineConfig({
  plugins: [
    plugins.useNesting({ rules: { 'csstools/use-nesting': 'never' } }),
    plugins.noUnresolvedModule({
      overrides: [
        { files: ['**/*.vue'], rules: { 'plugin/no-unresolved-module': null } },
      ],
    }),
  ],

  options: { ignoreFiles: ['fixtures/**'], rules: { 'max-nesting-depth': 3 } },
});
```

Порядок применения: база → проверки по порядку → `options`. Коллекции
(`extends`, `ignoreFiles`, `overrides`, `plugins`) дополняются, `plugins`
дедуплицируются, остальные поля заменяются.

### Правила БЭМ

`plugins.bem()` кладёт правила в `overrides`, как рекомендует
[`@morev/bem-stylelint-plugin`](https://morevm.github.io/bem-stylelint-plugin/guide/usage.html):
так проверки не затрагивают глобальные стили. Переопределяйте их через
`overrides` с теми же `files`:

```js
// stylelint.config.js
import { createDefineRules } from '@morev/bem-stylelint-plugin';
import { defineConfig, plugins } from '@alexlit/config-stylelint';

const defineBemRules = createDefineRules({
  separators: { element: '__', modifier: '--', modifierValue: '--' },
});

export default defineConfig({
  plugins: [
    plugins.bem({
      overrides: [
        {
          files: ['**/*.{css,pcss,postcss,sass,scss,vue}'],
          rules: defineBemRules({
            '@morev/bem/selector-pattern': null,
            '@morev/bem/no-block-properties': [
              true,
              {
                allowProperties: ['position'],
                ignoreBlocks: ['layout'],
                presets: [
                  'EXTERNAL_GEOMETRY',
                  'CONTEXT_DEPENDENT',
                  'POSITIONING',
                ],
              },
            ],
          }),
        },
      ],
    }),
  ],
});
```

Настройка правила заменяется целиком, поэтому остальные опции правила нужно
повторить. `createDefineRules` сохраняет сепараторы пакета
(`modifierValue: '--'`), иначе плагин возьмёт свой дефолт `modifierValue: '_'`.
Для импорта `createDefineRules` пакет `@morev/bem-stylelint-plugin` должен быть
доступен в проекте (при pnpm добавьте его в зависимости явно).

Из коробки `@morev/bem/match-file-name` включён только для обычных `*.vue`: для
CSS/SCSS и `*.*.vue` он отключён отдельным `override`.

### Числовые шкалы

`plugins.scales()` только подключает
[`stylelint-scales`](https://github.com/jeddy3/stylelint-scales): правил по
умолчанию нет, потому что шкалы уникальны для каждого проекта. Передайте нужные
правила через `rules`:

```js
// stylelint.config.js
import { defineConfig, plugins } from '@alexlit/config-stylelint';

export default defineConfig({
  plugins: [
    plugins.scales({
      rules: {
        'scales/font-weights': [400, 500, 600, 700],
        'scales/space': [{ scale: [0, 0.5, 1, 1.5, 2], units: ['rem'] }],
      },
    }),
  ],
});
```

Все правила `scales/*` автофиксятся: при запуске с `--fix` подходящие значения
заменяются на ближайшие из шкалы. Полный список правил и формат опций смотрите в
[README плагина](https://github.com/jeddy3/stylelint-scales#readme).

Скрипт для `package.json` (установщик добавляет его сам):

```json
{
  "scripts": {
    "lint:css": "stylelint '**/*.{css,scss,sass,pcss,vue}' --fix --ignore-path .gitignore"
  }
}
```

## Проверки

| Проверка                                        | Что делает                                           | Плагин                                                                                                                                  |
| ----------------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `plugins.a11y()`                                | Проверяет типичные ошибки доступности                | [`@double-great/stylelint-a11y`](https://github.com/double-great/stylelint-a11y)                                                        |
| `plugins.bem()`                                 | Настраивает линтинг по методологии БЭМ               | [`@morev/bem-stylelint-plugin`](https://morevm.github.io/bem-stylelint-plugin/)                                                         |
| `plugins.colorFormat()`                         | Нормализует формат цветов (hex → rgb/hsl)            | встроенное правило `color-format/format`                                                                                                |
| `plugins.declarationBlockNoIgnoredProperties()` | Запрещает бесполезные свойства в блоке объявлений    | [`stylelint-declaration-block-no-ignored-properties`](https://github.com/kristerkari/stylelint-declaration-block-no-ignored-properties) |
| `plugins.gamut()`                               | Проверяет цвета на выход за пределы цветового охвата | [`stylelint-gamut`](https://github.com/fpetrakov/stylelint-gamut)                                                                       |
| `plugins.highPerformanceAnimation()`            | Запрещает анимации, нагружающие рендеринг            | [`stylelint-high-performance-animation`](https://github.com/kristerkari/stylelint-high-performance-animation)                           |
| `plugins.logicalCss()`                          | Проверяет использование логических CSS-свойств       | [`stylelint-plugin-logical-css`](https://github.com/yuschick/stylelint-plugin-logical-css)                                              |
| `plugins.mediaUseCustomMedia()`                 | Требует использования кастомных медиа-запросов       | [`stylelint-media-use-custom-media`](https://github.com/csstools/stylelint-media-use-custom-media)                                      |
| `plugins.noIndistinguishableColors()`           | Запрещает неразличимые цвета                         | [`stylelint-no-indistinguishable-colors`](https://github.com/ierhyna/stylelint-no-indistinguishable-colors)                             |
| `plugins.noNestedMedia()`                       | Запрещает вложенные медиа-запросы                    | [`stylelint-no-nested-media`](https://github.com/dkrnl/stylelint-no-nested-media)                                                       |
| `plugins.noUnresolvedModule()`                  | Проверяет разрешение импортов                        | [`stylelint-no-unresolved-module`](https://github.com/niksy/stylelint-no-unresolved-module)                                             |
| `plugins.noUnsupportedBrowserFeatures()`        | Проверяет поддержку CSS-функций целевыми браузерами  | [`stylelint-no-unsupported-browser-features`](https://github.com/ismay/stylelint-no-unsupported-browser-features)                       |
| `plugins.order()`                               | Настраивает порядок свойств и селекторов             | [`stylelint-order`](https://github.com/hudochenkov/stylelint-order)                                                                     |
| `plugins.prettier()`                            | Интегрирует Prettier                                 | [`stylelint-prettier`](https://github.com/prettier/stylelint-prettier)                                                                  |
| `plugins.scales()`                              | Подключает числовые шкалы (без правил по умолчанию)  | [`stylelint-scales`](https://github.com/jeddy3/stylelint-scales)                                                                        |
| `plugins.scss()`                                | Настраивает линтинг SCSS                             | [`stylelint-scss`](https://github.com/kristerkari/stylelint-scss)                                                                       |
| `plugins.selectorNoEmpty()`                     | Запрещает пустые селекторы                           | [`stylelint-selector-no-empty`](https://github.com/ssivanatarajan/stylelint-selector-no-empty)                                          |
| `plugins.useNesting()`                          | Требует использования CSS-вложенности                | [`stylelint-use-nesting`](https://github.com/csstools/stylelint-use-nesting)                                                            |
| `plugins.vue()`                                 | Подключает поддержку Vue.js SFC                      | [`stylelint-config-recommended-vue`](https://github.com/ota-meshi/stylelint-config-recommended-vue)                                     |

## Ручная установка

Если не хотите использовать установщик:

```bash
npm i @alexlit/config-stylelint -D
```

Дальше возьмите конфиг из раздела [«Конфигурация»](#конфигурация) и добавьте
скрипт `lint:css` в `package.json`.

## Полезные ссылки

- [awesome-stylelint](https://github.com/stylelint/awesome-stylelint)
- [stylelint-plugin-defensive-css](https://github.com/yuschick/stylelint-plugin-defensive-css)
- [stylelint-declaration-strict-value](https://github.com/AndyOGo/stylelint-declaration-strict-value)
- [stylelint-value-no-unknown-custom-properties](https://github.com/csstools/stylelint-value-no-unknown-custom-properties)
