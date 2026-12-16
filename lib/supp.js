// 保健品三個時段（12/16）：花園打勾、莊園「今天」提醒共用
// 每組什麼時候「亮」：第一餐＝結束斷食或吃飯簿第一筆；晚餐＝吃飯簿記了「晚餐」；睡前＝洗衣房開始睡前準備
export const SLOTS = [
  { id: "meal1", name: "第一餐", items: [["fishoil", "魚油", 1], ["zinc", "鋅", 1], ["bvit", "B 群", 1, 1]], away: "在外面吃？吃藥盒裡那份" },
  { id: "dinner", name: "晚餐", items: [["calcium", "鈣", 2], ["magnesium", "鎂", 2]] },
  { id: "bed", name: "睡前", items: [["calcium", "鈣", 2], ["magnesium", "鎂", 2], ["probiotic", "益生菌", 1]] }
];
const pad = n => String(n).padStart(2, "0");
const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const hm = t => { const d = new Date(t); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
const logical = t => ymd(new Date(t - 6 * 36e5));

// meals: [{date, at(ms), note}]；fasts: [{start, end}]；ls: 讀 localStorage 的函式（完整 key）
export function slotOpen(date, { fasts = [], meals = [], ls = k => null } = {}) {
  const o = {};
  const fe = fasts.filter(f => f.end && logical(f.end) === date).sort((a, b) => a.end - b.end)[0];
  const ms = meals.filter(m => m.date === date && m.at).sort((a, b) => a.at - b.at);
  if (fe) o.meal1 = hm(fe.end) + " 結束斷食";
  else if (ms[0]) o.meal1 = "吃飯簿 " + hm(ms[0].at) + " 第一餐";
  const dn = ms.find(m => /^晚餐/.test(m.note || ""));
  if (dn && dn.at <= Date.now()) o.dinner = "吃飯簿 " + hm(dn.at) + " 晚餐";
  let run = null, day = null;
  try { run = JSON.parse(ls("laundry:rit:run") || "null"); day = JSON.parse(ls("laundry:rit:" + date) || "null"); } catch {}
  const bedAt = (run && run.date === date && (run.id === "bed" || run.id === "night") && run.start) || (day && ((day.bed && day.bed.at) || (day.night && day.night.at)));
  if (bedAt) o.bed = hm(bedAt) + " 開始睡前準備";
  else if (day && (day.bed || day.night)) o.bed = "開始睡前準備了";
  return o;
}
// slots: {meal1:{at, got:{fishoil:1,…}}}
export const slotDone = (s, got) => !!got && s.items.filter(i => !i[3]).every(i => got[i[0]]);
// 下一組「亮了但還沒吃」的（給今天頁提醒用）
export function slotNudge(open, slots = {}) {
  const miss = SLOTS.filter(s => open[s.id] && !slotDone(s, (slots[s.id] || {}).got));
  return miss.length ? miss[miss.length - 1] : null;
}
// 從各組勾選推回每樣吃了幾次（舊的統計、週信都讀 taken）
export function deriveTaken(slots = {}, keep = {}) {
  const t = {};
  for (const s of SLOTS) {
    const v = slots[s.id]; if (!v || !v.got) continue;
    for (const [id, , n] of s.items) if (v.got[id]) t[id] = [...(t[id] || []), ...Array(n).fill(v.at || "")];
  }
  for (const k of Object.keys(keep)) if (!SLOTS.some(s => s.items.some(i => i[0] === k))) t[k] = keep[k];
  return t;
}
