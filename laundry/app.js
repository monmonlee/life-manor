// 洗衣房：每天 5 分鐘歸位＋各種週期照顧（自己／家／小傢伙／東西）
// 資料存在 laundry: 開頭（mirror.js 同步到 kv app=laundry）；收拾完也幫莊園守則「房間整潔」打勾。
import { parse } from "../lib/season.js";
import { noise, lv5 } from "../lib/village.js";
import { getK as mGet, setK as mSet } from "../lib/care.js";
import { COMBOS, comboOf, TODAY, since, doneToday, due, nextOn, loadItems, comboToday, ritsToday, ritNow, ritDay } from "./data.js";
import { initRit, openRit, outSetup, drawRitTab, editRit, TMR } from "./rit.js";
import { initMusic } from "./music.js";
const LS = window.__ls, $ = id => document.getElementById(id);
const get = (k, d = null) => { try { const v = JSON.parse(LS.getItem(k)); return v ?? d } catch (e) { return d } };
const put = (k, v) => v === null ? LS.removeItem(k) : LS.setItem(k, JSON.stringify(v));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const md = d => { const x = typeof d === "string" ? parse(d) : d; return `${x.getMonth() + 1}/${x.getDate()}` };
const toast = t => { $("toast").textContent = t; clearTimeout(toast.t); toast.t = setTimeout(() => $("toast").textContent = "", 3000) };
const items = () => { const a = loadItems(get); if (a.changed) { const v3 = a.v3; delete a.changed; delete a.v3; saveItems(a); if (v3) put("v3", 1) } return a };
const saveItems = a => { put("items", a.map(({ prev, ...x }) => prev === undefined ? x : { ...x, prev })); put("v2", 1) };
const STEPS0 = ["👕 衣服歸位", "💄 化妝品歸位", "🎒 書包放好"];
// 12/15：棉被改到起床儀式，歸位不再折棉被
const steps = () => { const s = get("steps"); return s ? s.filter(x => !/棉被/.test(x)) : STEPS0 };
const everyTxt = n => n === 1 ? "每天" : n === 7 ? "每週" : n === 30 ? "每個月" : n === 60 ? "每 2 個月" : n === 180 ? "每半年" : `每 ${n} 天`;
const fill = it => it.last === null ? 5 : Math.min(5, Math.round(since(it.last) / it.every * 2.5));
const meter = it => { const k = fill(it); return `<span class="meter">${[0, 1, 2, 3, 4].map(i => `<s class="${i < k ? "k" + (k >= 4 ? " hi" : "") : ""}"></s>`).join("")}</span>` };
const pips = (k, n) => `<span class="pips">${Array.from({ length: n }, (_, i) => `<s class="${i < k ? "k" : ""}"></s>`).join("")}</span>`;
const tidyToday = () => get("tidy:" + TODAY());
function tick(id) {
  const a = items(), it = a.find(x => x.id === id); if (!it) return;
  if (doneToday(it)) { it.last = it.prev ?? null; delete it.prev } else { it.prev = it.last; it.last = TODAY(); toast(`${it.icon} 照顧好了`) }
  saveItems(a);
}

// ---- 背景：米白底＋淺藍點點泡泡 ----
function suds(cv, seed) {
  const W = 85, H = 180; cv.width = W; cv.height = H; const g = cv.getContext("2d"), im = g.createImageData(W, H), d = im.data;
  const A = [253, 247, 238], B = [149, 183, 202], C = [76, 127, 154];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let n = noise(x / 13, y / 9, seed) * .6 + noise(x / 5, y / 5, seed + 5) * .4 + (y / H - .5) * .5;
    n = Math.max(0, Math.min(1, (n - .5) * 2.6));
    const c = lv5(n, x, y) ? B : A, i = (y * W + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  }
  for (let k = 0; k < 9; k++) { const cx = (k * 29 + seed) % W, cy = (k * 47) % H, r = 2 + k % 3;
    for (let a = 0; a < 40; a++) { const x = Math.round(cx + r * Math.cos(a / 40 * 6.28)), y = Math.round(cy + r * Math.sin(a / 40 * 6.28)); if (x >= 0 && x < W && y >= 0 && y < H) { const i = (y * W + x) * 4; d[i] = C[0]; d[i + 1] = C[1]; d[i + 2] = C[2] } } }
  g.putImageData(im, 0, 0);
}

