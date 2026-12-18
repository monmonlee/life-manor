// 照顧型莊園的共用邏輯：守則、證據（哪天守住哪條）、身體天氣、燈籠時間、歸來、標本、季節來信。
// 資料存在手機 localStorage 的 manor: 開頭，登入時同步到 Supabase kv（app = "manor"）。
import { seasonOn, ymd, parse, now } from "./season.js";

const RAW = localStorage, P = "manor:";
export const jget = (k, d = null) => { try { const v = JSON.parse(RAW.getItem(k)); return v ?? d } catch (e) { return d } };
const DIRTY = "manor:dirty:care";
const dirty = () => jget(DIRTY, []);

// ---- 存取＋雲端同步 ----
export function getK(k, d = null) { return jget(P + k, d) }
export function setK(k, v) {
  v === null ? RAW.removeItem(P + k) : RAW.setItem(P + k, JSON.stringify(v));
  const d = new Set(dirty()); d.add(k); RAW.setItem(DIRTY, JSON.stringify([...d]));
  clearTimeout(setK.t); setK.t = setTimeout(flush, 800);
}
let sbMod = null;
async function sbc() { if (!sbMod) sbMod = await import("./sb.js"); return sbMod.sb }
export async function session() { try { const sb = await sbc(); return (await sb.auth.getSession()).data.session } catch (e) { return null } }
export async function flush() {
  const d = dirty(); if (!d.length || !(await session())) return;
  const sb = await sbc(), snap = {}, ups = [], dels = [];
  for (const k of d) { const v = RAW.getItem(P + k); snap[k] = v; v === null ? dels.push(k) : ups.push({ app: "manor", key: k, value: v, updated_at: new Date().toISOString() }) }
  try {
    if (ups.length) { const { error } = await sb.from("kv").upsert(ups, { onConflict: "user_id,app,key" }); if (error) throw error }
    if (dels.length) { const { error } = await sb.from("kv").delete().eq("app", "manor").in("key", dels); if (error) throw error }
    RAW.setItem(DIRTY, JSON.stringify(dirty().filter(k => !(k in snap) || RAW.getItem(P + k) !== snap[k])));
  } catch (e) {}
}
// 雲端 → 手機（還沒送出的本機修改不蓋掉）。回傳有沒有變動。
export async function pull() {
  if (!(await session())) return false;
  const sb = await sbc(), { data, error } = await sb.from("kv").select("key,value").eq("app", "manor").range(0, 9999);
  if (error) return false;
  const d = new Set(dirty()); let ch = false;
  for (const r of data) { if (d.has(r.key)) continue; if (RAW.getItem(P + r.key) !== r.value) { RAW.setItem(P + r.key, r.value); ch = true } }
  flush(); return ch;
}
addEventListener("online", flush);
// 12/16：首頁也要看到別台裝置在洗衣房、晨釣、花園…打的勾 → 一次把各 app 的雲端資料抓進來（各 app 還沒送出的修改不蓋掉）
export async function pullApps(apps = ["fishing", "laundry", "garden", "fruit", "kitchen"]) {
  if (!(await session())) return false;
  const sb = await sbc(); let ch = false;
  const res = await Promise.all(apps.map(a => sb.from("kv").select("key,value").eq("app", a).range(0, 9999)));
  res.forEach(({ data, error }, i) => {
    if (error || !data) return;
    const P2 = apps[i] + ":", d = new Set(jget("manor:dirty:" + P2, []));
    for (const r of data) { if (d.has(r.key)) continue; if (RAW.getItem(P2 + r.key) !== r.value) { RAW.setItem(P2 + r.key, r.value); ch = true } }
  });
  if (ch) fruitDays.c = null;
  return ch;
}

