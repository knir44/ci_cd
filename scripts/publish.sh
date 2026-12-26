#!/usr/bin/env bash
# Publishes a built folder to the gh-pages branch.
# Usage: publish.sh <built-dir> <root|dev> <remote-url>
# "root" replaces the production site and keeps dev/. "dev" replaces only dev/.
set -euo pipefail

source_dir=$(cd "$1" && pwd)
target=$2
remote=$3

publish() {
  local work
  work=$(mktemp -d)
  if git ls-remote --exit-code --heads "$remote" gh-pages >/dev/null; then
    git clone --quiet --depth 1 --branch gh-pages "$remote" "$work"
  else
    git init --quiet "$work"
    git -C "$work" checkout --quiet -b gh-pages
    git -C "$work" remote add origin "$remote"
  fi

  if [ "$target" = dev ]; then
    rm -rf "$work/dev"
    mkdir "$work/dev"
    cp -r "$source_dir/." "$work/dev/"
  else
    find "$work" -mindepth 1 -maxdepth 1 ! -name .git ! -name dev -exec rm -rf {} +
    cp -r "$source_dir/." "$work/"
  fi
  touch "$work/.nojekyll"

  git -C "$work" add --all
  if git -C "$work" diff --cached --quiet; then
    echo "nothing changed"
    return 0
  fi
  git -C "$work" -c user.name=github-actions -c user.email=github-actions@users.noreply.github.com \
    commit --quiet -m "deploy $target ${GITHUB_SHA:-local}"
  git -C "$work" push --quiet origin gh-pages
}

# main and develop may deploy at the same time, so retry on top of the newer gh-pages.
for attempt in 1 2 3; do
  # A subshell outside "if" keeps "set -e" active inside publish.
  set +e
  (set -e; publish)
  status=$?
  set -e
  [ "$status" -eq 0 ] && exit 0
  echo "publish attempt $attempt failed"
  sleep 5
done
exit 1