// ---- 分頁 ----
let tab = location.hash === "#list" ? "list" : location.hash === "#rit" ? "rit" : "today";
function drawNav() {
  $("nav").innerHTML = `<button class="${tab === "today" ? "on" : ""}" data-tab="today"><i>🧺</i>今天</button><button class="${tab === "rit" ? "on" : ""}" data-tab="rit"><i>⚙️</i>設定</button><button class="${tab === "list" ? "on" : ""}" data-tab="list"><i>📋</i>清單</button><a href="../"><i>🏡</i>回莊園</a>`;
}
$("nav").onclick = e => { const b = e.target.closest("button"); if (!b) return; tab = b.dataset.tab; history.replaceState(null, "", tab === "today" ? "#" : "#" + tab); draw() };

function drawToday() {
  const d = parse(TODAY()), all = items(), rs = ritsToday(get), hot = ritNow(get);
  const sun = comboToday(all, "sunday"), late = all.filter(it => it.combo === "none" && (due(it) || doneToday(it)));
  const run = get("rit:run"), going = run && run.date === TODAY() && !run.fin ? run.id : null;
  $("main").innerHTML = `<a class="back" href="../">‹ 莊園</a><br><h1 class="ttl">洗衣房</h1><p class="dl">${d.getMonth() + 1} 月 ${d.getDate()} 日 星期${"日一二三四五六"[d.getDay()]}</p>
    ${rs.map(r => `<button class="card${r.done ? " done" : ""}${hot && hot.id === r.id && !r.done ? " hot" : ""}" data-rit="${r.id}"><span class="ic">${r.ic}</span><span class="tx"><b>${r.name}</b><em>${r.done && r.id !== "out" ? `${hhmm(r.at)} 走完了` : going === r.id ? `走到第 ${run.at + 1} 站，點這裡繼續` : esc(r.sub)}</em>${pips(r.done ? r.n : r.k, r.n)}</span>${hot && hot.id === r.id && !r.done ? `<span class="tag">現在</span>` : `<span class="arr">›</span>`}</button>${r.id === "out" ? (p => `<button class="tmr" data-tmr>📅 ${p ? `明天 ${p.begin} 開始準備・${p.leave} 出門` : "排明天的出門"} ›</button>`)(get("out:" + TMR())) : ""}`).join("")}
    ${sun.its.length ? `<button class="card${sun.done === sun.its.length ? " done" : ""}" data-combo="sunday"><span class="ic">🧹</span><span class="tx"><b>週日大掃除</b><em>${esc(sun.its.map(i => i.name).join("・"))}</em>${pips(sun.done, sun.its.length)}</span><span class="arr">›</span></button>` : ""}
    ${late.map(it => `<button class="note" data-tick="${it.id}">${doneToday(it) ? "✓" : "⏰"} 到期了：${it.icon} ${esc(it.name)}（${everyTxt(it.every)}）${doneToday(it) ? "，做好了" : "，做完點這裡"}</button>`).join("")}`;
}
const hhmm = ms => { const x = new Date(ms); return String(x.getHours()).padStart(2, "0") + ":" + String(x.getMinutes()).padStart(2, "0") };
// 收好了之後再點：可以再收一次，或按錯了取消今天的紀錄（莊園的「房間整潔」也一起取消）
function tidyMenu() {
  $("sheet").innerHTML = `<div class="bar"><span>🧺 今天收好了</span><button id="ex">✕</button></div><div class="in" style="padding-bottom:12px">
    <button class="big" id="again">再收一次</button><button class="big done" id="undo">剛剛按錯，取消今天的紀錄</button></div>`;
  $("ov").hidden = false; $("ex").onclick = () => $("ov").hidden = true;
  $("again").onclick = () => { $("ov").hidden = true; openTidy() };
  $("undo").onclick = () => { put("tidy:" + TODAY(), null); const c = mGet("check:" + TODAY(), {}) || {}; if (c.tidy) { delete c.tidy; mSet("check:" + TODAY(), c) } $("ov").hidden = true; toast("取消了"); draw() };
}
function openCombo(c) {
  const [id, ic, name, after] = comboOf(c), all = items().filter(it => it.combo === id);
  const rank = it => doneToday(it) ? 1 : due(it) ? 0 : 2;
  const list = all.sort((a, b) => rank(a) - rank(b)), n = list.filter(it => rank(it) < 2).length, k = list.filter(doneToday).length;
  $("sheet").innerHTML = `<div class="bar"><span>${ic} ${name}・${esc(after)}</span><button id="ex">✕</button></div><div class="in" style="padding-bottom:12px">
    ${list.map(it => { const r = rank(it), nx = nextOn(it); return `<button class="q${r === 1 ? " done" : ""}${r === 2 ? " skip" : ""}" ${r < 2 ? `data-tick="${it.id}"` : ""}><span class="ic">${it.icon}</span><span class="tx"><b>${esc(it.name)}</b><em>${everyTxt(it.every)}${r === 2 ? (nx ? `・下次 ${md(nx)}` : "・還沒到") : ""}</em></span><span class="box${r === 1 ? " k" : ""}">${r === 1 ? "✓" : ""}</span></button>` }).join("")}
    ${n > k ? `<button class="big" id="allDone">整套做完 ✓</button>` : `<p class="empty" style="text-align:center">這張今天顧好了 ✨</p>`}</div>`;
  $("ov").hidden = false;
  $("ex").onclick = () => { $("ov").hidden = true; draw() };
  $("sheet").onclick = e => { const b = e.target.closest("[data-tick]"); if (b) { tick(b.dataset.tick); openCombo(id) } };
  if ($("allDone")) $("allDone").onclick = () => { const a = items(); a.filter(it => it.combo === id && due(it)).forEach(it => { it.prev = it.last; it.last = TODAY() }); saveItems(a); toast(`${ic} ${name}完成`); $("ov").hidden = true; draw() };
}
function drawList() {
  const all = items();
  $("main").innerHTML = `<a class="back" href="../">‹ 莊園</a><br><h1 class="ttl">全部清單</h1><p class="dl">方格越滿＝越久沒照顧</p>
    ${COMBOS.map(([c, ic, n, after]) => `<div class="win"><div class="bar"><span>${ic} ${n}</span><button data-add="${c}" aria-label="新增">＋</button></div><div class="in">
      <p class="when">${c === "none" ? "不放套餐，到期才出現" : "接在：" + esc(after)}</p>
      ${all.filter(it => it.combo === c).map(it => `<button class="q" data-edit="${it.id}"><span class="ic">${it.icon}</span><span class="tx"><b>${esc(it.name)}</b><em>${everyTxt(it.every)}・${it.last ? "上次 " + md(it.last) : "還沒記過"}</em></span>${meter(it)}</button>`).join("") || `<p class="empty">還沒有，按 ＋ 新增</p>`}
    </div></div>`).join("")}`;
}
$("main").addEventListener("click", e => {
  const t = e.target.closest("[data-tick]");
  if (t) { tick(t.dataset.tick); draw(); return }
  if (e.target.closest("[data-tmr]")) return outSetup(TMR());
  const rb = e.target.closest("[data-rit]"); if (rb) return openRit(rb.dataset.rit);
  const gb = e.target.closest("[data-go]"); if (gb) return openRit(gb.dataset.go);
  const re = e.target.closest("[data-rs]"); if (re) return editRit(re.dataset.rs);
  const pd = e.target.closest("[data-pdel]"); if (pd) { const ps = get("places") || []; ps.splice(+pd.dataset.pdel, 1); put("places", ps); return draw() }
  const cb = e.target.closest("[data-combo]"); if (cb) return openCombo(cb.dataset.combo);
  const ed = e.target.closest("[data-edit]"); if (ed) return edit(items().find(x => x.id === ed.dataset.edit));
  const ad = e.target.closest("[data-add]"); if (ad) return edit({ id: "", combo: ad.dataset.add, icon: "✨", name: "", every: 7, last: null });
  if (e.target.closest("[data-steps]")) return editSteps();
});

