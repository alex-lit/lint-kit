#!/usr/bin/env bash
# Проверяет наличие устаревших пакетов

source "$(dirname "$0")/../bash.config.sh"

echo -e "${YELLOW}Проверяю наличие устаревших пакетов...${WHITE}"

STATUS=0

npm outdated || STATUS=$?

if [ "$STATUS" -eq 0 ]; then
  SAY_GOODBYE
fi

exit "$STATUS"
