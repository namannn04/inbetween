#!/usr/bin/env bash
# Builds the site and publishes dist/ to the gh-pages branch.
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
url=$(git remote get-url origin); rev=$(git rev-parse --short HEAD); tmp=$(mktemp -d)
cp -r dist/. "$tmp"; touch "$tmp/.nojekyll"; cd "$tmp"
git init -qb gh-pages; git add -A; git commit -qm "Deploy $rev"; git push -qf "$url" gh-pages
rm -rf "$tmp"
