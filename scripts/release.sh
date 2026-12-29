#!/usr/bin/env bash
# Релиз пакета (коммит в npm и git)

set -euo pipefail

source "$(dirname "$0")/../bash.config.sh"

VERSION=${1:-patch} # patch | minor | major

# Проверяем, что в registry нет версии выше текущей.
# Иначе changelogen поднимет версию от git-тега и npm publish упадёт:
# "previously published version X is higher than the new version Y".
REGISTRY_CHECK_ERROR=$(mktemp)
set +e
REGISTRY_HIGHER_VERSION=$(npm view "${CURRENT_PACKAGE_NAME}@>${CURRENT_PACKAGE_VERSION}" version 2> "${REGISTRY_CHECK_ERROR}")
REGISTRY_CHECK_STATUS=$?
set -e

if [ "${REGISTRY_CHECK_STATUS}" -ne 0 ]; then
  if grep -q 'E404' "${REGISTRY_CHECK_ERROR}"; then
    REGISTRY_HIGHER_VERSION=""
  else
    cat "${REGISTRY_CHECK_ERROR}"
    rm -f "${REGISTRY_CHECK_ERROR}"
    echo -e "${YELLOW}Не удалось проверить версии ${CURRENT_PACKAGE_NAME} в registry.${WHITE}"
    exit 1
  fi
fi

rm -f "${REGISTRY_CHECK_ERROR}"

if [ -n "${REGISTRY_HIGHER_VERSION}" ]; then
  echo -e "${YELLOW}В registry уже есть ${GREEN}${CURRENT_PACKAGE_NAME}@${REGISTRY_HIGHER_VERSION}${YELLOW}, это выше текущей версии ${GREEN}${CURRENT_PACKAGE_VERSION}${YELLOW}.${WHITE}"
  echo -e "${YELLOW}Сначала синхронизируйте версию в git с registry, иначе npm publish завершится ошибкой.${WHITE}"
  exit 1
fi

npm run semver -- --${VERSION}

CURRENT_PACKAGE_NAME=$(node -p "require('./package.json').name")
CURRENT_PACKAGE_VERSION=$(node -p "require('./package.json').version")

echo -e "${YELLOW}Релиз пакета ${GREEN}${CURRENT_PACKAGE_NAME}@${CURRENT_PACKAGE_VERSION}${YELLOW}...${WHITE}"

echo -e "${YELLOW}Коммит в ${GREEN}git${YELLOW}...${WHITE}"
# --follow-tags: пушим вместе с тегом, созданным в semver.sh
git push --follow-tags

echo -e "${YELLOW}Публикация в ${GREEN}registry.npmjs.org${YELLOW}...${WHITE}"
npm publish

SAY_GOODBYE
