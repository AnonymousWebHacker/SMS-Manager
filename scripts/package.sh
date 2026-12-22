#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export TZ=UTC
version=$(git show HEAD:module.json | php -r 'echo json_decode(stream_get_contents(STDIN), true, flags: JSON_THROW_ON_ERROR)["version"];')
file="SmsManager-$version.zip"
git archive --format=zip --output="$file" HEAD -- app config database dist docs resources routes LICENSE README.md composer.json module.json module-catalog.json package.json vite.config.js
unzip -tq "$file"
git rev-parse HEAD
sha256sum "$file"
