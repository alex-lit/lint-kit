/** Оркестрация интерактивной установки. */

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

import { HELP_TEXT, parseArguments } from './args.js';
import { MIN_NODE_VERSION, PACKAGES } from './catalog.js';
import {
  getExecCommand,
  getInstallCommand,
  installGitHooks,
  installPackages,
  isGitRepository,
} from './install.js';
import { ensureLegacyPeerDeps } from './npmrc.js';
import { patchPackageJson } from './package-json.js';
import {
  assertEsm,
  assertNodeVersion,
  detectConfigs,
  detectPackageManager,
  isDependencyInstalled,
  readPackageJson,
} from './project.js';
import { collectSelection, confirmPlan, finish } from './prompts.js';
import {
  dropSupersededPlugins,
  getRecommendedPlugins,
  renderConfig,
} from './render.js';
import { getExampleName, isFileExists, writeConfigFile } from './write.js';

const GIT_HOOKS_CONFIG = {
  'commit-msg': 'npx commitlint --edit',
  'pre-commit': 'npx lint-staged',
};

const ACTION_LABELS = {
  created: 'создан',
  example: 'создан пример',
  overwritten: 'перезаписан, копия .bak',
  skipped: 'пропущен, файл уже существует',
  unchanged: 'без изменений',
  updated: 'обновлён',
};

const writeLine = (line = '') => {
  process.stdout.write(`${line}\n`);
};

const readVersion = async () => {
  const file = path.join(import.meta.dirname, '..', 'package.json');
  const packageJson = JSON.parse(await readFile(file, 'utf8'));

  return packageJson.version;
};

const getPlural = (count, one, few, many) => {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) {
    return one;
  }

  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return few;
  }

  return many;
};

const validatePackageIds = (ids, flag) => {
  ids.forEach((id) => {
    if (PACKAGES.every((pkg) => pkg.id !== id)) {
      throw new Error(`Неизвестный пакет в --${flag}: ${id}`);
    }
  });
};

const validatePlugins = (overrides) => {
  Object.entries(overrides).forEach(([packageId, pluginIds]) => {
    const packageInfo = PACKAGES.find((pkg) => pkg.id === packageId);

    if (!packageInfo) {
      throw new Error(`Неизвестный пакет в --plugins: ${packageId}`);
    }

    pluginIds.forEach((pluginId) => {
      if (packageInfo.plugins.every((plugin) => plugin.id !== pluginId)) {
        throw new Error(`У пакета ${packageId} нет плагина ${pluginId}`);
      }
    });
  });
};

const getBasePackageIds = (flags) => {
  if (flags.only.length > 0) {
    return flags.only;
  }

  if (flags.yes) {
    return PACKAGES.map((pkg) => pkg.id);
  }

  return PACKAGES.filter((pkg) => pkg.preselected).map((pkg) => pkg.id);
};

const resolvePackageIds = (flags) => {
  validatePackageIds(flags.only, 'only');
  validatePackageIds(flags.skip, 'skip');

  const packageIds = getBasePackageIds(flags).filter(
    (id) => !flags.skip.includes(id),
  );

  if (packageIds.length === 0) {
    throw new Error('Не выбрано ни одного пакета.');
  }

  return packageIds;
};

const buildPlugins = ({ overrides, packageIds }) => {
  const plugins = {};

  PACKAGES.filter((pkg) => packageIds.includes(pkg.id)).forEach((pkg) => {
    if (Object.hasOwn(overrides, pkg.id)) {
      plugins[pkg.id] = overrides[pkg.id];

      return;
    }

    plugins[pkg.id] = pkg.plugins.length > 0 ? getRecommendedPlugins(pkg) : [];
  });

  return plugins;
};

const getPluginSummary = (packageInfo, pluginIds) =>
  pluginIds.length === 0
    ? `${packageInfo.title}: только базовые правила`
    : `${packageInfo.title}: ${pluginIds.length} ${getPlural(
        pluginIds.length,
        'плагин',
        'плагина',
        'плагинов',
      )}`;

