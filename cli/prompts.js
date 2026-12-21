/** Интерактивные вопросы установщика. */

import {
  cancel,
  confirm,
  intro,
  isCancel,
  multiselect,
  note,
  outro,
} from '@clack/prompts';
import process from 'node:process';

import { PACKAGES } from './catalog.js';
import { getRecommendedPlugins } from './render.js';

const onCancel = () => {
  cancel('Установка отменена.');
};

const askPlugins = async (packageIds, index, result) => {
  if (index >= packageIds.length) {
    return result;
  }

  const packageId = packageIds[index];
  const packageInfo = PACKAGES.find((pkg) => pkg.id === packageId);

  if (packageInfo.plugins.length === 0) {
    return askPlugins(packageIds, index + 1, result);
  }

  const selected = await multiselect({
    initialValues: getRecommendedPlugins(packageInfo),
    message: `Плагины ${packageInfo.title}`,
    options: packageInfo.plugins.map((plugin) => ({
      hint: plugin.hint,
      label: plugin.id,
      value: plugin.id,
    })),
    required: false,
  });

  if (isCancel(selected)) {
    return onCancel();
  }

  return askPlugins(packageIds, index + 1, {
    ...result,
    [packageId]: selected,
  });
};

const askPackages = async (packageIds) => {
  const selected = await multiselect({
    initialValues: packageIds,
    message: 'Какие линтеры подключить?',
    options: PACKAGES.map((pkg) => ({
      hint: pkg.hint,
      label: pkg.title,
      value: pkg.id,
    })),
    required: true,
  });

  return isCancel(selected) ? onCancel() : selected;
};

/**
 * Спросить пакеты и плагины.
 *
 * @param {object} options - Параметры
 * @param {string[]} options.packageIds - Пакеты, отмеченные по умолчанию
 * @param {boolean} [options.skipPackagePrompt] - Не спрашивать набор пакетов
 *
 * @returns {Promise<{ packageIds: string[]; plugins: object } | undefined>}
 *   Выбор
 */
export const collectSelection = async ({
  packageIds,
  skipPackagePrompt = false,
}) => {
  if (!process.stdin.isTTY) {
    throw new Error(
      'Интерактивный режим недоступен без TTY. Используйте --yes или --only.',
    );
  }

  intro('Lint Kit');

  const selected = skipPackagePrompt
    ? packageIds
    : await askPackages(packageIds);

  if (selected === undefined) {
    return;
  }

  const hasPlugins = PACKAGES.some(
    (pkg) => selected.includes(pkg.id) && pkg.plugins.length > 0,
  );

  if (hasPlugins) {
    note(
      'Enter - рекомендуемый набор, пробел - переключить, без галочек - только базовые правила.',
      'Плагины',
    );
  }

  const plugins = await askPlugins(selected, 0, {});

  // `undefined` - штатный результат отмены выбора.
  // eslint-disable-next-line consistent-return
  return plugins === undefined ? undefined : { packageIds: selected, plugins };
};

/**
 * Показать итог и запросить подтверждение.
 *
 * @param {string[]} lines - Строки итога
 *
 * @returns {Promise<boolean>} `true`, если пользователь подтвердил
 */
export const confirmPlan = async (lines) => {
  note(lines.join('\n'), 'Итог');

  const confirmed = await confirm({
    initialValue: true,
    message: 'Продолжить?',
  });

  const isCancelled = isCancel(confirmed);

  if (isCancelled) {
    onCancel();
  }

  return isCancelled ? false : confirmed;
};

/**
 * Завершить интерактивный сценарий.
 *
 * @param {string} message - Финальное сообщение
 */
export const finish = (message) => {
  outro(message);
};
