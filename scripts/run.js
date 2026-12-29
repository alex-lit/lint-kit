import { spawnSync } from 'node:child_process';
import process from 'node:process';

const ESC = '\u{1B}';
const isWindows = process.platform === 'win32';

const COLORS = {
  cyan: `${ESC}[96m`,
  green: `${ESC}[32m`,
  grey: `${ESC}[90m`,
  reset: `${ESC}[39m`,
  yellow: `${ESC}[33m`,
};

const isColorEnabled =
  Boolean(process.stdout.isTTY) && !('NO_COLOR' in process.env);

const WINDOWS_SAFE_ARGUMENT = /^[\w@./:-]+$/;

const quoteForWindows = (arg) =>
  WINDOWS_SAFE_ARGUMENT.test(arg) ? arg : `"${arg.replaceAll('"', '""')}"`;

const normalizeArguments = (args) =>
  isWindows ? args.map((arg) => quoteForWindows(arg)) : args;

/**
 * Покрасить текст ANSI-кодом, если вывод идёт в терминал.
 *
 * @param {keyof typeof COLORS} color - Цвет
 * @param {string} text - Текст
 *
 * @returns {string} Текст с цветом или без
 */
export const paint = (color, text) =>
  isColorEnabled ? `${COLORS[color]}${text}${COLORS.reset}` : text;

/** Вывести сообщение об успешном завершении. */
export const sayGoodbye = () => {
  process.stdout.write(`${paint('yellow', 'Готово!')}\n`);
};

/**
 * Запустить команду с наследованием stdio.
 *
 * @param {string} command - Команда
 * @param {string[]} [args] - Аргументы
 *
 * @returns {number} Код возврата команды
 */
export const run = (command, args = []) => {
  const result = spawnSync(command, normalizeArguments(args), {
    shell: isWindows,
    stdio: 'inherit',
  });

  if (result.error) {
    process.stderr.write(`${result.error.message}\n`);

    return 1;
  }

  return result.status ?? 1;
};

/**
 * Запустить команду с перехватом вывода.
 *
 * @param {string} command - Команда
 * @param {string[]} [args] - Аргументы
 *
 * @returns {{ status: number; stderr: string; stdout: string }} Результат
 */
export const runCapture = (command, args = []) => {
  const result = spawnSync(command, normalizeArguments(args), {
    encoding: 'utf8',
    shell: isWindows,
  });

  if (result.error) {
    return { status: 1, stderr: result.error.message, stdout: '' };
  }

  return {
    status: result.status ?? 1,
    stderr: result.stderr ?? '',
    stdout: result.stdout ?? '',
  };
};

/**
 * Запустить команды последовательно, остановившись на первой ошибке.
 *
 * @param {[string, string[]][]} commands - Пары «команда, аргументы»
 *
 * @returns {number} Код возврата первой упавшей команды или 0
 */
export const runSequence = (commands) => {
  let index = 0;

  while (index < commands.length) {
    const [command, args] = commands[index];
    const status = run(command, args);

    if (status !== 0) {
      return status;
    }

    index += 1;
  }

  return 0;
};
