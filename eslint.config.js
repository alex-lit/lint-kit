import { defineConfig, plugins } from '@alexlit/config-eslint';
import path from 'node:path';

export default defineConfig({
  options: [
    { files: ['**/*.js'], rules: { 'no-restricted-imports': 'off' } },
    {
      files: ['cli/**/*.test.js', 'scripts/**/*.test.js'],
      rules: { 'vitest/no-import-node-test': 'off' },
    },
  ],
  plugins: [
    plugins.javascript(),
    plugins.deMorgan(),
    plugins.esX(),
    plugins.importX(),
    plugins.jsdoc(),
    plugins.json(),
    plugins.perfectionist(),
    plugins.regexp(),
    plugins.sonar(),
    plugins.stylistic(),
    plugins.typescriptTypeChecked(),
    plugins.unicorn(),
    plugins.vue(),
    plugins.vueAccessibility(),
    plugins.vueI18n(),
    plugins.tanstackQuery(),
    plugins.vitest(),
    plugins.zod(),
    plugins.tailwindcss({
      settings: {
        'better-tailwindcss': {
          entryPoint: path.resolve(
            import.meta.dirname,
            'examples/css.tailwind.css',
          ),
        },
      },
    }),
    plugins.prettier(),
  ],
});
