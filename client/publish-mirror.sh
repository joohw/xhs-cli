#!/usr/bin/env bash
set -euo pipefail
bucket=${R2_RELEASE_BUCKET:?}
immutable='public, max-age=31536000, immutable'
fresh='no-cache, must-revalidate'

# Bucket-scoped R2 Object Read & Write tokens use the S3 API.
# https://developers.cloudflare.com/r2/api/tokens/
account=${CLOUDFLARE_ACCOUNT_ID:?}
[[ "$account" =~ ^[a-f0-9]{32}$ ]] || { echo "Invalid Cloudflare account ID" >&2; exit 1; }
AWS_ACCESS_KEY_ID=$(
  printf 'Authorization: Bearer %s\n' "${CLOUDFLARE_API_TOKEN:?}" |
    curl --fail --silent --show-error --retry 3 --header @- \
      "https://api.cloudflare.com/client/v4/accounts/$account/tokens/verify" |
    jq -er '.result | select(.status == "active") | .id | select(test("^[a-f0-9]{32}$"))'
)
AWS_SECRET_ACCESS_KEY=$(printf '%s' "$CLOUDFLARE_API_TOKEN" | sha256sum | cut -d' ' -f1)
unset CLOUDFLARE_API_TOKEN
if [[ "${GITHUB_ACTIONS:-}" == true ]]; then
  echo "::add-mask::$AWS_ACCESS_KEY_ID"
  echo "::add-mask::$AWS_SECRET_ACCESS_KEY"
fi
export AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY

put() {
  echo "Publishing $1"
  aws s3api put-object --region auto --endpoint-url "https://$account.r2.cloudflarestorage.com" \
    --bucket "$bucket" --key "$1" --body "$2" --cache-control "$3" --content-type "$4" \
    --content-md5 "$(openssl dgst -md5 -binary "$2" | openssl base64 -A)" >/dev/null
}

case "$1" in
  desktop)
    version="$GITHUB_REF_NAME"
    [[ "$version" == "v$(node -p "require('./package.json').version")" ]] || { echo "Invalid desktop tag $version" >&2; exit 1; }
    cd installers
    files=(XhsCLI-win-x64.exe XhsCLI-mac-arm64.dmg XhsCLI-mac-x64.dmg)
    sha256sum -c SHA256SUMS
    for file in "${files[@]}" SHA256SUMS; do
      put "desktop/$version/$file" "$file" "$immutable" application/octet-stream
    done
    for file in "${files[@]}" SHA256SUMS; do
      put "desktop/latest/$file" "$file" "$fresh" application/octet-stream
    done
    printf '%s' "$version" > latest.txt
    put desktop/latest.txt latest.txt "$fresh" text/plain
    ;;
  extension)
    version="${GITHUB_REF_NAME#extension-v}"
    [[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || exit 1
    put "extension/v1/$version.json" extension-bundle.json "$immutable" application/json
    printf '%s' "$version" > latest.txt
    put extension/v1/latest.txt latest.txt "$fresh" text/plain
    ;;
  *) echo "Expected desktop or extension" >&2; exit 1 ;;
esac
