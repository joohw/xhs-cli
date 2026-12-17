#!/bin/bash
set -eu
entry=$0
if [[ -L "$entry" ]]; then entry=$(readlink "$entry"); fi
res=$(cd "$(dirname "$entry")" && pwd)
export CHROME_PATH="$res/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"
exec "$res/../MacOS/node" "$res/cli/dist/cli/index.js" "$@"
