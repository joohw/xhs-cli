#!/usr/bin/env bash
set -euo pipefail
cd installers
assets=(XhsCLI-win-x64.exe XhsCLI-mac-arm64.dmg XhsCLI-mac-x64.dmg SHA256SUMS)
for asset in "${assets[@]}"; do
  wrangler r2 object put "$R2_RELEASE_BUCKET/desktop/$GITHUB_REF_NAME/$asset" --remote \
    --file "$asset" --cache-control 'public, max-age=31536000, immutable' --content-type application/octet-stream
done
for asset in "${assets[@]}"; do
  wrangler r2 object put "$R2_RELEASE_BUCKET/desktop/latest/$asset" --remote \
    --file "$asset" --cache-control 'no-cache, must-revalidate' --content-type application/octet-stream
done
printf '%s' "$GITHUB_REF_NAME" > latest.txt
wrangler r2 object put "$R2_RELEASE_BUCKET/desktop/latest.txt" --remote \
  --file latest.txt --cache-control 'no-cache, must-revalidate' --content-type text/plain