const isExampleFile = (plan, flags) =>
  flags.example ||
  (plan.targetExists && !flags.force) ||
  (!plan.targetExists && plan.collision);

const buildSummary = ({
  extraNames,
  filePlans,
  flags,
  hooksSelected,
  installNames,
  packageIds,
  plugins,
  pm,
  replacedLines,
  requiresLegacyPeerDeps,
  requiresNpmrc,
  scripts,
}) => {
  const selectedPackages = PACKAGES.filter((pkg) =>
    packageIds.includes(pkg.id),
  );

  const pluginLines = selectedPackages
    .filter((pkg) => pkg.plugins.length > 0)
    .map((pkg) => getPluginSummary(pkg, plugins[pkg.id] ?? []));

  const fileLines = [
    ...filePlans.map((plan) =>
      isExampleFile(plan, flags) ? getExampleName(plan.file) : plan.file,
    ),
    ...(requiresNpmrc ? ['.npmrc (legacy-peer-deps=true)'] : []),
  ];

  const hasScripts = Object.keys(scripts).length > 0;

  const packageJsonLines = hasScripts
    ? [
        '',
        `package.json: scripts ${Object.keys(scripts).join(', ')}`,
        ...(hooksSelected ? ['package.json: simple-git-hooks'] : []),
      ]
    : [];

  return [
    `Пакетный менеджер: ${pm}${
      requiresLegacyPeerDeps ? ' (--legacy-peer-deps)' : ''
    }`,
    `Пакеты: ${
      installNames.length > 0 ? installNames.join(', ') : 'все уже установлены'
    }`,
    ...(extraNames.length > 0
      ? [`Дополнительно: ${extraNames.join(', ')}`]
      : []),
    ...(pluginLines.length > 0
      ? [
          '',
          'Плагины:',
          ...pluginLines.map((line) => `  ${line}`),
          ...replacedLines.map((line) => `  ${line}`),
        ]
      : []),
    ...(fileLines.length > 0
      ? ['', 'Файлы:', ...fileLines.map((line) => `  ${line}`)]
      : []),
    ...packageJsonLines,
  ];
};

const prepareProject = async (flags) => {
  const { data: packageJson } = await readPackageJson(flags.cwd);

  assertEsm(packageJson);

  const pm = await detectPackageManager({
    cwd: flags.cwd,
    forced: flags.pm,
    packageJson,
  });

  const existingConfigs = await detectConfigs(flags.cwd, packageJson);
  const defaultPackageIds = resolvePackageIds(flags);

  return { defaultPackageIds, existingConfigs, packageJson, pm };
};

const resolveSelection = async ({ defaultPackageIds, flags }) => {
  const isInteractive = !flags.yes && Boolean(process.stdin.isTTY);

  if (!isInteractive && !flags.yes && flags.only.length === 0) {
    throw new Error(
      'Интерактивный режим недоступен без TTY. Используйте --yes или --only.',
    );
  }

  if (!isInteractive) {
    return {
      isInteractive,
      packageIds: defaultPackageIds,
      plugins: buildPlugins({
        overrides: flags.plugins,
        packageIds: defaultPackageIds,
      }),
    };
  }

  const collected = await collectSelection({
    packageIds: defaultPackageIds,
    skipPackagePrompt: flags.only.length > 0,
  });

  if (collected === undefined) {
    // `undefined` - штатный результат отмены интерактивного выбора.
    // eslint-disable-next-line consistent-return
    return;
  }

  return {
    isInteractive,
    packageIds: collected.packageIds,
    plugins: { ...collected.plugins, ...flags.plugins },
  };
};

