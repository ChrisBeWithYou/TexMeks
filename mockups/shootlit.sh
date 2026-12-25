#!/bin/sh
# usage: sh shootlit.sh <name> <hash> [ms]   -> shots/lit_<name>.png (stage crop)
HERE="$(cd "$(dirname "$0")" && pwd -W)"
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --enable-unsafe-swiftshader --hide-scrollbars --window-size=1100,1300 --virtual-time-budget=${3:-9000} --enable-logging=stderr --v=0 --screenshot="$HERE/shots/lit_$1.png" "file:///$HERE/texmechs-lit.html#$2" 2>&1 | grep -iE "CONSOLE|Failed" | cut -c1-300 | head -6