// ---- 部門與守則 ----
export const DEPTS = ["Health", "Living", "Money", "Knowledge", "Work", "School", "Creative", "Play"];
export const DEPT_ZH = { Health: "健康部", Living: "生活部", Money: "金錢部", Knowledge: "知識部", Work: "工作部", School: "學校部", Creative: "創作部", Play: "娛樂部" };
export const RULES0 = [
  { id: "wake", name: "晨釣", text: "準時起床，好好開始今天", dept: "Health", how: "fishing", focus: true },
  { id: "move", name: "運動", text: "動起來是為了變強，不是懲罰自己", dept: "Health", how: "fruit", focus: true },
  { id: "eat", name: "吃飯", text: "記下吃了什麼，也要吃飽", dept: "Health", how: "food", focus: true },
  { id: "tidy", name: "房間整潔", text: "房間和自己都乾乾淨淨的", dept: "Living", how: "manual", focus: true },
  { id: "sleep", name: "12 點前睡", text: "半夜 12 點前上床", dept: "Living", how: "manual", focus: false },
  { id: "money", name: "記帳", text: "錢花在讓生活變好的地方", dept: "Money", how: "market", focus: false },
  { id: "mind", name: "留白時間", text: "留一點時間給腦袋", dept: "Knowledge", how: "manual", focus: false }];
// 12/14 改中文：雲端存的還是舊英文預設的守則，顯示時換成中文（自己改過的不動）
const EN0 = { wake: "Morning catch", move: "Moves", eat: "Meals", tidy: "Tidy room", sleep: "Sleep by 12", money: "Budget", mind: "Mind time" };
const zh = r => { const z = EN0[r.id] === r.name && RULES0.find(x => x.id === r.id); return z ? { ...r, name: z.name, text: z.text } : r };
export const HOW = { fishing: "碼頭自動記", fruit: "果園自動記", food: "花園自動記", market: "市集自動記", manual: "自己打勾" };
export const rules = () => JSON.parse(JSON.stringify(getK("rules") || RULES0)).filter(r => r.how !== "lantern").map(zh);
export const saveRules = r => setK("rules", r);
export const focusRules = () => rules().filter(r => r.focus).slice(0, 5);

// ---- 圖示 ----
const IMG = { fishing: "fishing", fruit: "fruit", food: "food", market: "market" };
export const LANTERN_SVG = `<svg viewBox="0 0 40 40" width="100%" height="100%"><rect width="40" height="40" fill="#3a3352"/><circle cx="20" cy="22" r="14" fill="#f3d47a" opacity=".3"/><path d="M14 11h12l3 5H11z" fill="#8a4a4a" stroke="#2b2622" stroke-width="1.3"/><rect x="13" y="16" width="14" height="15" rx="2" fill="#f6dd8a" stroke="#2b2622" stroke-width="1.3"/><path d="M20 19q-3 4 0 8q3-4 0-8z" fill="#e58a3a"/><rect x="16" y="31" width="8" height="3" fill="#8a4a4a" stroke="#2b2622" stroke-width="1.2"/><path d="M20 5v6" stroke="#2b2622" stroke-width="1.3"/></svg>`;
export const ruleIcon = (r, base = "") => r.how === "lantern" ? LANTERN_SVG
  : `<img src="${base}icons/apps/${IMG[r.how] || "home"}.png" alt="">`;

// ---- 外部資料（吃飯、記帳）交給呼叫端放進來 ----
export const ctx = { foodDays: new Set(), spendDays: new Set() };
export async function loadCloud(from) {
  const s = await session();
  const cache = jget("market:spend-cache");
  if (Array.isArray(cache)) cache.forEach(r => ctx.spendDays.add(r.d));
  const fd = jget("manor:food-days-cache", []); fd.forEach(d => ctx.foodDays.add(d));
  if (!s) return;
  try {
    const sb = await sbc();
    const fm = await sb.from("food_meal").select("d").gte("d", from).range(0, 9999);
    if (!fm.error) { fm.data.forEach(r => ctx.foodDays.add(r.d)); RAW.setItem("manor:food-days-cache", JSON.stringify([...ctx.foodDays])) }
    const sp = await sb.from("spend").select("id,item,amt,d,ts").range(0, 9999);
    if (!sp.error) { sp.data.forEach(r => ctx.spendDays.add(r.d)); RAW.setItem("market:spend-cache", JSON.stringify(sp.data)) }
  } catch (e) {}
}

