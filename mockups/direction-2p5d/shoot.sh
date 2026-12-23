#!/bin/sh
# usage: sh shoot.sh <name> [hash] [ms]  -> shots/<name>.png, the scene only at 1600 x 900
HERE="C:/Dev/Colton-Game/mockups/direction-2p5d"
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --enable-unsafe-swiftshader --hide-scrollbars --window-size=1312,1400 --force-device-scale-factor=1.25 --virtual-time-budget=${3:-4000} --enable-logging=stderr --v=0 --screenshot="$HERE/shots/$1-page.png" "file:///$HERE/mercys-rest-2p5d.html#$2" 2>&1 | grep -iE "CONSOLE|Failed" | cut -c1-600 | head -12
python -I -c "
import sys
from PIL import Image
im=Image.open(sys.argv[1]+'-page.png'); print(im.size)
im.crop((41,193,1599,1069)).save(sys.argv[1]+'.png')" "$HERE/shots/$1"
