#!/bin/bash
# 把晨釣、水果籃「已發佈的版本」(git HEAD) 搬進大門，並：
#  1. 每個 app 的 localStorage 加前綴（fishing: / fruit:），避免 settings、driveUrl 互相覆蓋
#  2. 左邊加一個「回莊園」的小把手
#  3. 主畫面 manifest 改用大門的
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
sync_app () {
  local src="$1" dest="$2" prefix="$3"
  rm -rf "$ROOT/$dest"; mkdir -p "$ROOT/$dest"
  git -C "$src" archive HEAD | tar -x -C "$ROOT/$dest"
  rm -rf "$ROOT/$dest/scripts" "$ROOT/$dest/README.md" "$ROOT/$dest/.gitignore"
  python3 -I "$ROOT/scripts/inject.py" "$ROOT/$dest/index.html" "$prefix"
  echo "✓ $dest ← $src ($(git -C "$src" log -1 --format=%s | cut -c1-50))"
}
sync_app "$HOME/Projects/morning-fishing" fishing fishing:
sync_app "$HOME/Projects/fruit-basket"   fruit   fruit:
