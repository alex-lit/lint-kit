/** Интерактивные вопросы установщика. */

import {
  cancel,
  confirm,
  intro,
  isCancel,
  multiselect,
  note,
  outro,
  select,
} from '@clack/prompts';
import process from 'node:process';

import { PACKAGES } from './catalog.js';
import { getRecommendedPlugins } from './render.js';

const PLUGIN_MODES = [
  { label: 'Рекомендуемый набор', value: 'recommended' },
  { label: 'Выбрать вручную', value: 'manual' },
  { label: 'Только базовые правила', value: 'none' },
];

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

  const recommended = getRecommendedPlugins(packageInfo);

  const mode = await select({
    initialValue: 'recommended',
    message: `Плагины ${packageInfo.title}`,
    options: PLUGIN_MODES,
  });

  if (isCancel(mode)) {
    onCancel();

    return;
  }

  if (mode === 'none') {
    return askPlugins(packageIds, index + 1, { ...result, [packageId]: [] });
  }

  if (mode === 'manual') {
    const manual = await multiselect({
      initialValues: recommended,
      message: `Плагины ${packageInfo.title}`,
      options: packageInfo.plugins.map((plugin) => ({
        hint: plugin.hint,
        label: plugin.id,
        value: plugin.id,
      })),
      required: false,
    });

    if (isCancel(manual)) {
      onCancel();

      return;
    }

    return askPlugins(packageIds, index + 1, {
      ...result,
      [packageId]: manual,
    });
  }

  return askPlugins(packageIds, index + 1, {
    ...result,
    [packageId]: recommended,
  });
};

/**
 * Спросить пакеты и плагины.
 *
 * @param {object} options - Параметры
 * @param {string[]} options.packageIds - Пакеты, отмеченные по умолчанию
 *
 * @returns {Promise<{ packageIds: string[]; plugins: object } | undefined>}
 *   Выбор
 */
export const collectSelection = async ({ packageIds }) => {
  if (!process.stdin.isTTY) {
    throw new Error(
      'Интерактивный режим недоступен без TTY. Используйте --yes или --only.',
    );
  }

  intro('Lint Kit');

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

  if (isCancel(selected)) {
    onCancel();

    return;
  }

  const plugins = await askPlugins(selected, 0, {});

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
