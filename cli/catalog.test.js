import { plugins as eslintPlugins } from '@alexlit/config-eslint';
import { plugins as prettierPlugins } from '@alexlit/config-prettier';
import { plugins as stylelintPlugins } from '@alexlit/config-stylelint';
import assert from 'node:assert/strict';
import test from 'node:test';

import { PACKAGES } from './catalog.js';

const FACTORIES = {
  eslint: eslintPlugins,
  prettier: prettierPlugins,
  stylelint: stylelintPlugins,
};

test('все плагины каталога существуют в пакетах', () => {
  PACKAGES.filter((pkg) => pkg.plugins.length > 0).forEach((pkg) => {
    pkg.plugins.forEach((plugin) => {
      assert.equal(
        typeof FACTORIES[pkg.id][plugin.id],
        'function',
        `Нет фабрики ${pkg.id}.${plugin.id}`,
      );
    });
  });
});
