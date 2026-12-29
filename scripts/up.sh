#!/usr/bin/env bash
# Обновляет зависимости

set -e

source "$(dirname "$0")/../bash.config.sh"

echo -e "${YELLOW}Обновляю зависимости ${CURRENT_PACKAGE_NAME}...${WHITE}"

npx --yes npm-check-updates@21 \
  --format group \
  --interactive

npm install
npm dedupe

SAY_GOODBYE
