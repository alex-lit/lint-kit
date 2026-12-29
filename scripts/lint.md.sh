#!/usr/bin/env bash
# Запускает линтер Markdown-файлов

cd "$(dirname "$0")/.." || exit 1

source ./bash.config.sh

OPTION=${1:-}
FILES='**/*.md'
FIX=''

echo -e "${YELLOW}markdownlint ${GREY}-> ${CYAN}${FILES}${WHITE}"

if [ "$OPTION" = 'fix' ] || [ "$OPTION" = '--fix' ]; then
  FIX='--fix'
  echo -e "${GREY}autofix:${WHITE} true"
  prettier --write ${FILES}
fi

markdownlint ${FILES} ${FIX}
