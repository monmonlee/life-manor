// 鏡像：晨釣、水果籃照樣存在手機，每次存檔在背景複製一份到 Supabase 的 kv 表。
// 第一次連上：雲端是空的 → 把手機上的全部推上去；雲端有資料 → 以雲端為準抓回來（換手機、重裝時）。
import { sb } from "./sb.js";
const P = window.__lsP, app = P.slice(0, -1), raw = localStorage;
const DK = "manor:dirty:" + P, LK = "manor:linked:" + P;
const getD = () => { try { return JSON.parse(raw.getItem(DK) || "[]") } catch (e) { return [] } };
const localKeys = () => { const a = []; for (let i = 0; i < raw.length; i++) { const k = raw.key(i); if (k && k.startsWith(P)) a.push(k.slice(P.length)) } return a };
const handle = document.getElementById("manor-handle");
let dot = null;
const mark = (ok, why) => {
  if (!handle) return;
  if (!dot) { dot = document.createElement("i"); dot.style.cssText = "position:absolute;left:11px;bottom:-14px;width:8px;height:8px;border-radius:50%"; handle.appendChild(dot) }
  dot.style.background = ok ? "#7fd18b" : "#9a9a9a"; handle.title = why;
};

let busy = false, again = false, timer = null;
async function flush() {
  if (busy) { again = true; return }
  const d = getD(); if (!d.length) return;
  busy = true;
  try {
    const snap = {}, ups = [], dels = [];
    for (const k of d) { const v = raw.getItem(P + k); snap[k] = v; v === null ? dels.push(k) : ups.push({ app, key: k, value: v, updated_at: new Date().toISOString() }) }
    for (let i = 0; i < ups.length; i += 200) { const { error } = await sb.from("kv").upsert(ups.slice(i, i + 200), { onConflict: "user_id,app,key" }); if (error) throw error }
    if (dels.length) { const { error } = await sb.from("kv").delete().eq("app", app).in("key", dels); if (error) throw error }
    // 同步期間又被改過的 key 留著下次再送
    raw.setItem(DK, JSON.stringify(getD().filter(k => !(k in snap) || raw.getItem(P + k) !== snap[k])));
    mark(true, "已同步到雲端");
  } catch (e) { mark(false, "同步失敗，稍後再試") }
  busy = false;
  if (again) { again = false; flush() }
}

async function link() {
  const { data, error } = await sb.from("kv").select("key,value").eq("app", app).range(0, 9999);
  if (error) throw error;
  if (data.length) {
    const cloud = new Set(data.map(r => r.key));
    for (const r of data) raw.setItem(P + r.key, r.value);
    raw.setItem(DK, JSON.stringify(localKeys().filter(k => !cloud.has(k))));
    raw.setItem(LK, "1");
    location.reload(); return false;
  }
  raw.setItem(DK, JSON.stringify(localKeys()));
  raw.setItem(LK, "1");
  return true;
}

// 雲端被改過（例如 Claude 在電腦上補了月經日期）→ 抓回手機；還沒送出的本機修改不蓋掉
async function pull() {
  const { data, error } = await sb.from("kv").select("key,value").eq("app", app).range(0, 9999);
  if (error) return false;
  const d = new Set(getD()), g = "manor:pulled:" + P; let changed = 0;
  for (const r of data) { if (d.has(r.key)) continue; if (raw.getItem(P + r.key) !== r.value) { raw.setItem(P + r.key, r.value); changed++ } }
  if (!changed) { sessionStorage.removeItem(g); return false }
  if (sessionStorage.getItem(g) === "1") return false;
  sessionStorage.setItem(g, "1"); location.reload(); return true;
}

// 12/17 記每次打開這個 app（幾點、哪個分頁）；5 分鐘內重複的不記，給以後分析「什麼時候會想到莊園」
function visit() {
  try {
    const d = new Date(Date.now() - 6 * 3600000), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const k = "visits:" + day, a = JSON.parse(raw.getItem(P + k) || "[]"), v = location.hash.slice(1) || "home", last = a[a.length - 1];
    if (last && last[1] === v && Date.now() - last[0] < 300000) return;
    a.push([Date.now(), v]); raw.setItem(P + k, JSON.stringify(a));
    const dd = getD(); if (!dd.includes(k)) { dd.push(k); raw.setItem(DK, JSON.stringify(dd)) }
    if (window.__lsKick) window.__lsKick();
  } catch (e) {}
}
visit(); addEventListener("hashchange", visit); document.addEventListener("visibilitychange", () => { if (!document.hidden) visit() });
(async () => {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { mark(false, "還沒登入，資料只在手機上（到市集登入）"); return }
  try { if (!raw.getItem(LK) && !(await link())) return } catch (e) { mark(false, "連不上雲端"); return }
  if (await pull()) return;
  window.__lsKick = () => { clearTimeout(timer); timer = setTimeout(flush, 1500) };
  let lastPull = Date.now();
  document.addEventListener("visibilitychange", async () => {
    if (document.hidden) { flush(); return }
    // 12/16：切回來時再跟雲端比一次（另一台裝置改過就重新整理；本機還沒送出的修改不蓋掉）
    if (Date.now() - lastPull < 10000) return; lastPull = Date.now();
    const { data, error } = await sb.from("kv").select("key,value").eq("app", app).range(0, 9999);
    if (error) return;
    const d = new Set(getD()); let changed = 0;
    for (const r of data) { if (d.has(r.key)) continue; if (raw.getItem(P + r.key) !== r.value) { raw.setItem(P + r.key, r.value); changed++ } }
    if (changed && !getD().length) location.reload();
  });
  flush(); if (!getD().length) mark(true, "已同步到雲端");
})();
