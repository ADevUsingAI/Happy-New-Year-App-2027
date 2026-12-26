#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
cat \
  .source-parts/00.b64 \
  .source-parts/01.b64 \
  .source-parts/02.b64 \
  .source-parts/03a.b64 \
  .source-parts/03b.b64 \
  .source-parts/04.b64 \
  .source-parts/05a.b64 \
  > /tmp/mokofuku-source.b64
test "$(wc -c < /tmp/mokofuku-source.b64)" -eq 77460
base64 --decode /tmp/mokofuku-source.b64 > mokofuku-redesign.zip
unzip -tq mokofuku-redesign.zip
echo "Created mokofuku-redesign.zip successfully."
