#!/usr/bin/env bash
# Запускает линтер JavaScript

cd "$(dirname "$0")/.." || exit 1

source ./bash.config.sh

OPTION=${1:-}
FILES='./**/*{.cjs,.mjs,.js,.jsx,.ts,.tsx,.vue,.json,.yaml,.yml}'
FIX=''

echo -e "${YELLOW}eslint ${GREY}-> ${CYAN}${FILES}${WHITE}"

if [ "$OPTION" = 'fix' ] || [ "$OPTION" = '--fix' ]; then
  FIX='--fix'
  echo -e "${GREY}autofix:${WHITE} true"
fi

eslint ${FILES} ${FIX}
