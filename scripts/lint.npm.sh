#!/usr/bin/env bash
# Запускает линтер NPM

cd "$(dirname "$0")/.." || exit 1

source ./bash.config.sh

PACKAGE_FILES='. ./packages'
LOCK_FILE='package-lock.json'

STATUS=0

echo -e "${YELLOW}npmlint ${GREY}-> ${CYAN}${PACKAGE_FILES}${WHITE}"

npmPkgJsonLint ${PACKAGE_FILES} || STATUS=$?

echo -e "${YELLOW}lockfilelint ${GREY}-> ${CYAN}${LOCK_FILE}${WHITE}"

lockfile-lint --type npm --path ${LOCK_FILE} || STATUS=$?

exit "$STATUS"
