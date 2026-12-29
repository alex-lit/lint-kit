#!/usr/bin/env bash
# Проверяет .editorconfig

set -e

source "$(dirname "$0")/../bash.config.sh"

echo -e "${YELLOW}Проверяю .editorconfig...${WHITE}"

editorconfig-checker

SAY_GOODBYE