// ---- 證據：某一天某條守則有沒有守住 ----
const pad = n => String(n).padStart(2, "0");
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x };
export const days = (from, to) => { const a = []; for (let d = parse(from); ymd(d) <= to; d = addDays(d, 1)) a.push(ymd(d)); return a };
function fruitDays() {
  if (fruitDays.c) return fruitDays.c;
  const s = new Set();
  for (let i = 0; i < RAW.length; i++) {
    const k = RAW.key(i); if (!k || !k.startsWith("fruit:week:")) continue;
    const ws = parse(k.slice(11)), w = jget(k); if (!w || !ws) continue;
    const add = md => { if (!md) return; const [m, dd] = md.split("/").map(Number); let y = ws.getFullYear(); if (m < ws.getMonth() + 1) y++; s.add(`${y}-${pad(m)}-${pad(dd)}`) };
    Object.values(w.lifts || {}).forEach(x => x && x.done && add(x.date));
    (w.climbs || []).forEach(x => x && x.done && add(x.date));
    (w.extras || []).forEach(x => x && add(x.date));
  }
  return fruitDays.c = s;
}
export const lanternMin = d => (getK("lantern:log", []) || []).filter(x => x.d === d).reduce((a, x) => a + x.min, 0);
// 12/17 度假模式：manor:trip = { name, start, end }，這幾天廚房、儀式、運動目標先暫停
export const tripInfo = () => getK("trip");
export const tripOn = d => { const t = tripInfo(); return !!(t && t.start && t.end && d >= t.start && d <= t.end) };
// 12/18 今天是什麼日子：manor:days = { "YYYY-MM-DD": { t: hike|class|home|rest, name, src: me|auto } }
export const DAYT = { hike: ["🥾", "出遊日"], class: ["🎓", "上課日"], home: ["🏠", "在家日"], rest: ["😴", "休息日"] };
export const dayOf = d => { const v = (getK("days", {}) || {})[d]; return v && DAYT[v.t] ? v : null };
export function setDay(d, t, name) { const all = { ...(getK("days", {}) || {}) }; if (t) all[d] = { t, name: name || "", src: "me" }; else delete all[d];
  const lim = Object.keys(all).sort().slice(-60), o = {}; lim.forEach(k => o[k] = all[k]); setK("days", o) }
export function kept(r, d) {
  // 出遊日：出去走就是運動；休息日：運動不算沒做到
  if (r.how === "fruit" && dayOf(d)) { const t = dayOf(d).t, k = keptRaw(r, d); if (t === "hike") return true; if (t === "rest") return k === true ? true : "rest" }
  if (tripOn(d) && (r.how === "fruit" || r.how === "fishing")) { const k = keptRaw(r, d); return k === true ? true : "rest" }
  return keptRaw(r, d);
}
function keptRaw(r, d) {
  switch (r.how) {
    case "fishing": { const f = jget("fishing:day:" + d); return !!(f && (f.status === "caught" || f.status === "splash" || (f.late && f.late.doneAt))) }
    case "fruit": if (fruitDays().has(d)) return true; return restOn(d) ? "rest" : false;
    case "food": return ctx.foodDays.has(d);
    case "market": return ctx.spendDays.has(d);
    case "lantern": return lanternMin(d) >= 20;
    default: return !!(getK("check:" + d, {}) || {})[r.id];
  }
}
// 一天的「真的有做」（休息不算在歸來判斷裡）
export const activeOn = d => rules().some(r => kept(r, d) === true);
// 歸來：連續安靜 2 天以上之後，第一個有做事的日子
export function returns(from, to) {
  const out = []; let quiet = 0, quietFrom = null;
  for (const d of days(ymd(addDays(parse(from), -10)), to)) {
    if (activeOn(d)) { if (quiet >= 2 && d >= from) out.push({ d, away: quiet, from: quietFrom }); quiet = 0; quietFrom = null }
    else { if (!quiet) quietFrom = d; quiet++ }
  }
  return out;
}

// ---- 週期（一季＝一次月經到下一次）----
export function cycles() {
  const ps = ((jget("fruit:cycle") || {}).periods || []).filter(x => x.start).map(x => x.start).sort();
  const out = ps.map((s, i) => ({ start: s, end: ps[i + 1] ? ymd(addDays(parse(ps[i + 1]), -1)) : null }));
  return out;
}
export function currentCycle(today = ymd(now())) {
  const c = cycles().filter(c => c.start <= today).pop();
  return c ? { start: c.start, end: today } : { start: ymd(addDays(now(), -27)), end: today };
}

