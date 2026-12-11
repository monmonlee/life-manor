#!/bin/bash
# 等剪貼簿出現 sb_secret_ 開頭的鑰匙（最多 5 分鐘），存進 ~/.config/life-manor/secret，然後清空剪貼簿。不會印出鑰匙。
F=~/.config/life-manor/secret; mkdir -p "$(dirname "$F")"
for i in $(seq 1 300); do
  c=$(pbpaste | tr -d '[:space:]')
  if [[ "$c" == sb_secret_* ]]; then umask 077; printf '%s' "$c" > "$F"; chmod 600 "$F"; pbcopy < /dev/null; echo "存好了（長度 ${#c}）"; exit 0; fi
  sleep 1
done
echo "5 分鐘內沒看到 sb_secret_ 開頭的鑰匙"; exit 1
