#!/usr/bin/env bash
# Запускает линтеры

cd "$(dirname "$0")/.." || exit 1

source ./bash.config.sh

OPTION=${1:-}
STATUS=0

echo -e "${YELLOW}Запускаю линтеры: ${GREEN}eslint, htmllint, markdownlint, npmlint, stylelint...${WHITE}"

npm run lint:es -- ${OPTION} || STATUS=$?
npm run lint:html || STATUS=$?
npm run lint:md -- ${OPTION} || STATUS=$?
npm run lint:npm || STATUS=$?
npm run lint:css -- ${OPTION} || STATUS=$?

if [ "$STATUS" -eq 0 ]; then
  SAY_GOODBYE
fi

exit "$STATUS"