const buildPlan = async ({
  existingConfigs,
  flags,
  packageIds,
  packageJson,
  plugins,
  pm,
}) => {
  const selectedPackages = PACKAGES.filter((pkg) =>
    packageIds.includes(pkg.id),
  );

  const hooksSelected = packageIds.includes('hooks');

  const requiresLegacyPeerDeps =
    pm === 'npm' && packageIds.includes('stylelint');

  const requiresNpmrc = requiresLegacyPeerDeps && flags.npmrc;

  const resolved = Object.fromEntries(
    selectedPackages.map((pkg) => [
      pkg.id,
      dropSupersededPlugins(pkg, plugins[pkg.id] ?? []),
    ]),
  );

  const resolvedPlugins = Object.fromEntries(
    Object.entries(resolved).map(([packageId, { ids }]) => [packageId, ids]),
  );

  const replacedLines = selectedPackages.flatMap((pkg) =>
    resolved[pkg.id].replaced.map(
      ({ by, id }) => `${pkg.title}: ${id} заменён на ${by}`,
    ),
  );

  const installNames = selectedPackages
    .filter((pkg) => !isDependencyInstalled(packageJson, pkg.name))
    .map((pkg) => pkg.name);

  const extraNames = [
    ...new Set(
      selectedPackages.flatMap((pkg) =>
        (resolvedPlugins[pkg.id] ?? []).flatMap(
          (pluginId) =>
            pkg.plugins.find((plugin) => plugin.id === pluginId)?.extraDeps ??
            [],
        ),
      ),
    ),
  ].filter((name) => !isDependencyInstalled(packageJson, name));

  const configPlans = await Promise.all(
    selectedPackages.flatMap((pkg) =>
      pkg.configs.map(async (config) => ({
        ...config,
        collision: Object.hasOwn(existingConfigs, config.kind),
        content: renderConfig(config.kind, {
          packageIds,
          plugins: resolvedPlugins[pkg.id] ?? [],
        }),
        targetExists: await isFileExists(path.join(flags.cwd, config.file)),
      })),
    ),
  );

  const filePlans = configPlans;

  const scripts = Object.fromEntries(
    [
      ...selectedPackages
        .map((pkg) => pkg.script)
        .filter((script) => script !== undefined),
      ...(hooksSelected
        ? [{ name: 'prepare', value: 'simple-git-hooks' }]
        : []),
    ].map((script) => [script.name, script.value]),
  );

  const summary = buildSummary({
    extraNames,
    filePlans,
    flags,
    hooksSelected,
    installNames,
    packageIds,
    plugins: resolvedPlugins,
    pm,
    replacedLines,
    requiresLegacyPeerDeps,
    requiresNpmrc,
    scripts,
  });

  return {
    extraNames,
    filePlans,
    hooksSelected,
    installNames,
    packageIds,
    pm,
    requiresLegacyPeerDeps,
    requiresNpmrc,
    scripts,
    summary,
  };
};

const writeReport = (results) => {
  results.forEach((result) => {
    writeLine(`${result.file}: ${ACTION_LABELS[result.action]}`);
  });
};

const npmrcStep = async ({ flags, plan }) => {
  if (!plan.requiresNpmrc) {
    return;
  }

  const result = await ensureLegacyPeerDeps({ cwd: flags.cwd });

  if (result.action === 'conflict') {
    writeLine(
      'Предупреждение: в .npmrc указан legacy-peer-deps=false. Текущая установка пройдёт с флагом, но следующий npm install может упасть.',
    );

    return;
  }

  writeLine(`.npmrc: ${ACTION_LABELS[result.action]}`);
};

const installStep = async ({ flags, plan }) => {
  const names = [...plan.installNames, ...plan.extraNames];

  if (names.length === 0) {
    return;
  }

  if (plan.requiresLegacyPeerDeps) {
    writeLine(
      'Для npm включён --legacy-peer-deps: у части stylelint-плагинов несовместимые peer-диапазоны.',
    );
  }

  const installOptions = {
    legacyPeerDeps: plan.requiresLegacyPeerDeps,
    names,
    pm: plan.pm,
  };

  if (!flags.install) {
    writeLine(
      `Пакеты не установлены. Выполните: ${getInstallCommand(installOptions)}`,
    );

    return;
  }

  writeLine(`Устанавливаю: ${getInstallCommand(installOptions)}`);
  await installPackages({ cwd: flags.cwd, ...installOptions });
};

