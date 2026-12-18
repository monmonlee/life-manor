// 洗衣房：四套儀式（起床／出門／回家／睡前）的路線圖、出門倒推、儀式設定
import { RITS, ritOf, STEPS0, stepsOf, stationsOf, ritDay, TODAY, hhmm, bufferOf, due, markSlept, unSleep } from "./data.js";
import { parse, ymd } from "../lib/season.js";
import { drawMe } from "../lib/me.js";
const TMR = () => { const d = parse(TODAY()); d.setDate(d.getDate() + 1); return ymd(d) };
let X = null; // app.js 傳進來的工具：get put items saveItems toast draw mGet mSet tidySteps
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const MIN = 60000;
const toMs = hm => { const [h, m] = hm.split(":").map(Number), d = new Date(); d.setHours(h, m, 0, 0); return d.getTime() };
const clock = ms => hhmm(ms);
export function initRit(x) { X = x }
// 12/15 Amelie 畫的小旗子（16×16，兩格動畫）：每 FLAG_MS 換一格；還沒載入先用程式畫的
const FLAG_MS = 500, FLAGS = ["../art/flag-0.png", "../art/flag-1.png"].map(src => { const im = new Image(); im.src = src; im.onload = () => { if (!$("full").hidden && getRun()) drawRun() }; return im });
const flagOk = () => FLAGS.every(im => im.complete && im.naturalWidth);
let flagTmr = null;
function animFlag(cv, at) {
  clearInterval(flagTmr); if (!at || !flagOk()) return;
  const g = cv.getContext("2d"), base = g.getImageData(0, 0, cv.width, cv.height); let i = 0;
  const paint = () => { g.putImageData(base, 0, 0); g.drawImage(FLAGS[i++ % FLAGS.length], at[0], at[1] - 15) };
  paint(); flagTmr = setInterval(paint, FLAG_MS);
}

