#!/usr/bin/env bash
set -euo pipefail
rm -rf www
mkdir -p www
cp index.html manifest.webmanifest www/
cp -r css js assets www/
