import assert from 'node:assert/strict';
import test from 'node:test';

import { PACKAGES } from './catalog.js';
import {
  dropSupersededPlugins,
  getRecommendedPlugins,
  renderConfig,
} from './render.js';

const getPackage = (id) => PACKAGES.find((pkg) => pkg.id === id);

test('eslint рендерит выбранные плагины и ставит prettier последним', () => {
  const content = renderConfig('eslint', {
    packageIds: ['eslint'],
    plugins: ['prettier', 'vue', 'javascript'],
  });

  assert.ok(content.includes('plugins.javascript(),'));
  assert.ok(content.includes('plugins.vue(),'));
  assert.ok(content.includes('plugins.prettier(),'));
  assert.ok(content.indexOf('javascript') < content.indexOf('vue'));
  assert.ok(content.indexOf('vue') < content.indexOf('prettier'));
});

test('eslint без плагинов создаёт конфиг с базовыми правилами', () => {
  const content = renderConfig('eslint', {
    packageIds: ['eslint'],
    plugins: [],
  });

  assert.ok(content.includes("from '@alexlit/config-eslint'"));
  assert.ok(content.includes('plugins: [],'));
  assert.ok(!content.includes('{ defineConfig, plugins }'));
});

test('prettier и stylelint рендерят выбранные плагины', () => {
  const prettier = renderConfig('prettier', {
    packageIds: ['prettier'],
    plugins: ['packageJson', 'prettier'],
  });

  const stylelint = renderConfig('stylelint', {
    packageIds: ['stylelint'],
    plugins: ['scss', 'vue', 'prettier'],
  });

  assert.ok(prettier.includes("from '@alexlit/config-prettier'"));
  assert.ok(prettier.includes('plugins.packageJson(),'));
  assert.ok(stylelint.includes("from '@alexlit/config-stylelint'"));
  assert.ok(stylelint.includes('plugins.scss(),'));
});

test('lint-staged отключает невыбранные линтеры', () => {
  const content = renderConfig('lint-staged', {
    packageIds: ['eslint', 'prettier'],
    plugins: [],
  });

  assert.ok(content.includes('eslint: true'));
  assert.ok(content.includes('prettier: true'));
  assert.ok(content.includes('stylelint: false'));
  assert.ok(content.includes('htmllint: false'));
  assert.ok(content.includes('lockfilelint: false'));
  assert.ok(content.includes('npmlint: false'));
});

test('JSON-конфиги корректны', () => {
  const markdownlint = JSON.parse(
    renderConfig('markdownlint', { packageIds: [], plugins: [] }),
  );

  const npmlint = JSON.parse(
    renderConfig('npmlint', { packageIds: [], plugins: [] }),
  );

  assert.deepEqual(markdownlint, { extends: '@alexlit/config-markdownlint' });
  assert.deepEqual(npmlint, { extends: '@alexlit/config-npmlint' });
});

test('lockfilelint реэкспортирует конфиг пакета', () => {
  assert.equal(
    renderConfig('lockfilelint', { packageIds: [], plugins: [] }),
    "export { default } from '@alexlit/config-npmlint/lockfile-lint';\n",
  );
});

test('рекомендуемые наборы не пустые', () => {
  assert.equal(getRecommendedPlugins(getPackage('eslint')).length, 14);
  assert.equal(getRecommendedPlugins(getPackage('prettier')).length, 6);
  assert.equal(getRecommendedPlugins(getPackage('stylelint')).length, 13);
});

test('typescriptTypeChecked заменяет typescript', () => {
  const packageInfo = getPackage('eslint');

  assert.deepEqual(
    dropSupersededPlugins(packageInfo, [
      'typescript',
      'typescriptTypeChecked',
      'vue',
    ]),
    {
      ids: ['typescriptTypeChecked', 'vue'],
      replaced: [{ by: 'typescriptTypeChecked', id: 'typescript' }],
    },
  );

  assert.deepEqual(dropSupersededPlugins(packageInfo, ['typescript', 'vue']), {
    ids: ['typescript', 'vue'],
    replaced: [],
  });

  assert.deepEqual(dropSupersededPlugins(packageInfo, []), {
    ids: [],
    replaced: [],
  });
});
