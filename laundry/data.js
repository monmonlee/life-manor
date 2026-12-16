// 洗衣房的資料規則（洗衣房、莊園首頁「現在」條、今天頁共用）
import { ymd, now, parse, markSlept, unSleep, sleptNow } from "../lib/season.js";
export { markSlept, unSleep };

// 套餐：到期才冒出來的照顧，插進儀式裡（週日大掃除和「到期才出現」自己一張卡）
export const COMBOS = [
  ["home", "🛁", "回家時", "插在回家儀式裡"],
  ["pets", "🦎", "小傢伙", "插在睡前儀式「看看小傢伙」後面"],
  ["bed", "🪥", "睡前", "插在睡前儀式「按摩」後面"],
  ["sunday", "🧹", "週日大掃除", "週日吃完午餐"],
  ["none", "⏰", "到期才出現", "不放套餐，久久一次"]];
export const comboOf = id => COMBOS.find(c => c[0] === id) || COMBOS[4];

export const ITEMS0 = [
  ["i0", "bed", "🪥", "刷牙＋牙線", 1], ["i1", "bed", "🧴", "擦保養品", 1],
  ["i2", "home", "🛁", "洗澡", 1], ["i3", "home", "🚿", "洗頭", 2], ["i4", "home", "🖌", "清化妝棉、化妝刷", 7],
  ["feedFu", "pets", "🦗", "餵小福＋換水", 4], ["feedBo", "pets", "🪱", "餵小波", 7],
  ["i10", "sunday", "🧻", "換小福底層紙巾", 7], ["i12", "sunday", "🧽", "刷小波的家", 30],
  ["i6", "sunday", "👕", "髒衣服拿去洗", 7], ["i7", "sunday", "🧹", "吸地", 7], ["i13", "sunday", "🪳", "清蟑螂飼料和便便", 7],
  ["i5", "none", "✂️", "剪頭髮", 60], ["i14", "none", "🎒", "洗後背包", 180, "2026-12-13"]
].map(([id, combo, icon, name, every, last]) => ({ id, combo, icon, name, every, last: last || null }));

// 儀式：一站一站走的路線。@xxx＝這裡插入那張套餐今天到期的項目
export const RITS = [
  { id: "wake", ic: "🌅", name: "起床", when: "晨釣上鉤後", goal: "開始今天" },
  { id: "out", ic: "🚪", name: "出門", when: "要出門的時候", goal: "出門！" },
  { id: "home", ic: "🏠", name: "回家", when: "一進家門", goal: "好好休息" },
  { id: "bed", ic: "🪥", name: "睡前準備", when: "掛電話後", goal: "說晚安" },
  { id: "night", ic: "🌙", name: "晚安", when: "睡前準備走完", goal: "看書睡覺" }];
export const ritOf = id => RITS.find(r => r.id === id);
// 每站：[key, 圖示, 名稱, 分鐘, 選填]；分鐘只有出門用得到
export const STEPS0 = {
  wake: [["water", "💧", "喝一口水"], ["quilt", "🛏", "折棉被"], ["stretch", "🧘", "拉筋"], ["look", "📋", "看一眼今天"]],
  out: [["hair", "🚿", "洗頭", 25, 1], ["meal", "🍽", "用餐", 20, 1], ["supp", "💊", "吃魚油・鋅", 1], ["brush", "🪥", "刷牙（今天第一次）", 3], ["makeup", "💄", "化妝", 20], ["clothes", "👕", "換衣服", 10], ["pills", "💊", "裝藥盒（魚油・鋅）", 1], ["bag", "🎒", "整理書包", 5]],
  home: [["undress", "👚", "脫衣服"], ["@home"]],
  // 12/15 拆成兩段：講電話（22:00–23:30）前做完大部分，掛電話後只剩兩站
  bed: [["tidy", "🧺", "5 分鐘歸位"], ["pets", "🦎", "看看小傢伙"], ["@pets"], ["massage", "💆", "按摩"], ["@bed"], ["tmr", "👕", "明天衣服＋背包"]],
  night: [["feel", "📝", "今天整體怎樣"], ["vit", "💊", "吃維他命"], ["phone", "🔌", "手機放充電處"]]
};
export const PET_SUB = "小福噴水・看小波有沒有便便";

export const TODAY = () => ymd(now());
export const since = d => d ? Math.round((parse(TODAY()) - parse(d)) / 864e5) : null;
export const doneToday = it => it.last === TODAY();
const sunday = () => now().getDay() === 0;
// 今天該不該做
export function due(it) {
  if (doneToday(it)) return false;
  const s = since(it.last);
  if (it.combo === "sunday") return s === null ? sunday() : s >= it.every && (sunday() || s >= it.every + 2);
  if (s === null) return it.combo !== "none";
  return s >= it.every;
}
export const nextOn = it => { if (!it.last) return null; const d = parse(it.last); d.setDate(d.getDate() + it.every); return d };

