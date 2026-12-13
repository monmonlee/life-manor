// 洗衣房的資料規則（洗衣房和莊園首頁「現在」條共用）
import { ymd, now, parse } from "../lib/season.js";

// 套餐：每張卡接在一件本來就會做的事後面
export const COMBOS = [
  ["pets", "🦎", "小傢伙套餐", "回到家放下包包後"],
  ["bath", "🛁", "洗澡套餐", "洗完澡、還在浴室的時候"],
  ["bed", "🪥", "睡前套餐", "上床前"],
  ["sunday", "🧹", "週日大掃除", "週日吃完午餐"],
  ["none", "⏰", "到期才出現", "不放套餐，久久一次"]];
export const comboOf = id => COMBOS.find(c => c[0] === id) || COMBOS[4];

export const ITEMS0 = [
  ["i0", "bed", "🪥", "刷牙＋牙線", 1], ["i1", "bed", "🧴", "擦保養品", 1],
  ["i2", "bath", "🛁", "洗澡", 1], ["i3", "bath", "🚿", "洗頭", 2], ["i4", "bath", "🖌", "清化妝棉、化妝刷", 7],
  ["i8", "pets", "🦎", "小福噴水", 1], ["i11", "pets", "💩", "看小波家有沒有便便", 2], ["i9", "pets", "💧", "小波小福換水", 3],
  ["feedFu", "pets", "🦗", "餵小福", 4], ["feedBo", "pets", "🪱", "餵小波", 7], ["i10", "pets", "🧻", "換小福底層紙巾", 7],
  ["i6", "sunday", "👕", "髒衣服拿去洗", 7], ["i7", "sunday", "🧹", "吸地", 7], ["i13", "sunday", "🪳", "清蟑螂飼料和便便", 7],
  ["i5", "none", "✂️", "剪頭髮", 60], ["i12", "none", "🧽", "刷小波的家", 30], ["i14", "none", "🎒", "洗後背包", 180, "2026-12-13"]
].map(([id, combo, icon, name, every, last]) => ({ id, combo, icon, name, every, last: last || null }));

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

// 讀清單；舊版（沒有套餐欄位）自動補上，新加的預設項目（餵小波、餵小福）補進去
export function loadItems(get) {
  const a = get("items");
  if (!Array.isArray(a)) return ITEMS0.map(x => ({ ...x }));
  let changed = false;
  for (const it of a) if (!it.combo) { const d = ITEMS0.find(x => x.id === it.id); it.combo = d ? d.combo : "none"; changed = true }
  if (!get("v2")) { for (const d of ITEMS0) if (!a.some(x => x.id === d.id)) { a.push({ ...d }); changed = true } }
  a.changed = changed;
  return a;
}
// 每張套餐今天要做的（含今天已做完的）
export function comboToday(items, c) {
  const its = items.filter(it => it.combo === c && (due(it) || doneToday(it)));
  return { its, done: its.filter(doneToday).length };
}