const writeStep = async ({ flags, plan }) => {
  if (plan.filePlans.length === 0) {
    return;
  }

  const results = await Promise.all(
    plan.filePlans.map((filePlan) =>
      writeConfigFile({
        collision: filePlan.collision,
        content: filePlan.content,
        cwd: flags.cwd,
        example: flags.example,
        file: filePlan.file,
        force: flags.force,
      }),
    ),
  );

  writeReport(results);
};

const patchStep = async ({ flags, plan }) => {
  if (!flags.scripts) {
    return;
  }

  const report = await patchPackageJson({
    cwd: flags.cwd,
    scripts: plan.scripts,
    simpleGitHooks: plan.hooksSelected ? GIT_HOOKS_CONFIG : undefined,
  });

  if (report.added.length > 0) {
    writeLine(`package.json: добавлены scripts ${report.added.join(', ')}`);
  }

  if (report.conflicts.length > 0) {
    writeLine(
      `package.json: не изменены существующие ключи ${report.conflicts.join(', ')}`,
    );
  }
};

const hooksStep = async ({ flags, plan }) => {
  if (!plan.hooksSelected) {
    return;
  }

  if (!flags.install) {
    writeLine(
      `После установки зависимостей выполните: ${getExecCommand({
        command: 'simple-git-hooks',
        pm: plan.pm,
      })}`,
    );

    return;
  }

  if (!flags.scripts) {
    return;
  }

  if (isGitRepository(flags.cwd)) {
    await installGitHooks({ cwd: flags.cwd, pm: plan.pm });
    writeLine('Git-хуки установлены.');

    return;
  }

  writeLine(
    'Предупреждение: каталог не является git-репозиторием, хуки не установлены.',
  );
};

const executePlan = async ({ flags, plan }) => {
  await npmrcStep({ flags, plan });
  await installStep({ flags, plan });
  await writeStep({ flags, plan });
  await patchStep({ flags, plan });
  await hooksStep({ flags, plan });
};

const getNextSteps = (packageIds, pm) =>
  PACKAGES.filter((pkg) => packageIds.includes(pkg.id))
    .map((pkg) => pkg.script)
    .filter((script) => script !== undefined)
    .map((script) => `  ${pm} run ${script.name}`);

/**
 * Запустить установщик.
 *
 * @param {string[]} rawArguments - Аргументы после имени команды
 */
export const run = async (rawArguments) => {
  const flags = parseArguments(rawArguments);

  if (flags.help) {
    process.stdout.write(HELP_TEXT);

    return;
  }

  if (flags.version) {
    writeLine(await readVersion());

    return;
  }

  assertNodeVersion(process.versions.node, MIN_NODE_VERSION);
  validatePlugins(flags.plugins);

  const project = await prepareProject(flags);

  const selection = await resolveSelection({
    defaultPackageIds: project.defaultPackageIds,
    flags,
  });

  if (selection === undefined) {
    return;
  }

  const plan = await buildPlan({
    ...project,
    flags,
    packageIds: selection.packageIds,
    plugins: selection.plugins,
  });

  if (selection.isInteractive) {
    const isConfirmed = await confirmPlan(plan.summary);

    if (!isConfirmed) {
      return;
    }
  } else {
    writeLine('');
    plan.summary.forEach((line) => {
      writeLine(line);
    });
    writeLine('');
  }

  if (flags.dryRun) {
    writeLine('Dry run: изменения не применены.');

    return;
  }

  await executePlan({ flags, plan });

  const nextSteps = getNextSteps(plan.packageIds, plan.pm);

  const message = [
    'Готово.',
    nextSteps.length > 0 ? 'Дальше:' : '',
    ...nextSteps,
  ]
    .filter((line) => line !== '')
    .join('\n');

  if (selection.isInteractive) {
    finish(message);
  } else {
    writeLine(message);
  }
};
