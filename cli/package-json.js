/** Аккуратный патч package.json с сохранением форматирования. */

import { applyEdits, modify, parse } from 'jsonc-parser';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const detectFormatting = (text) => {
  const match = /\n([ \t]+)"/.exec(text);
  const indent = match?.[1] ?? '  ';

  return {
    eol: text.includes('\r\n') ? '\r\n' : '\n',
    insertSpaces: !indent.startsWith('\t'),
    tabSize: indent.startsWith('\t') ? 1 : indent.length,
  };
};

const addProperty = (text, propertyPath, value, formattingOptions) =>
  applyEdits(text, modify(text, propertyPath, value, { formattingOptions }));

const ensureTrailingNewline = (text, eol) =>
  text.endsWith('\n') ? text : `${text}${eol}`;

/**
 * Добавить недостающие npm-скрипты.
 *
 * @param {string} text - Содержимое package.json
 * @param {Record<string, string>} scripts - Скрипты для добавления
 *
 * @returns {object} Обновлённый текст и отчёт
 */
export const mergeScripts = (text, scripts) => {
  const formatting = detectFormatting(text);
  const packageJson = parse(text);

  if (!packageJson) {
    throw new Error('Не удалось разобрать package.json.');
  }

  const current = packageJson.scripts ?? {};

  const state = { added: [], conflicts: [], text, unchanged: [] };

  Object.entries(scripts).forEach(([name, value]) => {
    if (Object.hasOwn(current, name)) {
      if (current[name] === value) {
        state.unchanged.push(name);
      } else {
        state.conflicts.push(name);
      }

      return;
    }

    state.added.push(name);
    state.text = addProperty(state.text, ['scripts', name], value, formatting);
  });

  return { ...state, text: ensureTrailingNewline(state.text, formatting.eol) };
};

/**
 * Добавить конфигурацию simple-git-hooks.
 *
 * @param {string} text - Содержимое package.json
 * @param {Record<string, string>} config - Конфигурация хуков
 *
 * @returns {object} Обновлённый текст и отчёт
 */
export const mergeSimpleGitHooks = (text, config) => {
  const formatting = detectFormatting(text);
  const packageJson = parse(text);

  if (!packageJson) {
    throw new Error('Не удалось разобрать package.json.');
  }

  const current = packageJson['simple-git-hooks'];

  if (current === undefined) {
    return {
      action: 'added',
      conflicts: [],
      text: ensureTrailingNewline(
        addProperty(text, ['simple-git-hooks'], config, formatting),
        formatting.eol,
      ),
    };
  }

  if (isDeepStrictEqual(current, config)) {
    return { action: 'unchanged', conflicts: [], text };
  }

  return { action: 'skipped', conflicts: ['simple-git-hooks'], text };
};

/**
 * Записать изменения в package.json.
 *
 * @param {object} options - Параметры
 * @param {string} options.cwd - Каталог проекта
 * @param {Record<string, string>} options.scripts - Скрипты
 * @param {Record<string, string> | undefined} options.simpleGitHooks -
 *   Конфигурация хуков или `undefined`, если пакет хуков не выбран
 *
 * @returns {Promise<object>} Отчёт об изменениях
 */
export const patchPackageJson = async ({ cwd, scripts, simpleGitHooks }) => {
  const file = path.join(cwd, 'package.json');
  const text = await readFile(file, 'utf8');

  const scriptsResult = mergeScripts(text, scripts);

  const hooksResult = simpleGitHooks
    ? mergeSimpleGitHooks(scriptsResult.text, simpleGitHooks)
    : { action: 'skipped', conflicts: [], text: scriptsResult.text };

  const hasChanges =
    scriptsResult.added.length > 0 || hooksResult.action === 'added';

  if (hasChanges) {
    await writeFile(file, hooksResult.text, 'utf8');
  }

  return {
    added: scriptsResult.added,
    conflicts: [...scriptsResult.conflicts, ...hooksResult.conflicts],
    hooks: hooksResult.action,
    unchanged: scriptsResult.unchanged,
  };
};
