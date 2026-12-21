import { mergeConfigs } from '../utils/merge-configs.js';

const DEFAULTS = { plugins: ['stylelint-scales'] };

/**
 * Подключает числовые шкалы Stylelint без включения правил.
 *
 * Шкалы уникальны для проекта, поэтому правила по умолчанию не заданы.
 * Передайте нужные правила через `options.rules`.
 *
 * @param {Partial<import('stylelint').Config>} [options]
 *
 * @returns {import('stylelint').Config}
 *
 * @see [stylelint-scales](https://github.com/jeddy3/stylelint-scales)
 */
export const scales = (options = {}) => mergeConfigs(DEFAULTS, options);
