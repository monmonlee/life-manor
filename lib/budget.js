// 每週 5000：週一到週日，超支從下週扣，沒花完不累積（與市集相同）
import { parse, now, ymd } from "./season.js";
// 空窗期每週 5,000；有薪水後（2027/2/1 那週起）每週 5,400
export const START = "2026-12-07", capFor = m => ymd(m) >= "2027-02-01" ? 5400 : 5000;
const monday = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x };
export function thisWeek(rows, today = now()) {
  let carry = 0, w = null;
  for (let m = parse(START); m <= monday(today); m = new Date(m.getFullYear(), m.getMonth(), m.getDate() + 7)) {
    const end = new Date(m.getFullYear(), m.getMonth(), m.getDate() + 6);
    const spent = rows.filter(r => { const d = parse(r.d); return d >= m && d <= end }).reduce((s, r) => s + (String(r.item || "").startsWith("🔒") ? 0 : (+r.amt || 0)), 0);
    const cap = capFor(m) + carry; w = { cap, spent, left: cap - spent }; carry = Math.min(0, w.left);
  }
  return w;
}