// ---- 編輯 ----
function edit(it) {
  const isNew = !it.id;
  $("sheet").innerHTML = `<div class="bar"><span>${isNew ? "新增" : "修改"}</span><button id="ex">✕</button></div><div class="in" style="padding-bottom:12px">
    <label for="fi">圖示</label><input id="fi" value="${esc(it.icon)}" maxlength="4">
    <label for="fn">要照顧什麼</label><input id="fn" value="${esc(it.name)}" maxlength="20" placeholder="例如：洗枕頭套">
    <label for="fe">多久一次（天）</label><input id="fe" type="number" min="1" max="400" value="${it.every}">
    <label for="fl">上次做是哪天</label><input id="fl" type="date" value="${it.last || ""}">
    <label for="fc">放進哪張套餐</label><select id="fc">${COMBOS.map(([c, ic, n]) => `<option value="${c}"${c === it.combo ? " selected" : ""}>${ic} ${n}</option>`).join("")}</select>
    <div class="row">${isNew ? "" : `<button class="btn p" id="fdel">拿掉</button>`}<span class="sp"></span>${isNew ? "" : `<button class="btn p" id="fnow">今天做了</button>`}<button class="btn" id="fsave">存好</button></div></div>`;
  $("ov").hidden = false;
  const close = () => $("ov").hidden = true;
  $("ex").onclick = close;
  $("fsave").onclick = () => {
    const name = $("fn").value.trim(); if (!name) return $("fn").focus();
    const a = items(), v = { icon: $("fi").value.trim() || "✨", name, every: Math.max(1, +$("fe").value || 7), last: $("fl").value || null, combo: $("fc").value };
    if (isNew) a.push({ id: "i" + Date.now().toString(36), ...v }); else Object.assign(a.find(x => x.id === it.id), v);
    saveItems(a); close(); draw();
  };
  if (!isNew) {
    $("fdel").onclick = () => { if ($("fdel").dataset.sure) { saveItems(items().filter(x => x.id !== it.id)); close(); draw() } else { $("fdel").dataset.sure = 1; $("fdel").textContent = "確定拿掉？" } };
    $("fnow").onclick = () => { $("fl").value = TODAY(); $("fsave").onclick() };
  }
}
function editSteps() {
  $("sheet").innerHTML = `<div class="bar"><span>5 分鐘歸位的站（一行一站）</span><button id="ex">✕</button></div><div class="in" style="padding-bottom:12px">
    <textarea id="st" style="width:100%;min-height:150px;font:inherit;font-size:16px;padding:8px;border:2px solid var(--ink)">${esc(steps().join("\n"))}</textarea>
    <div class="row"><button class="btn" id="ss">存好</button></div></div>`;
  $("ov").hidden = false; $("ex").onclick = () => $("ov").hidden = true;
  $("ss").onclick = () => { const a = $("st").value.split("\n").map(s => s.trim()).filter(Boolean).slice(0, 8); put("steps", a.length ? a : null); $("ov").hidden = true; draw() };
}
$("ov").onclick = e => { if (e.target === $("ov")) { $("ov").hidden = true; draw() } };

