// 莊園共用的 Supabase 連線（publishable key 本來就是公開的，資料靠 RLS 鎖住）
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
export const sb = createClient(
  "https://bubmyygxkuifiuwasgdb.supabase.co",
  "sb_publishable_2dsSpfxLG_dINiA9sK7s7A_CwyUlPzM",
  { auth: { storageKey: "manor-auth", persistSession: true, autoRefreshToken: true } }
);