// ---- 身體天氣 ----
export const WEATHER = {
  clear: { name: "晴朗", soft: false, tint: "transparent" },
  cloudy: { name: "多雲", soft: false, tint: "rgba(120,120,130,.18)" },
  rain: { name: "沉重", soft: true, tint: "rgba(70,90,130,.28)" },
  fog: { name: "霧霧的", soft: true, tint: "rgba(235,235,240,.38)" },
  storm: { name: "暴風雨", soft: true, tint: "rgba(30,30,50,.38)" },
  sleepy: { name: "想睡", soft: true, tint: "rgba(120,100,170,.25)" } };
export const TAGS = ["cramps", "slept well", "low energy", "sore", "calm", "anxious", "bloated", "happy", "headache"];
export const TAG_ZH = { cramps: "經痛", "slept well": "睡得好", "low energy": "沒力氣", sore: "痠痛", calm: "平靜", anxious: "焦慮", bloated: "脹氣", happy: "開心", headache: "頭痛" };
export const WX_SVG = {
  clear: '<circle cx="17" cy="14" r="7" fill="#f3d47a" stroke="#2b2622" stroke-width="1.3"/>',
  cloudy: '<circle cx="11" cy="9" r="5" fill="#f3d47a" stroke="#2b2622" stroke-width="1.2"/><path d="M8 22a6 6 0 0 1 4-10a7 7 0 0 1 13 2a5 5 0 0 1 1 8z" fill="#fffaf0" stroke="#2b2622" stroke-width="1.3"/>',
  rain: '<path d="M7 17a6 6 0 0 1 4-10a7 7 0 0 1 13 2a5 5 0 0 1 1 8z" fill="#cfd6e6" stroke="#2b2622" stroke-width="1.3"/><path d="M11 21l-2 5M17 21l-2 5M23 21l-2 5" stroke="#5f83c4" stroke-width="1.5"/>',
  fog: '<path d="M5 10h24M8 15h22M5 20h20M9 25h18" stroke="#8f97a8" stroke-width="2" stroke-linecap="round"/>',
  storm: '<path d="M7 15a6 6 0 0 1 4-10a7 7 0 0 1 13 2a5 5 0 0 1 1 8z" fill="#8f97a8" stroke="#2b2622" stroke-width="1.3"/><path d="M17 16l-4 6h4l-2 5" stroke="#e3b04a" stroke-width="1.8" fill="none"/>',
  sleepy: '<path d="M20 5a10 10 0 1 0 7 15a8 8 0 1 1-7-15z" fill="#f6efd0" stroke="#2b2622" stroke-width="1.3"/>' };