// ---- 路線圖（12/15 改爬山版）：整個螢幕是一座山，之字形山路往上爬，終點在山頂 ----
function routePts(n, H, bot) {
  const W = 85, top = Math.max(26, Math.round(H * .17)), gap = (bot - top) / (n + 1), amp = gap < 15 ? 10 : 6, ys = i => bot - (i + 1) * gap, xs = i => i % 2 ? 43 + amp : 43 - amp;
  const pts = [[43, bot + 10]]; for (let i = 0; i < n; i++) pts.push([xs(i), ys(i)]); pts.push([43, top - 4]);
  const samp = [], segIdx = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], my = (a[1] + b[1]) / 2; segIdx.push(samp.length);
    for (let t = 0; t <= 1.0001; t += 0.02) { const u = 1 - t; samp.push([u * u * u * a[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * b[0], u * u * u * a[1] + 3 * u * u * t * my + 3 * u * t * t * my + t * t * t * b[1]]) }
  }
  segIdx.push(samp.length);
  return { W, H, pts, samp, segIdx, top, tight: gap < 15 };
}
// 12/16 重畫：小人、站牌、終點、松樹都改成文字像素圖（一個字＝一格）
const SP = {
  st9: ["..ooooo..", ".offfffo.", "offfffffo", "offfffffo", "offfffffo", "offfffffo", "offfffffo", ".offfffo.", "..ooooo.."],
  ok9: ["..ooooo..", ".odddddo.", "odddddcdo", "oddddcddo", "odcdcdddo", "oddcddddo", "odddddddo", ".odddddo.", "..ooooo.."],
  st7: [".ooooo.", "offfffo", "offfffo", "offfffo", "offfffo", "offfffo", ".ooooo."],
  ok7: [".ooooo.", "odddddo", "oddddco", "odcdcdo", "oddcddo", "odddddo", ".ooooo."],
  bed: { m: ["oooo.............", "owwo.............", "owwo.ppp.........", "owwoppppbbbbbbbbo", "owwobbbbbbbbbbbbo", "owwobkbbbkbbbkbbo", "ooooooooooooooooo", "oo.............oo"], c: { o: "#3d6a85", w: "#c97a4a", p: "#fdf7ee", b: "#e6bf6e", k: "#d4a34f" } },
  sun: { m: ["......y......", "..y.......y..", "...y.....y...", ".....sss.....", "....slsss....", "...sllssss...", "yy.sssssss.yy", "...sssssss...", "....sssss....", ".....sss.....", "...y.....y...", "..y.......y..", "......y......"], c: { y: "#e6bf6e", s: "#f3d47a", l: "#fdf7ee" } },
  house: { m: [".......o.......", "......oro......", ".....orrro.....", "....orrrrro....", "...orrrrrrro...", "..ooooooooooo..", "..owwwwwwwwwo..", "..owwdddddwwo..", "..owwdddddwwo..", "..owwdddddwwo..", "..owwddddkwwo..", "..owwdddddwwo..", "ooooooooooooooo"], c: { o: "#3d6a85", r: "#c97a4a", w: "#fdf7ee", d: "#8a5a3a", k: "#e6bf6e" } },
  pine: { m: ["...t...", "..ttt..", ".ttTtt.", "..ttt..", ".tttTt.", "ttTtttt", "...k...", "...k..."], c: { t: "#4e7a6a", T: "#3f6656", k: "#3a2414" } },
};
function spr(p, m, c, x, y) { m.forEach((row, j) => [...row].forEach((ch, i) => { if (c[ch]) p(c[ch], x + i, y + j) })) }
// 小人頭上的泡泡：做完一站冒 🎵 2.5 秒；出門落後冒汗；睡前想睡
let meBub = null, bubUntil = 0;
function drawRoute(cv, n, at, goal, H, bot) {
  const R = routePts(n, H, bot), { W, pts, samp, segIdx, top, tight } = R, rw = tight ? 2 : 3, bs = tight ? 3 : 4; cv.width = W; cv.height = H;
  const g = cv.getContext("2d"), p = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h) };
  const peak = top - 12, sky = peak + 16;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) p(y < sky ? ((x + y) % 2 ? "#b7cfdc" : "#aac5d4") : "#95b7ca", x, y);
  for (let i = 0; i < 16; i++) p("#fdf7ee", (i * 31 + 5) % W, 4 + (i * 37 + 11) % Math.max(8, sky - 10), 2, 1);
  const slope = 46 / Math.max(40, H - peak);
  for (let y = peak; y < H; y++) { const half = (y - peak) * slope + 2; for (let x = 0; x < W; x++) if (Math.abs(x - 43) < half) p((x + y) % 2 && (x * 5 + y) % 3 ? "#6d93a8" : "#5f879d", x, y) }
  for (let y = peak; y < peak + 12; y++) { const half = (y - peak) * slope + 2; for (let x = Math.floor(43 - half); x < 43 + half; x++) if ((x + y) % 2) p("#fdf7ee", x, y) }
  for (let i = 0; i < 9; i++) { const y = Math.round(peak + 22 + (i * 53) % Math.max(30, H - peak - 40)), half = (y - peak) * slope, side = i % 2 ? 1 : -1, x = Math.round(43 + side * (17 + (i * 7) % 8)) - 2; if (Math.abs(x + 3 - 43) + 4 < half && y + 8 < bot) spr(p, SP.pine.m, SP.pine.c, x, y) }
  samp.forEach(([x, y]) => p("#3d6a85", x - rw, y - rw, 2 * rw + 1, 2 * rw + 1));
  samp.forEach(([x, y]) => p("#fdf7ee", x - rw + 1, y - rw + 1, 2 * rw - 1, 2 * rw - 1));
  samp.slice(0, segIdx[Math.min(at, n)]).forEach(([x, y], i) => { if (i % 3 < 2) p("#4c7f9a", x - 1, y - 1, 3, 3) });
  const [gx, gy] = pts[pts.length - 1];
  const G = goal === "bed" ? SP.bed : goal === "sun" ? SP.sun : SP.house, gw = G.m[0].length, gh = G.m.length;
  p("#aac5d4", gx - Math.floor(gw / 2) - 1, gy + 2 - gh, gw + 2, gh + 2); spr(p, G.m, G.c, gx - Math.floor(gw / 2), gy + 3 - gh);
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i + 1], done = i < at, on = i === at;
    const m = done ? (tight ? SP.ok7 : SP.ok9) : (tight ? SP.st7 : SP.st9), h = Math.floor(m.length / 2);
    spr(p, m, { o: done ? "#22384a" : "#3d6a85", f: on ? "#e6bf6e" : "#fdf7ee", d: "#6fa58c", c: "#fdf7ee" }, Math.round(x) - h, Math.round(y) - h);
    if (on) { if (flagOk()) R.flagAt = [Math.round(x), Math.round(y)]; else { p("#3d6a85", x + 3, y - 14, 1, 11); p("#d8433a", x + 4, y - 14, 6, 4) } drawMe(p, Math.round(x) - 4, Math.round(y) + h + 1, { bub: meBub, side: i % 2 ? "l" : "r" }) }
  }
  if (at >= n) drawMe(p, gx + 9, gy - 9, { sleep: goal === "bed", bub: goal === "bed" ? "zzz" : "star", side: "r" });
  return R;
}
function placeLabels(full, cv, R, labels, goalLab) {
  full.querySelectorAll(".lab").forEach(e => e.remove());
  const r = cv.getBoundingClientRect(), sx = r.width / R.W, sy = r.height / R.H;
  labels.forEach((l, i) => {
    const [x, y] = R.pts[i + 1], left = i % 2 === 0, d = document.createElement("span");
    d.className = "lab" + (left ? " l" : "") + (l.cls ? " " + l.cls : "");
    d.innerHTML = `<span class="t">${esc(l.t)}</span><span class="n">${esc(l.n)}</span>`;
    d.style.top = (r.top + y * sy) + "px"; d.style.left = (r.left + (left ? x - 6 : x + 6) * sx) + "px"; full.appendChild(d);
  });
  const [gx, gy] = R.pts[R.pts.length - 1], g = document.createElement("span");
  g.className = "lab goal"; g.innerHTML = `<span class="t">${esc(goalLab[0])}</span><span class="n">${esc(goalLab[1])}</span>`;
  g.style.top = (r.top + (gy - 4) * sy) + "px"; g.style.left = (r.left + (gx + 13) * sx) + "px"; full.appendChild(g);
}