// ---- 5 分鐘歸位（全螢幕）----
let run = null, timer = null, mins = 5;
function pathPts(n) {
  // 之字形的小路：起點在下面，每一站一個轉角，終點在右上
  const pts = [[16, 98]]; for (let i = 0; i < n; i++) { const y = 84 - i * (70 / Math.max(1, n)), x = i % 2 ? 18 : 66; pts.push([pts[pts.length - 1][0], y + 6], [x, y]) }
  pts.push([pts[pts.length - 1][0], 8], [70, 6]);
  return pts;
}
function drawPath(cv, at, n) {
  const W = 85, H = 104; cv.width = W; cv.height = H; const g = cv.getContext("2d"), p = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h) };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) p((x + y) % 2 && (x * 7 + y * 3) % 5 ? "#95b7ca" : "#86a9be", x, y);
  for (let i = 0; i < 60; i++) p("#fdf7ee", (i * 37) % W, (i * 53) % H);
  const pts = pathPts(n), seg = (a, b, c, w) => { const m = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1); for (let i = 0; i <= m; i++) p(c, Math.round(a[0] + (b[0] - a[0]) * i / m) - w, Math.round(a[1] + (b[1] - a[1]) * i / m) - w, w * 2 + 1, w * 2 + 1) };
  for (let i = 0; i < pts.length - 1; i++) seg(pts[i], pts[i + 1], "#fdf7ee", 4);
  const stopIdx = k => 2 + k * 2; // 第 k 站在 pts 的哪個點
  const reach = at >= n ? pts.length - 1 : stopIdx(at) - 2;
  for (let i = 0; i < reach; i++) seg(pts[i], pts[i + 1], "#4c7f9a", 0);
  const me = pts[at >= n ? pts.length - 1 : Math.max(0, stopIdx(at) - 2)];
  p("#2c4a5c", me[0] - 3, me[1] - 9, 7, 9); p("#f2c6a0", me[0] - 2, me[1] - 8, 5, 4); p("#3a2414", me[0] - 2, me[1] - 9, 5, 2); p("#e6bf6e", me[0] - 2, me[1] - 4, 5, 3);
  return { pts, stopIdx };
}
function openTidy() { run = get("run"); $("full").hidden = false; drawFull(); clearInterval(timer); timer = setInterval(() => run && drawFull(), 1000) }
function closeTidy() { $("full").hidden = true; clearInterval(timer); draw() }
function drawFull() {
  const st = steps(), n = st.length;
  if (run && run.endAt) return finish();
  const at = run ? run.at : 0;
  let sheet;
  if (!run) sheet = `<h3>現在要來收拾什麼？</h3><div style="margin-top:4px;font-size:15px">${st.map(s => esc(s.replace(/^\S+\s/, ""))).join(" → ")}</div>
    <div class="pick">${[3, 5, 10, 15].map(m => `<button class="${m === mins ? "on" : ""}" data-m="${m}">${m}</button>`).join("")}</div><small>分鐘</small><button class="go" id="go">開始</button>`;
  else {
    const left = Math.max(0, run.start + run.plan * 60000 - Date.now()), mm = Math.floor(left / 60000), ss = Math.floor(left % 60000 / 1000);
    if (!left) { run.endAt = Date.now(); put("run", run); return finish() }
    sheet = `<div class="timer">${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}</div><div class="now">下一站：${esc(st[at])}</div>
      <div class="steps">${st.map((s, i) => `<span class="${i < at ? "k" : ""}">${esc(s.replace(/^\S+\s/, ""))}${i < at ? " ✔" : ""}</span>`).join("")}</div><button class="btn" id="next">收好了 ›</button>`;
  }
  $("full").innerHTML = `<canvas id="pc"></canvas><button class="x" id="fx">${run ? "✕ 先停在這裡" : "✕ 先不要"}</button>${st.map((s, i) => `<span class="stop" data-i="${i}">${i < at ? "✔" : esc(s.split(/\s/)[0])}</span>`).join("")}<div class="sheetF">${sheet}</div>`;
  const { pts, stopIdx } = drawPath($("pc"), at, n), r = $("pc").getBoundingClientRect();
  $("full").querySelectorAll(".stop").forEach(s => { const [x, y] = pts[stopIdx(+s.dataset.i)]; s.style.left = (r.left + x / 85 * r.width + 16) + "px"; s.style.top = (r.top + y / 104 * r.height) + "px" });
  $("fx").onclick = () => { if (run) { run.endAt = Date.now(); put("run", run); return finish() } closeTidy() };
  if (!run) {
    $("full").querySelectorAll("[data-m]").forEach(b => b.onclick = () => { mins = +b.dataset.m; drawFull() });
    $("go").onclick = () => { run = { start: Date.now(), plan: mins, at: 0 }; put("run", run); drawFull() };
  } else $("next").onclick = () => { run.at++; if (run.at >= n) run.endAt = Date.now(); put("run", run); drawFull() };
}
function finish() {
  const st = steps(), n = Math.min(run.at, st.length), sec = Math.round((run.endAt - run.start) / 1000);
  if (n > 0) {
    const prev = tidyToday(); put("tidy:" + TODAY(), { n: Math.max(n, prev ? prev.n : 0), sec: (prev ? prev.sec : 0) + sec, at: Date.now() });
    // 莊園守則「房間整潔」幫你打勾
    const c = mGet("check:" + TODAY(), {}) || {}; if (!c.tidy) { c.tidy = true; mSet("check:" + TODAY(), c) }
  }
  put("run", null); clearInterval(timer);
  $("full").innerHTML = `<canvas id="pc"></canvas><div class="sheetF">${n > 0
    ? `<div style="font-size:30px">✨ 收好了！</div><div class="now" style="font-size:16px">${n} 件歸位，花了 ${Math.floor(sec / 60)} 分 ${sec % 60} 秒</div><div style="font-size:14px;margin-top:6px">莊園的「房間整潔」已幫你打勾</div>`
    : `<div style="font-size:24px">先停在這裡也沒關係</div><div style="font-size:15px;margin-top:6px">想收的時候再回來</div>`}<button class="btn" id="back">回洗衣房</button></div>`;
  drawPath($("pc"), n >= st.length ? st.length : n, st.length);
  run = null; $("back").onclick = closeTidy;
}

function draw() { drawNav(); tab === "list" ? drawList() : tab === "rit" ? drawRitTab() : drawToday() }
initRit({ get, put, items, saveItems, toast, draw, mGet, mSet, tidySteps: steps });
initMusic();
suds($("bg"), 7);
draw();
if (get("run") || location.hash === "#go") openTidy();
else if (location.hash === "#r=tired") { // 12/19 今天好累：睡前準備標「跳過」，直接走晚安
  const day = ritDay(get); if (!(day.bed || {}).at) { day.bed = { at: Date.now(), done: [], skip: 1 }; put("rit:" + TODAY(), day) }
  mSet("tired:" + TODAY(), 1); openRit("night") }
else if (location.hash.startsWith("#r=")) openRit(location.hash.slice(3));
else if (location.hash.startsWith("#c=")) openCombo(location.hash.slice(3));
else { const r = get("rit:run"); if (r && r.date === TODAY() && !r.fin) openRit(r.id) }
addEventListener("visibilitychange", () => { if (!document.hidden) draw() });
