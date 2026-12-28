#!/usr/bin/env bash
# Exports the web app and replaces the gh-pages branch with it.
# Plain git on purpose: the gh-pages npm tool skips "node_modules" folders, where Expo puts icon fonts.
set -euo pipefail
cd "$(dirname "$0")/.."
remote=$(git remote get-url origin)
name=$(git config user.name)
email=$(git config user.email)
npx expo export -p web --clear
cp dist/index.html dist/404.html
touch dist/.nojekyll
cd dist
git init -q -b gh-pages
git add -A -f
git -c user.name="$name" -c user.email="$email" commit -qm "Deploy web"
git push -q -f "$remote" gh-pages
rm -rf .git
