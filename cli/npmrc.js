/** Настройка `.npmrc` для совместимости со stylelint-плагинами. */

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { isFileExists } from './write.js';

const LEGACY_PEER_DEPS = 'legacy-peer-deps=true';
const DISABLED_PATTERN = /^[ \t]*legacy-peer-deps[ \t]*=[ \t]*false[ \t]*\r?$/m;
const ENABLED_PATTERN = /^[ \t]*legacy-peer-deps[ \t]*=[ \t]*true[ \t]*\r?$/m;

/**
 * Включить `legacy-peer-deps` в `.npmrc` проекта.
 *
 * @param {object} options - Параметры
 * @param {string} options.cwd - Каталог проекта
 *
 * @returns {Promise<{ action: string; file: string }>} Результат записи
 */
export const ensureLegacyPeerDeps = async ({ cwd }) => {
  const file = path.join(cwd, '.npmrc');

  if (!(await isFileExists(file))) {
    await writeFile(file, `${LEGACY_PEER_DEPS}\n`, 'utf8');

    return { action: 'created', file: '.npmrc' };
  }

  const content = await readFile(file, 'utf8');

  if (DISABLED_PATTERN.test(content)) {
    return { action: 'conflict', file: '.npmrc' };
  }

  if (ENABLED_PATTERN.test(content)) {
    return { action: 'unchanged', file: '.npmrc' };
  }

  const eol = content.includes('\r\n') ? '\r\n' : '\n';
  const separator = content.length === 0 || content.endsWith('\n') ? '' : eol;

  await writeFile(
    file,
    `${content}${separator}${LEGACY_PEER_DEPS}${eol}`,
    'utf8',
  );

  return { action: 'updated', file: '.npmrc' };
};
