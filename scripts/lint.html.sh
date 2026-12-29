#!/usr/bin/env bash
# Запускает линтер HTML

cd "$(dirname "$0")/.." || exit 1

source ./bash.config.sh

FILES='**/*.html'

echo -e "${YELLOW}htmllint ${GREY}-> ${CYAN}${FILES}${WHITE}"

linthtml ${FILES}
