import plugin from 'eslint-plugin-sonarjs';
import { defineConfig } from 'eslint/config';

import { FILES, TEST_FILES } from '../base.js';

/** Тестовые правила SonarJS: вне тестов не должны срабатывать. */
const TEST_ONLY_RULES = [
  'sonarjs/assertions-in-test-cases',
  'sonarjs/async-test-assertions',
  'sonarjs/chai-determinate-assertion',
  'sonarjs/explicit-test-skip',
  'sonarjs/hooks-before-test-cases',
  'sonarjs/inverted-assertion-arguments',
  'sonarjs/no-debug-commands-in-ui-tests',
  'sonarjs/no-duplicate-parameterized-test-case',
  'sonarjs/no-empty-parameterized-test-dataset',
  'sonarjs/no-empty-test-title',
  'sonarjs/no-fixed-wait-in-tests',
  'sonarjs/no-forced-browser-interaction',
  'sonarjs/no-incompatible-assertion-types',
  'sonarjs/no-incomplete-assertions',
  'sonarjs/no-interpolation-in-inline-snapshots',
  'sonarjs/no-same-argument-assert',
  'sonarjs/no-skipped-tests',
  'sonarjs/no-trivial-assertions',
  'sonarjs/parameterized-tests',
  'sonarjs/prefer-cypress-should',
  'sonarjs/prefer-specific-assertions',
  'sonarjs/stable-tests',
  'sonarjs/synchronous-exception-assertions',
  'sonarjs/synchronous-suite-callback',
  'sonarjs/test-check-exception',
  'sonarjs/testing-library-prefer-query-by-disappearance',
  'sonarjs/testing-library-query-assertion',
  'sonarjs/vitest-mock-at-module-scope',
];

/**
 * Правила SonarJS.
 *
 * @param {import('eslint').Linter.Config | import('eslint').Linter.Config[]} [config]
 *
 * @returns {import('eslint').Linter.Config[]}
 *
 * @see [eslint-plugin-sonarjs](https://github.com/SonarSource/SonarJS/blob/master/packages/jsts/src/rules/README.md)
 */
export const sonar = (config = []) =>
  defineConfig([
    {
      files: FILES,
      ...plugin.configs.recommended,
      rules: {
        ...plugin.configs.recommended.rules,
        // Точные дубли core/TS/unicorn/regexp/vitest: оставляем профильные плагины.
        'sonarjs/assertions-in-tests': 'off', // vitest/expect-expect
        'sonarjs/class-name': 'off', // @typescript-eslint/naming-convention
        'sonarjs/duplicates-in-character-class': 'off', // regexp/no-dupe-characters-character-class
        'sonarjs/expression-complexity': ['error', { max: 4 }],
        'sonarjs/no-commented-code': 'warn', // шумное правило, оставляем предупреждением
        'sonarjs/no-control-regex': 'off', // no-control-regex
        'sonarjs/no-delete-var': 'off', // no-delete-var
        'sonarjs/no-duplicate-test-title': 'off', // vitest/no-identical-title
        'sonarjs/no-empty-character-class': 'off', // regexp/no-empty-character-class
        'sonarjs/no-empty-group': 'off', // regexp/no-empty-group
        'sonarjs/no-exclusive-tests': 'off', // vitest/no-focused-tests
        'sonarjs/no-misleading-character-class': 'off', // no-misleading-character-class
        'sonarjs/no-parameter-reassignment': 'off', // no-param-reassign
        'sonarjs/no-primitive-wrappers': 'off', // unicorn/new-for-builtins
        'sonarjs/no-regex-spaces': 'off', // no-regex-spaces
        'sonarjs/no-unused-vars': 'off', // @typescript-eslint/no-unused-vars
        'sonarjs/no-useless-catch': 'off', // no-useless-catch
        'sonarjs/prefer-default-last': 'off', // default-case-last
        'sonarjs/prefer-single-boolean-return': 'off', // unicorn/prefer-boolean-return
        'sonarjs/slow-regex': 'off', // regexp/no-super-linear-backtracking
        'sonarjs/todo-tag': 'off', // TODO разрешены, срочные маркеры остаются ошибкой
        'sonarjs/unused-import': 'off', // @typescript-eslint/no-unused-vars
      },
    },
    {
      // Тестовые правила SonarJS не должны срабатывать в обычном коде.
      files: FILES,
      ignores: TEST_FILES,
      rules: Object.fromEntries(TEST_ONLY_RULES.map((rule) => [rule, 'off'])),
    },
    {
      // Фейковые секреты, IP и HTTP-URL в тестах и фикстурах - норма.
      files: [...TEST_FILES, '**/{fixtures,mocks}/**/*.{js,ts,vue}'],
      rules: {
        'sonarjs/no-clear-text-protocols': 'off',
        'sonarjs/no-hardcoded-ip': 'off',
        'sonarjs/no-hardcoded-passwords': 'off',
        'sonarjs/no-hardcoded-secrets': 'off',
      },
    },

    config,
  ]);