// ---- 跑儀式 ----
let tmr = null;
const getRun = () => X.get("rit:run");
function start(id, plan) {
  const items = X.items(), list = stationsOf(X.get, items, id, plan || {});
  if (id === "home" && X.get("out:" + TODAY()) && typeof X.get("late:" + TODAY()) !== "number") list.unshift({ k: "late", ic: "⏰", t: "今天準時到了嗎？" });
  const day = ritDay(X.get), done = (day[id] || {}).done || [];
  const run = { id, date: TODAY(), list, at: 0, start: Date.now(), leave: plan ? toMs(plan.leave) : null };
  while (run.at < list.length && done.includes(list[run.at].k)) run.at++;
  X.put("rit:run", run); return run;
}
export function openRit(id) {
  let run = getRun();
  if (run && (run.date !== TODAY() || run.id !== id || run.fin)) run = null;
  if (!run) {
    if (id === "out") return outSetup();
    const d = ritDay(X.get)[id];
    if (d && d.at) return doneMenu(id);
    run = start(id);
  }
  $("full").hidden = false; drawRun(); clearInterval(tmr); tmr = setInterval(() => getRun() && drawRun(), 15000);
}
function close() { $("full").hidden = true; clearInterval(tmr); clearInterval(flagTmr); X.draw() }
function markDone(run, st) {
  const day = ritDay(X.get), d = day[run.id] = day[run.id] || { done: [] };
  if (!d.done.includes(st.k)) d.done.push(st.k);
  // 12/17 記時間：s＝這個儀式按開始的時間，t＝每一站按完成的時間（以後做路徑分析用）
  if (!d.s) d.s = run.start; d.t = d.t || {}; d.t[st.k] = Date.now();
  X.put("rit:" + TODAY(), day);
  if (st.item) { const a = X.items(), it = a.find(x => x.id === st.item); if (it && it.last !== TODAY()) { it.prev = it.last; it.last = TODAY(); X.saveItems(a) } }
  if (st.k === "tidy") {
    const prev = X.get("tidy:" + TODAY()); X.put("tidy:" + TODAY(), { n: Math.max(X.tidySteps().length, prev ? prev.n : 0), sec: prev ? prev.sec : 0, at: Date.now() });
    const c = X.mGet("check:" + TODAY(), {}) || {}; if (!c.tidy) { c.tidy = true; X.mSet("check:" + TODAY(), c) }
  }
}
function finish(run) {
  const day = ritDay(X.get), d = day[run.id] = day[run.id] || { done: [] };
  d.at = Date.now(); if (!d.s) d.s = run.start; X.put("rit:" + TODAY(), day); X.put("rit:run", null);
  if (run.id === "night") {
    // 12 點前走完晚安儀式 → 守則「12 點前睡」自動勾；過了 12 點就不勾，也不算失敗
    if (new Date().getHours() >= 18) { const c = X.mGet("check:" + TODAY(), {}) || {}; if (!c.sleep) { c.sleep = true; X.mSet("check:" + TODAY(), c) } }
    markSlept();
  } // 睡前儀式走完＝這一天結束，過了午夜就是新的一天
}
// 上一步：退回上一站，連帶收回那站記下的東西（套餐打勾、歸位、遲到、走完、換日）
function backStep() {
  const r = getRun(); if (!r || r.at <= 0) return;
  const day = ritDay(X.get), d = day[r.id] || { done: [] };
  if (r.fin) {
    delete r.fin; delete d.at;
    if (r.id === "night") { unSleep(); const c = X.mGet("check:" + TODAY(), {}) || {}; if (c.sleep) { delete c.sleep; X.mSet("check:" + TODAY(), c) } }
  }
  r.at--; const st = r.list[r.at];
  d.done = (d.done || []).filter(k => k !== st.k); if (d.t) delete d.t[st.k]; day[r.id] = d; X.put("rit:" + TODAY(), day);
  if (st.item) { const a = X.items(), it = a.find(x => x.id === st.item); if (it && it.last === TODAY()) { it.last = it.prev || null; X.saveItems(a) } }
  if (st.k === "tidy") { X.put("tidy:" + TODAY(), null); const c = X.mGet("check:" + TODAY(), {}) || {}; if (c.tidy) { delete c.tidy; X.mSet("check:" + TODAY(), c) } }
  if (st.k === "late") X.put("late:" + TODAY(), null);
  if (st.k === "feel") X.mSet("feel:" + TODAY(), null);
  X.put("rit:run", r); drawRun();
}
function drawRun() {
  const run = getRun(); if (!run) return close();
  const R0 = ritOf(run.id), n = run.list.length, at = run.at, full = $("full");
  const isOut = run.id === "out" && run.leave;
  // 出門：每站「最晚幾點要開始」，落後就整串往後推
  let times = [], behind = 0;
  if (isOut) {
    let t = run.leave; for (let i = n - 1; i >= 0; i--) { t -= (run.list[i].min || 5) * MIN; times[i] = t }
    if (at < n) behind = Math.max(0, Math.round((Date.now() - times[at]) / MIN));
  }
  const labels = run.list.map((s, i) => ({ t: isOut ? clock(times[i] + (i >= at ? behind * MIN : 0)) : String(i + 1), n: `${s.ic} ${s.t}`, cls: i < at ? "k" : i === at ? "on" : "" }));
  const lateBed = run.id === "bed"; // 12/16：睡前準備改在講完電話後做，走完直接接晚安
  const goalLab = isOut ? [clock(run.leave + behind * MIN), behind ? `晚 ${behind} 分` : "出門！"] : ["終點", lateBed ? "說晚安" : R0.goal];
  let sheet;
  if (at >= n) {
    const tail = run.id === "night" ? `<a class="btn" href="../fishing/#night">🎣 去晨釣看書、睡覺</a><button class="lnk" id="rNoSleep" style="background:none;border:0;text-decoration:underline;color:inherit;font:inherit;font-size:13px">還沒要睡，先不換到明天</button>`
      : run.id === "home" && !(ritDay(X.get).bed || {}).at && (new Date().getHours() >= 23 || new Date().getHours() < 6) ? `<button class="btn" id="rBed">🪥 接著做睡前準備 ›</button><button class="btn p" id="rDone">先休息一下</button>`
      : run.id === "bed" && lateBed ? `<div class="now" style="font-size:16px">準備好了 ✨<br><small>${X.mGet("self:" + TODAY(), null) ? "接著說晚安，只剩兩站" : "接下來是你的自己時間"}</small></div>${X.mGet("self:" + TODAY(), null) ? "" : `<a class="btn p" href="../#today">🎮 開始自己時間 ›</a>`}<button class="btn${X.mGet("self:" + TODAY(), null) ? " p" : ""}" id="rNight">🌙 ${X.mGet("self:" + TODAY(), null) ? "接著說晚安" : "不用，直接說晚安"} ›</button><button class="btn" id="rTmr">🚪 ${X.get("out:" + TMR()) ? "改明天的出門" : "明天要出門？排一下"}</button>`
      : run.id === "bed" ? `<div class="now" style="font-size:16px">準備好了，去講電話吧 📞</div><button class="btn" id="rDone">好</button><button class="btn p" id="rTmr">🚪 ${X.get("out:" + TMR()) ? "改明天的出門" : "明天要出門？排一下"}</button>`
      : run.id === "wake" ? `<a class="btn" href="../#today">看今天要做什麼 ›</a>`
      : run.id === "out" ? `<div class="now" style="font-size:16px">路上小心！回到家記得點「回家」</div><button class="btn" id="rDone">好</button>`
      : `<button class="btn" id="rDone">回洗衣房</button>`;
    sheet = `<div class="dock col"><div class="tk">${R0.ic} ${R0.name}</div><div class="timer" style="font-size:34px">✨ 走完了！</div>${tail}<button class="bk1" id="rBack">↩ 上一步（剛剛按錯）</button></div>`;
  } else {
    const st = run.list[at];
    let cd, info;
    if (isOut) {
      const left = Math.round((run.leave - Date.now()) / MIN);
      cd = `<div class="cd${behind ? " late" : ""}"><b>${left >= 0 ? left : -left}</b><small>${left >= 0 ? "分後出門" : "分・超過了"}</small></div>`;
      info = `<small${behind ? ' class="late"' : ""}>${behind ? `落後 ${behind} 分・這站快一點` : `這站約 ${st.min || 5} 分・準時 ✓`}</small>`;
      const miss = stepsOf(X.get, "out").filter(x => x[4] && !run.list.some(y => y.k === x[0]));
      if (miss.length) info += `<span style="display:flex;gap:10px;flex-wrap:wrap">${miss.map(x => `<button class="bk1" data-addst="${x[0]}">＋ 臨時加${x[2]}（${x[3]} 分）</button>`).join("")}</span>`;
    } else {
      cd = `<div class="cd"><b>${at + 1}</b><small>/ ${n} 站</small></div>`;
      info = st.sub ? `<small>${esc(st.sub)}</small>` : "";
      // 起床「看一眼今天」：直接打開手機上的 Obsidian 首頁（不寫 vault 名稱，開的是最近用的那個 vault）
      if (st.k === "look") info += `<span style="display:flex;gap:12px;margin-top:4px;font-size:13px"><a href="obsidian://open?file=${encodeURIComponent("00 - Dashboard/首頁")}" style="color:inherit">📓 打開 OB 首頁 ›</a><a href="../#today" style="color:inherit">☀️ 莊園今天 ›</a></span>`;
      if (st.k === "tmr") info += `<button id="rTmr" style="display:block;margin-top:4px;background:none;border:0;padding:0;text-decoration:underline;color:inherit;font:inherit;font-size:13px">🚪 ${X.get("out:" + TMR()) ? "明天 " + X.get("out:" + TMR()).leave + " 出門・改一下" : "明天要出門？排一下"}</button>`;
    }
    if (st.k === "feel") sheet = `<div class="dock col"><div class="mid"><b>${st.ic} 今天整體怎樣？</b><small>一天過完回頭看，點一下就好</small>${at > 0 ? `<button class="bk1" id="rBack">↩ 上一步</button>` : ""}</div><div class="lates">${[["🙂 不錯", "good"], ["😐 普通", "ok"], ["😮‍💨 好累", "tired"]].map(([t, v]) => `<button class="btn p" data-feel="${v}">${t}</button>`).join("")}</div></div>`;
    else if (st.k === "late") sheet = `<div class="dock col"><div class="mid"><b>${st.ic} ${esc(st.t)}</b>${at > 0 ? `<button class="bk1" id="rBack">↩ 上一步</button>` : ""}</div><div class="lates">${[["準時", 0], ["晚 5 分", 5], ["晚 15 分", 15], ["晚 30 分以上", 30]].map(([t, v]) => `<button class="btn p" data-late="${v}">${t}</button>`).join("")}</div></div>`;
    else sheet = `<div class="dock">${cd}<div class="mid"><b>${st.ic} ${esc(st.t)}</b>${info}${at > 0 ? `<button class="bk1" id="rBack">↩ 上一步</button>` : ""}</div><div class="bb"><button class="btn" id="rNext">好了</button><button class="btn p" id="rSkip">跳過</button></div></div>`;
  }
  full.innerHTML = `<canvas id="rc"></canvas><button class="x" id="rX">✕ 先停</button><span class="hud">${R0.ic} ${R0.name}${at < n ? ` ${at + 1} / ${n}` : ""}</span>${sheet}`;
  const cv = $("rc"), sc = innerWidth / 85, H = Math.round(innerHeight / sc), dk = full.querySelector(".dock");
  const bot = Math.round((innerHeight - (dk ? dk.offsetHeight + 24 : 0)) / sc) - 8;
  meBub = Date.now() < bubUntil ? "note" : isOut && behind > 0 ? "sweat" : null;
  const R = drawRoute(cv, n, at, run.id === "bed" || run.id === "night" ? "bed" : run.id === "wake" ? "sun" : "door", H, bot);
  placeLabels(full, cv, R, labels, goalLab); animFlag(cv, R.flagAt);
  $("rX").onclick = close;
  if ($("rBack")) $("rBack").onclick = backStep;
  full.querySelectorAll("[data-addst]").forEach(b => b.onclick = () => {
    const r = getRun(), x = stepsOf(X.get, "out").find(y => y[0] === b.dataset.addst); if (!r || !x) return;
    const st = { k: x[0], ic: x[1], t: x[2], min: x[3] }; if (x[0] === "hair") st.item = "i3";
    r.list.splice(r.at, 0, st); X.put("rit:run", r);
    const plan = X.get("out:" + TODAY()); if (plan) { plan[x[0]] = true; X.put("out:" + TODAY(), plan) }
    X.toast(`加了「${x[2]}」，現在先做這站；後面的時間會跟著往後算`); drawRun();
  });
  if ($("rBed")) $("rBed").onclick = () => { X.put("rit:run", null); openRit("bed") };
  if ($("rTmr")) $("rTmr").onclick = () => outSetup(TMR());
  if ($("rNight")) $("rNight").onclick = () => { X.put("rit:run", null); openRit("night") };
  if ($("rNoSleep")) $("rNoSleep").onclick = () => { unSleep(); X.toast("好，還算今天。真的要睡時，再點一次睡前儀式按「我要睡了」"); $("rNoSleep").remove() };
  if ($("rDone")) $("rDone").onclick = () => { X.put("rit:run", null); close() };
  const step = done => {
    const r = getRun(), st = r.list[r.at]; if (done) { markDone(r, st); bubUntil = Date.now() + 2500; setTimeout(() => { if (getRun()) drawRun() }, 2600) }
    r.at++; if (r.at >= r.list.length) { finish(r); X.put("rit:run", { ...r, fin: 1 }) } else X.put("rit:run", r);
    drawRun();
  };
  if ($("rNext")) $("rNext").onclick = () => step(true);
  if ($("rSkip")) $("rSkip").onclick = () => step(false);
  full.querySelectorAll("[data-feel]").forEach(b => b.onclick = () => { X.mSet("feel:" + TODAY(), { v: b.dataset.feel, at: Date.now() }); step(true) });
  full.querySelectorAll("[data-late]").forEach(b => b.onclick = () => { X.put("late:" + TODAY(), +b.dataset.late); X.toast(+b.dataset.late ? "記下來了，下次緩衝會多留一點" : "準時！"); step(true) });
}
// 走完的儀式再點：再走一次，或按錯取消
function doneMenu(id) {
  const R0 = ritOf(id);
  $("sheet").innerHTML = `<div class="bar"><span>${R0.ic} ${R0.name}：今天走完了</span><button id="ex">✕</button></div><div class="in" style="padding-bottom:12px">
    ${id === "night" ? `<button class="big" id="sleepNow">🌙 我要睡了（換到明天）</button>` : ""}<button class="big" id="again">再走一次</button><button class="big done" id="undo">剛剛按錯，取消今天的紀錄</button></div>`;
  $("ov").hidden = false; $("ex").onclick = () => $("ov").hidden = true;
  if ($("sleepNow")) $("sleepNow").onclick = () => { markSlept(); $("ov").hidden = true; X.toast("晚安，過了 12 點就是新的一天"); X.draw() };
  $("again").onclick = () => { const day = ritDay(X.get); day[id] = { done: [] }; X.put("rit:" + TODAY(), day); $("ov").hidden = true; id === "out" ? outSetup() : openRit(id) };
  $("undo").onclick = () => { const day = ritDay(X.get); delete day[id]; X.put("rit:" + TODAY(), day); $("ov").hidden = true; X.toast("取消了"); X.draw() };
}