export const weatherOn = d => getK("weather:" + d);
// 休息：照當天身體天氣（溫柔的天氣，或自己選了「resting today」），不是照日曆硬算
export const restOn = d => { const w = weatherOn(d); return !!(w && (w.rest || (WEATHER[w.sky] && WEATHER[w.sky].soft))) };
// 每週一句反思（以週一當 key）
export const mondayOf = d => { const x = parse(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return ymd(x) };
export const weekNote = d => getK("week:" + mondayOf(d));

// ---- 標本 ----
const flower = (c, l = "#6f9a4f") => `<svg viewBox="0 0 44 52"><path d="M22 50V22" stroke="${l}" stroke-width="2"/><path d="M22 36q-9-2-10-9q8 1 10 9zM22 30q8-3 10-9q-8 1-10 9z" fill="${l}" stroke="#2b2622" stroke-width=".8"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="22" cy="13" rx="4" ry="7" fill="${c}" stroke="#2b2622" stroke-width=".8" transform="rotate(${a} 22 18)"/>`).join("")}<circle cx="22" cy="18" r="3" fill="#f3d47a" stroke="#2b2622" stroke-width=".8"/></svg>`;
const fish = c => `<svg viewBox="0 0 44 52"><path d="M6 26c6-9 20-10 28-3l6-5v16l-6-5c-8 7-22 6-28-3z" fill="${c}" stroke="#2b2622" stroke-width="1"/><circle cx="13" cy="25" r="1.5" fill="#2b2622"/></svg>`;
const leaf = c => `<svg viewBox="0 0 44 52"><path d="M22 48V12" stroke="#6b4630" stroke-width="1.5"/><path d="M22 12q16 10 0 34q-16-24 0-34z" fill="${c}" stroke="#2b2622" stroke-width="1"/></svg>`;
const lily = `<svg viewBox="0 0 44 52"><path d="M22 50V24" stroke="#6f9a4f" stroke-width="2"/><path d="M22 24q-12-4-12-16q8 4 12 16zM22 24q12-4 12-16q-8 4-12 16zM22 24q-3-12 0-20q3 8 0 20z" fill="#fbfaf4" stroke="#2b2622" stroke-width=".9"/><circle cx="22" cy="22" r="2" fill="#e3b04a"/></svg>`;
const SEASON_C = { 冬: "#b7c4e0", 春: "#f2a5c4", 夏: "#f3d47a", 秋: "#d9773a" };
export function specimen(r, d, how) {
  if (how === "return") return lily;
  if (how === "rest") return flower("#b7b3d6");
  const s = (seasonOn(parse(d)) || {}).season || "秋";
  return { fishing: () => fish(s === "冬" ? "#9fb6cf" : "#e3b04a"), fruit: () => flower(SEASON_C[s]), food: () => leaf(s === "秋" ? "#c4673a" : "#86a85e"),
    market: () => leaf("#d39a4e"), lantern: () => flower("#f6dd8a", "#8a7a4a") }[r.how]?.() || flower("#f2a5c4");
}

// ---- 季節來信（模板，不用 AI，資料不出手機與你的資料庫）----
export function letter(c) {
  const ds = days(c.start, c.end), rs = rules();
  const cnt = rs.map(r => ({ r, n: ds.filter(d => kept(r, d) === true).length })).filter(x => x.n).sort((a, b) => b.n - a.n);
  const total = cnt.reduce((a, x) => a + x.n, 0), back = returns(c.start, c.end);
  const wx = {}; ds.forEach(d => { const w = weatherOn(d); if (w && w.sky) wx[w.sky] = (wx[w.sky] || 0) + 1 });
  const topWx = Object.entries(wx).sort((a, b) => b[1] - a[1])[0];
  // 規律：守住某條的隔天，整體守住的數量比較多嗎？
  let pat = null;
  for (const r of rs) {
    const yes = [], no = [];
    ds.slice(0, -1).forEach((d, i) => { const n = rs.filter(x => kept(x, ds[i + 1]) === true).length; (kept(r, d) === true ? yes : no).push(n) });
    if (yes.length >= 3 && no.length >= 3) { const g = yes.reduce((a, b) => a + b, 0) / yes.length - no.reduce((a, b) => a + b, 0) / no.length; if (g > .5 && (!pat || g > pat.g)) pat = { r, g } }
  }
  const p = [];
  p.push(cnt.length ? `這一季你守住守則 ${total} 次，其中${cnt.slice(0, 2).map(x => `「${x.r.name}」${x.n} 次`).join("、")}。` : "這一季比較安靜，莊園都幫你好好留著。");
  if (back.length) p.push(back.length === 1 ? "你離開過一次，然後又回來了。" : `你離開過 ${back.length} 次，每一次都有回來。`);
  if (topWx) p.push(`你的身體天氣最常是「${WEATHER[topWx[0]].name}」。${WEATHER[topWx[0]].soft ? "那些日子你有對自己溫柔一點。" : ""}`);
  const notes = [...new Set(ds.map(mondayOf))].map(m => getK("week:" + m)).filter(n => n && n.text).map(n => n.text);
  if (notes.length) p.push(`這一季你自己寫下的話：${notes.map(t => `「${t}」`).join(" ")}`);
  if (pat) p.push(`守住「${pat.r.name}」的隔天，你好像特別穩。這條也許值得好好留著。`);
  return p;
}