// 讀清單；舊版自動搬家（v3：洗澡套餐→回家、小傢伙→睡前、噴水和看便便變成每天一站、換水跟著餵小福）
export function loadItems(get) {
  const a = get("items");
  if (!Array.isArray(a)) return ITEMS0.map(x => ({ ...x }));
  let changed = false;
  for (const it of a) if (!it.combo) { const d = ITEMS0.find(x => x.id === it.id); it.combo = d ? d.combo : "none"; changed = true }
  if (!get("v3")) {
    for (const it of a) {
      if (it.combo === "bath") it.combo = "home";
      if (it.id === "feedFu") it.name = "餵小福＋換水";
      if (it.id === "i10" || it.id === "i12") it.combo = "sunday";
    }
    for (let i = a.length - 1; i >= 0; i--) if (["i8", "i9", "i11"].includes(a[i].id)) a.splice(i, 1);
    for (const d of ITEMS0) if (!a.some(x => x.id === d.id)) a.push({ ...d });
    changed = true; a.v3 = true;
  }
  a.changed = changed;
  return a;
}
// 每張套餐今天要做的（含今天已做完的）
export function comboToday(items, c) {
  const its = items.filter(it => it.combo === c && (due(it) || doneToday(it)));
  return { its, done: its.filter(doneToday).length };
}

// ---- 儀式：今天要走的站 ----
export const stepsOf = (get, id) => { const s = get("rit:steps:" + id); return Array.isArray(s) && s.length ? s : STEPS0[id] };
// 展開成站：固定站＋到期的套餐項目（item 站做完會幫那個項目打勾）
export function stationsOf(get, items, id, opts = {}) {
  const out = [];
  for (const s of stepsOf(get, id)) {
    if (s[0][0] === "@") { for (const it of items.filter(x => x.combo === s[0].slice(1) && (due(x) || doneToday(x)))) out.push({ k: "it:" + it.id, ic: it.icon, t: it.name, item: it.id }); continue }
    if (id === "out" && s[4] && !(opts[s[0]] ?? true)) continue;
    // 在家吃第一餐 → 吃魚油・鋅、刷牙；在外面吃 → 改成裝藥盒帶出門
    if (id === "out" && (s[0] === "brush" || s[0] === "supp") && opts.meal === false) continue;
    if (id === "out" && s[0] === "pills" && opts.meal !== false) continue;
    const st = { k: s[0], ic: s[1], t: s[2] };
    if (s[3]) st.min = s[3];
    if (id === "out" && s[0] === "hair") st.item = "i3";
    if (id === "bed" && s[0] === "pets") st.sub = PET_SUB;
    out.push(st);
  }
  return out;
}
export const ritDay = (get, d = TODAY()) => get("rit:" + d) || {};
// 今天四套儀式的狀態（首頁、今天頁用）
export function ritsToday(get) {
  const day = ritDay(get), items = loadItems(get), h = new Date().getHours();
  const outPlan = get("out:" + TODAY());
  return RITS.map(r => {
    const st = stationsOf(get, items, r.id, outPlan || {}), d = day[r.id] || {}, done = !!d.at;
    const k = (d.done || []).length;
    let sub = st.map(s => s.t).join("・");
    if (r.id === "out") sub = done ? `${hhmm(d.at)} 出門了` : outPlan ? `${outPlan.leave} 出門・最晚 ${outPlan.begin} 開始` : "要出門時點這裡";
    if (r.id === "home" && !done && !(day.out || {}).at) sub = "回到家點這裡";
    if (r.id === "bed") { const extra = st.filter(s => s.item && s.k.startsWith("it:") && items.find(i => i.id === s.item && i.combo === "pets" && !doneToday(i))); if (extra.length && !done) sub = "今天多一站：" + extra.map(s => s.t).join("、") }
    return { ...r, st, done, k, n: st.length, sub, at: d.at || null, planned: !!outPlan, hour: h };
  });
}
// 現在最該做哪一套（沒有就 null）
export function ritNow(get) {
  const L = ritsToday(get), by = id => L.find(r => r.id === id), h = new Date().getHours(), night = h >= 20 || h < 6;
  if (sleptNow()) return null; // 已經睡了＝新的一天剛開始，凌晨不要叫她做新一天的睡前準備
  if (night) { if (!by("bed").done) return by("bed"); return by("night").done ? null : by("night") }
  if (!by("wake").done && h < 14) return by("wake");
  if (by("out").planned && !by("out").done) return by("out");
  if (by("out").done && !by("home").done) return by("home");
  return null;
}
export const hhmm = ms => { const d = new Date(ms); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") };
// 出門：準時紀錄 → 緩衝（基本 10 分，最近常晚到就自動加）
export function bufferOf(get) {
  const L = [];
  for (let i = 1; i <= 40 && L.length < 5; i++) { const d = parse(TODAY()); d.setDate(d.getDate() - i); const v = get("late:" + ymd(d)); if (typeof v === "number") L.push(v) }
  const avg = L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0;
  return { min: Math.min(30, 10 + Math.ceil(avg / 5) * 5), avg: Math.round(avg), n: L.length };
}
