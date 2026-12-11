// 經期四季（從水果籃 fruit:cycle 的月經紀錄推算，演算法與水果籃相同）
// 冬＝月經期、春＝濾泡期、夏＝排卵前後 3 天、秋＝黃體期
const pad = n => String(n).padStart(2, "0");
export const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
export const parse = s => { const [a, b, c] = s.split("-").map(Number); return new Date(a, b - 1, c) };
const DAY = 864e5, diff = (a, b) => Math.round((parse(ymd(a)) - parse(ymd(b))) / DAY);
const get = k => { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } };

export function seasonOn(d = new Date()) {
  const set = get("fruit:settings"); if (set && set.cycle === false) return null;
  const cyc = get("fruit:cycle"); const ps = ((cyc && cyc.periods) || []).filter(x => x.start).sort((a, b) => a.start < b.start ? -1 : 1);
  if (!ps.length) return null;
  const gaps = []; for (let i = 1; i < ps.length; i++) gaps.push(diff(parse(ps[i].start), parse(ps[i - 1].start)));
  const g = gaps.slice(-3).filter(x => x >= 21 && x <= 40);
  const lens = ps.filter(x => x.end).map(x => diff(parse(x.end), parse(x.start)) + 1).filter(x => x >= 2 && x <= 10).slice(-3);
  const len = g.length ? Math.round(g.reduce((a, b) => a + b) / g.length) : 28;
  const plen = lens.length ? Math.round(lens.reduce((a, b) => a + b) / lens.length) : 5;
  const k = ymd(d), cur = [...ps].reverse().find(x => x.start <= k); if (!cur) return null;
  const day = diff(d, parse(cur.start)) + 1; if (day > len + 20) return null;
  const open = !cur.end && diff(new Date(), parse(cur.start)) + 1 <= plen + 3;
  const inPeriod = cur.end ? k <= cur.end : (open ? k <= ymd(new Date()) : day <= plen);
  const ov = len - 14; let s;
  if (inPeriod) s = "冬"; else if (day < ov - 1) s = "春"; else if (day <= ov + 1) s = "夏"; else s = "秋";
  return { season: s, day, len, late: s === "秋" && day > len ? day - len : 0 };
}
