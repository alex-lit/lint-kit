# Запускает линтеры

source "$(dirname $0)"/../bash.config.sh

OPTION=${1}

echo -e "${YELLOW}Запускаю линтеры: ${GREEN}eslint, htmllint, markdownlint, npmlint, stylelint...${WHITE}"

npm run lint:es ${OPTION}
npm run lint:html
npm run lint:md ${OPTION}
npm run lint:npm
npm run lint:css ${OPTION}

SAY_GOODBYE