// ---- 出門：約幾點、路上多久 → 倒推幾點出門、幾點開始準備 ----
function outSetup(dk = TODAY()) {
  const tmrw = dk !== TODAY(), inRun = !$("full").hidden;
  const plan0 = X.get("out:" + dk) || {}, places = X.get("places") || [], buf = bufferOf(X.get);
  const items = X.items(), hairDue = (() => { const it = items.find(x => x.id === "i3"); return it ? due(it) : true })();
  const d0 = tmrw ? new Date(new Date().setHours(10, 0, 0, 0)) : new Date(Date.now() + 2 * 3600000); if (!tmrw) d0.setMinutes(Math.ceil(d0.getMinutes() / 15) * 15, 0, 0);
  const st = { place: plan0.place || "", arrive: plan0.arrive || hhmm(d0.getTime()), travel: plan0.travel ?? "", by: plan0.by || "arrive", go: plan0.by === "leave" ? plan0.leave : hhmm(d0.getTime()), hair: plan0.hair ?? hairDue, meal: plan0.meal ?? true };
  const steps = () => stationsOf(X.get, items, "out", { hair: st.hair, meal: st.meal });
  const calc = () => {
    const prep = steps().reduce((a, s) => a + (s.min || 5), 0), tr = +st.travel || 0;
    // 12/18：沒約好時間 → 直接填幾點出門，不算路程和緩衝
    const leave = st.by === "leave" ? toMs(st.go) : toMs(st.arrive) - (tr + buf.min) * MIN, begin = leave - prep * MIN;
    return { prep, leave, begin };
  };
  const ok = () => st.by === "leave" || st.travel !== "";
  const draw = () => {
    const c = calc();
    $("sheet").innerHTML = `<div class="bar"><span>🚪 ${tmrw ? "明天出門.exe" : "出門前.exe"}</span><button id="ex">✕</button></div><div class="in" style="padding-bottom:12px">
      <label for="oP">去哪（可以不填）</label><input id="oP" value="${esc(st.place)}" placeholder="例如：物理治療">
      ${places.length ? `<div class="chips">${places.map((p, i) => `<button class="chip" data-pl="${i}">${esc(p.name)}・${p.min} 分</button>`).join("")}</div>` : ""}
      <div class="seg"><button class="${st.by === "arrive" ? "on" : ""}" data-by="arrive">約幾點到</button><button class="${st.by === "leave" ? "on" : ""}" data-by="leave">幾點出門</button></div>
      ${st.by === "leave" ? `<div class="two"><div><label for="oL">幾點出門</label><input id="oL" type="time" value="${st.go}"></div>
      <div style="opacity:.4"><label>路上多久（分）</label><input disabled placeholder="不用填"></div></div>` : `<div class="two"><div><label for="oA">約幾點到</label><input id="oA" type="time" value="${st.arrive}"></div>
      <div><label for="oT">路上多久（分）</label><input id="oT" type="number" inputmode="numeric" min="0" max="300" value="${st.travel}" placeholder="查一下"></div></div>`}
      <a class="maps" id="oM" href="https://www.google.com/maps/dir/?api=1&travelmode=transit${st.place ? "&destination=" + encodeURIComponent(st.place) : ""}" target="_blank" rel="noopener">🗺 打開 Google 地圖查路程 ›</a>
      <div class="tgl"><button class="${st.hair ? "on" : ""}" data-t="hair">${st.hair ? "✓ 🚿 要洗頭" : "🚿 不洗頭"} <small>${st.hair ? "+25 分・點一下取消" : "點一下加進來"}</small></button><button class="${st.meal ? "on" : ""}" data-t="meal">${st.meal ? "✓ 🍽 要用餐" : "🍽 不用餐"} <small>${st.meal ? "+24 分（含保健品、刷牙）・點一下取消" : "不在家吃：會改成裝藥盒"}</small></button></div>
      <div class="calc">${!ok() ? `<p>填好「路上多久」就幫你倒推</p>` : `
        ${st.by === "leave" ? `<p>不算路程和緩衝，你說幾點就幾點</p>` : `<p>路上 ${+st.travel} 分＋緩衝 ${buf.min} 分${buf.avg ? `<small>（最近平均晚 ${buf.avg} 分，多留一點）</small>` : ""}</p>`}
        <p class="res"><b>${clock(c.leave)}</b> 要出門</p>
        <p>準備 ${c.prep} 分：${steps().map(s => s.t).join("→")}</p>
        <p class="res"><b>${clock(c.begin)}</b> ${tmrw ? "明天" : ""}最晚開始${!tmrw && c.begin < Date.now() ? `<small class="late">已經過了 ${Math.round((Date.now() - c.begin) / MIN)} 分，現在就開始！</small>` : ""}</p>`}</div>
      <div class="row"><button class="btn p" id="oSave"${!ok() ? " disabled" : ""}>先存起來</button>${tmrw ? "" : `<button class="btn" id="oGo"${!ok() ? " disabled" : ""}>開始 ›</button>`}</div></div>`;
    $("ov").hidden = false;
    $("ex").onclick = () => { $("ov").hidden = true; if (!inRun) X.draw() };
    $("oP").oninput = e => { st.place = e.target.value; $("oM").href = "https://www.google.com/maps/dir/?api=1&travelmode=transit" + (st.place ? "&destination=" + encodeURIComponent(st.place) : "") };
    $("oP").onchange = draw;
    if ($("oA")) $("oA").onchange = e => { st.arrive = e.target.value || st.arrive; draw() };
    if ($("oL")) $("oL").onchange = e => { st.go = e.target.value || st.go; draw() };
    $("sheet").querySelectorAll("[data-by]").forEach(b => b.onclick = () => { st.by = b.dataset.by; draw() });
    if ($("oT")) $("oT").onchange = e => { st.travel = e.target.value === "" ? "" : Math.max(0, Math.round(+e.target.value)); draw() };
    $("sheet").querySelectorAll("[data-pl]").forEach(b => b.onclick = () => { const p = places[+b.dataset.pl]; st.place = p.name; st.travel = p.min; draw() });
    $("sheet").querySelectorAll("[data-t]").forEach(b => b.onclick = () => { st[b.dataset.t] = !st[b.dataset.t]; draw() });
    const save = () => {
      const c = calc(), plan = { place: st.place.trim(), by: st.by, arrive: st.by === "leave" ? "" : st.arrive, travel: st.by === "leave" ? 0 : +st.travel, buffer: buf.min, hair: st.hair, meal: st.meal, leave: clock(c.leave), begin: clock(c.begin) };
      X.put("out:" + dk, plan);
      if (plan.place && st.by !== "leave") { const ps = (X.get("places") || []).filter(p => p.name !== plan.place); ps.unshift({ name: plan.place, min: plan.travel }); X.put("places", ps.slice(0, 8)) }
      return plan;
    };
    $("oSave").onclick = () => { if (!ok()) return; const pl = save(); $("ov").hidden = true; X.toast(tmrw ? `排好了：明天 ${pl.begin} 開始準備、${pl.leave} 出門` : "存好了，莊園會在該開始的時候提醒你"); if (inRun) drawRun(); else X.draw() };
    if ($("oGo")) $("oGo").onclick = () => { if (!ok()) return; const plan = save(); $("ov").hidden = true; start("out", plan); $("full").hidden = false; drawRun(); clearInterval(tmr); tmr = setInterval(() => getRun() && drawRun(), 15000) };
  };
  draw();
}
export const outPlanned = () => !!X.get("out:" + TODAY());
export { outSetup, TMR };

