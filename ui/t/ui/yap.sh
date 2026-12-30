#!/bin/bash
# builds shell.html, dev.html and t/ui/dene.html (dev.html with the stand-ins of sahte.js in front of ui.js)
cd "$(dirname "$0")/../.." && python3 -I t/ui/kabuk.py && python3 -I build.py && sed -e 's#<head>#<head><base href="../../">#' -e 's#<script src="src/isletme.js#<script src="t/ui/sahte.js"></script>\n&#' dev.html > t/ui/dene.html
