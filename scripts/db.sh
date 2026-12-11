#!/bin/bash
# 從 Mac 讀莊園資料：scripts/db.sh 'spend?select=*'   （鑰匙在 ~/.config/life-manor/secret，不進 repo）
K=$(tr -d '[:space:]' < ~/.config/life-manor/secret)
curl -s "https://bubmyygxkuifiuwasgdb.supabase.co/rest/v1/$1" -H "apikey: $K" -H "Authorization: Bearer $K"
