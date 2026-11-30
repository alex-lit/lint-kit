/** Запись конфигов с защитой от перезаписи пользовательских файлов. */

import { access, copyFile, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Проверить существование файла.
 *
 * @param {string} file - Путь к файлу
 *
 * @returns {Promise<boolean>} `true`, если файл существует
 */
export const isFileExists = async (file) => {
  try {
    await access(file);

    return true;
  } catch {
    return false;
  }
};

/**
 * Получить имя файла-примера.
 *
 * @param {string} file - Имя конфига
 *
 * @returns {string} Имя с суффиксом `.example`
 */
export const getExampleName = (file) => {
  const extension = path.extname(file);

  return extension
    ? `${file.slice(0, -extension.length)}.example${extension}`
    : `${file}.example`;
};

const writeExample = async ({ content, cwd, file, force }) => {
  const exampleFile = getExampleName(file);
  const examplePath = path.join(cwd, exampleFile);

  if (!force && (await isFileExists(examplePath))) {
    return { action: 'skipped', file: exampleFile };
  }

  await writeFile(examplePath, content, 'utf8');

  return { action: 'example', file: exampleFile };
};

/**
 * Записать конфиг, не затирая пользовательские файлы.
 *
 * Если целевого файла нет и конфликтов нет, создаётся рабочий конфиг. Если файл
 * уже существует (или найден другой вариант конфига для этого инструмента),
 * создаётся файл с суффиксом `.example`. Флаг `force` перезаписывает целевой
 * файл, сохраняя копию `.bak`.
 *
 * @param {object} options - Параметры
 * @param {string} options.content - Содержимое файла
 * @param {boolean} options.collision - Найден другой конфиг инструмента
 * @param {string} options.cwd - Каталог проекта
 * @param {boolean} options.example - Всегда писать `.example`
 * @param {string} options.file - Имя конфига
 * @param {boolean} options.force - Перезаписать существующий файл
 *
 * @returns {Promise<{ action: string; file: string }>} Результат записи
 */
export const writeConfigFile = async ({
  collision,
  content,
  cwd,
  example,
  file,
  force,
}) => {
  const target = path.join(cwd, file);
  const targetExists = await isFileExists(target);

  if (!example && targetExists && !force) {
    const current = await readFile(target, 'utf8');

    return current === content
      ? { action: 'unchanged', file }
      : writeExample({ content, cwd, file, force });
  }

  if (example) {
    return writeExample({ content, cwd, file, force });
  }

  if (targetExists && force) {
    await copyFile(target, `${target}.bak`);
    await writeFile(target, content, 'utf8');

    return { action: 'overwritten', file };
  }

  if (collision) {
    return writeExample({ content, cwd, file, force });
  }

  await writeFile(target, content, 'utf8');

  return { action: 'created', file };
};