// ---- 儀式分頁：改每一套的站 ----
export function drawRitTab() {
  $("main").innerHTML = `<a class="back" href="../">‹ 莊園</a><br><h1 class="ttl">設定</h1><p class="dl">改儀式的站、常去的地方</p>
    ${RITS.map(r => `<div class="win"><div class="bar"><span>${r.ic} ${r.name}・${r.when}</span><button data-rs="${r.id}" aria-label="修改">✎</button></div><div class="in">
      <p class="empty">${stepsOf(X.get, r.id).map(s => s[0][0] === "@" ? `<span class="when">＋${({ "@home": "回家時", "@pets": "小傢伙", "@bed": "睡前" })[s[0]] || s[0]}到期的</span>` : esc(`${s[1]} ${s[2]}${s[3] ? ` ${s[3]}分` : ""}${s[4] ? "（可關）" : ""}`)).join(" → ")}</p>
      <button class="note" data-go="${r.id}">${r.ic} 現在走一次 ›</button></div></div>`).join("")}
    <div class="win"><div class="bar"><span>🗺 常去的地方</span></div><div class="in">${(X.get("places") || []).map((p, i) => `<div class="q"><span class="tx"><b>${esc(p.name)}</b><em>路上 ${p.min} 分</em></span><button class="btn p" data-pdel="${i}" style="margin:0;font-size:14px;padding:0 10px">拿掉</button></div>`).join("") || `<p class="empty">出門時填了「去哪」就會記在這裡</p>`}</div></div>
    <div class="win"><div class="bar"><span>⏱ 5 分鐘歸位的站（睡前第一站）</span><button data-steps="1" aria-label="修改">✎</button></div><div class="in"><p class="empty">${X.tidySteps().map(esc).join(" → ")}</p></div></div>`;
}
export function editRit(id) {
  const r = ritOf(id), cur = stepsOf(X.get, id);
  const txt = cur.map(s => s[0][0] === "@" ? s[0] : `${s[1]} ${s[2]}${s[3] ? " " + s[3] : ""}${s[4] ? " ?" : ""}`).join("\n");
  $("sheet").innerHTML = `<div class="bar"><span>${r.ic} ${r.name}的站（一行一站）</span><button id="ex">✕</button></div><div class="in" style="padding-bottom:12px">
    <p class="empty" style="padding:4px 0">格式：圖示 名稱${id === "out" ? " 分鐘，最後加 ? 表示可以關掉" : ""}。@home、@pets、@bed 這幾行是「到期才出現的照顧」插在哪裡。</p>
    <textarea id="rt" style="width:100%;min-height:180px;font:inherit;font-size:16px;padding:8px;border:2px solid var(--ink)">${esc(txt)}</textarea>
    <div class="row"><button class="btn p" id="rr">回到預設</button><span class="sp"></span><button class="btn" id="rsv">存好</button></div></div>`;
  $("ov").hidden = false; $("ex").onclick = () => $("ov").hidden = true;
  $("rr").onclick = () => { X.put("rit:steps:" + id, null); $("ov").hidden = true; X.draw() };
  $("rsv").onclick = () => {
    const old = stepsOf(X.get, id), out = [];
    $("rt").value.split("\n").map(s => s.trim()).filter(Boolean).slice(0, 14).forEach((line, i) => {
      if (line[0] === "@") return out.push([line.split(/\s/)[0]]);
      const opt = /\s\?$/.test(line); line = line.replace(/\s\?$/, "");
      const m = line.match(/^(\S+)\s+(.+?)(?:\s+(\d+))?$/); if (!m) return;
      const same = old.find(s => s[2] === m[2]), key = same ? same[0] : "s" + i + Date.now().toString(36).slice(-3);
      const st = [key, m[1], m[2]]; if (m[3]) st[3] = +m[3]; if (opt) { st[3] = st[3] || 5; st[4] = 1 }
      out.push(st);
    });
    X.put("rit:steps:" + id, out.length ? out : null); $("ov").hidden = true; X.draw();
  };
}
