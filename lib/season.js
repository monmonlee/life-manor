// 經期四季（從水果籃 fruit:cycle 的月經紀錄推算，演算法與水果籃相同）
// 冬＝月經期、春＝濾泡期、夏＝排卵前後 3 天、秋＝黃體期
const pad = n => String(n).padStart(2, "0");
export const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
// 一天從凌晨 6 點開始（莊園各 app、OB 首頁、吃飯簿都一樣）：6 點前還算前一天
// 12/15：睡了才算換日——走完睡前儀式或晨釣收好釣具，會記 manor:slept＝那一天；之後過了午夜就直接換到新的一天
export const now = () => { const t = Date.now(), s = new Date(t - 6 * 36e5); return new Date(t).getHours() < 6 && localStorage.getItem("manor:slept") === ymd(s) ? new Date(t) : s };
// 晚上 6 點到隔天早上 6 點之間才算「去睡了」；記的是還沒換日前的那一天
// 現在是不是「已經睡了、提早換到新的一天」；按錯可以 unSleep 退回去
export const sleptNow = () => { const t = Date.now(); return new Date(t).getHours() < 6 && localStorage.getItem("manor:slept") === ymd(new Date(t - 6 * 36e5)) };
export const unSleep = () => localStorage.removeItem("manor:slept");
export const markSlept = () => { const h = new Date().getHours(); if (h >= 18 || h < 6) localStorage.setItem("manor:slept", ymd(new Date(Date.now() - 6 * 36e5))) };
export const parse = s => { const [a, b, c] = s.split("-").map(Number); return new Date(a, b - 1, c) };
const DAY = 864e5, diff = (a, b) => Math.round((parse(ymd(a)) - parse(ymd(b))) / DAY);
const get = k => { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } };

export function seasonOn(d = now(), cyc = get("fruit:cycle")) {
  const ps = ((cyc && cyc.periods) || []).filter(x => x.start).sort((a, b) => a.start < b.start ? -1 : 1);
  if (!ps.length) return null;
  const gaps = []; for (let i = 1; i < ps.length; i++) gaps.push(diff(parse(ps[i].start), parse(ps[i - 1].start)));
  const g = gaps.slice(-3).filter(x => x >= 21 && x <= 40);
  const lens = ps.filter(x => x.end).map(x => diff(parse(x.end), parse(x.start)) + 1).filter(x => x >= 2 && x <= 10).slice(-3);
  const len = g.length ? Math.round(g.reduce((a, b) => a + b) / g.length) : 28;
  const plen = lens.length ? Math.round(lens.reduce((a, b) => a + b) / lens.length) : 5;
  const k = ymd(d), cur = [...ps].reverse().find(x => x.start <= k); if (!cur) return null;
  const day = diff(d, parse(cur.start)) + 1; if (day > len + 20) return null;
  // 12/15 改：開始、結束都由她自己按。最近這次還沒按結束 → 一直算冬（月經期），最多 10 天以免忘了按卡住；更早沒記結束日的才用平均天數
  const open = cur === ps[ps.length - 1] && !cur.end && day <= 10;
  const inPeriod = cur.end ? k <= cur.end : open || day <= plen;
  const ov = len - 14; let s;
  if (inPeriod) s = "冬"; else if (day < ov - 1) s = "春"; else if (day <= ov + 1) s = "夏"; else s = "秋";
  return { season: s, day, len, late: s === "秋" && day > len ? day - len : 0 };
}
