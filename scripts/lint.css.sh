#!/usr/bin/env bash
# Запускает линтер стилей

cd "$(dirname "$0")/.." || exit 1

source ./bash.config.sh

OPTION=${1:-}
FILES='**/*.{css,pcss,postcss,sass,scss,vue}'
FIX=''

echo -e "${YELLOW}stylelint ${GREY}-> ${CYAN}${FILES}${WHITE}"

if [ "$OPTION" = 'fix' ] || [ "$OPTION" = '--fix' ]; then
  FIX='--fix'
  echo -e "${GREY}autofix:${WHITE} true"
fi

stylelint ${FILES} ${FIX} \
  --allow-empty-input \
  --ignore-path .gitignore
