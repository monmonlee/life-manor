// 洗衣房的輕音樂：用 Web Audio 即時生成（沒有音檔、沒有版權問題）
// 慢慢的四個和弦＋軟軟的鋼琴感小旋律＋一點回音；切到背景就停，回來再接著放
const CHORDS = [ // Fmaj7 → Em7 → Dm7 → Cmaj7（MIDI 音高）
  [53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]];
const SCALE = [60, 62, 64, 67, 69, 72, 74, 76, 79]; // C 大調五聲音階
const BPM = 68, BEAT = 60 / BPM, BAR = BEAT * 4;
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

let go = null, ctx = null, out = null, echo = null, timer = null, nextBar = 0, bar = 0, last = 4, on = false;

function setup() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  try { if (navigator.audioSession) navigator.audioSession.type = "playback" } catch (e) {} // iPhone 靜音鍵開著也聽得到
  out = ctx.createGain(); out.gain.value = 0;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2200;
  out.connect(lp); lp.connect(ctx.destination);
  // 回音：延遲＋回授，讓聲音有空間感
  echo = ctx.createDelay(1); echo.delayTime.value = BEAT * .75;
  const fb = ctx.createGain(), wet = ctx.createGain(); fb.gain.value = .32; wet.gain.value = .35;
  echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(out);
}
function note(m, t, dur, vol, type = "triangle", toEcho = false) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = hz(m);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.04, dur / 4));
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(out); if (toEcho) g.connect(echo);
  o.start(t); o.stop(t + dur + .05);
}
function pad(ch, t) {
  for (const m of ch) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.value = hz(m); o.detune.value = (Math.random() - .5) * 8;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035, t + 1.2);
    g.gain.setValueAtTime(.035, t + BAR - .6); g.gain.linearRampToValueAtTime(0, t + BAR + .4);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + BAR + .5);
  }
  note(ch[0] - 12, t, BAR * .9, .09, "sine"); // 低音
}
function melody(t) {
  for (let i = 0; i < 8; i++) {
    if (Math.random() < .45) continue;
    last = Math.max(0, Math.min(SCALE.length - 1, last + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
    note(SCALE[last], t + i * BEAT / 2 + (Math.random() - .5) * .02, BEAT * 1.6, .055, "triangle", true);
  }
}
function tick() {
  while (nextBar < ctx.currentTime + 1.5) {
    const ch = CHORDS[bar % 4]; pad(ch, nextBar); if (bar % 8 > 0) melody(nextBar);
    nextBar += BAR; bar++;
  }
}
function play() {
  if (!ctx) setup();
  ctx.resume(); nextBar = Math.max(nextBar, ctx.currentTime + .1);
  out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(.9, ctx.currentTime, .8);
  clearInterval(timer); tick(); timer = setInterval(tick, 400);
}
function stop(fade = true) {
  if (!ctx) return;
  clearInterval(timer); timer = null;
  out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0, ctx.currentTime, fade ? .4 : .05);
  setTimeout(() => { if (!on) ctx.suspend() }, 1500);
}

export function initMusic() {
  const b = document.createElement("button");
  b.id = "mus"; b.type = "button"; b.setAttribute("aria-label", "輕音樂");
  const show = () => { b.textContent = on ? "♪ 音樂開" : "♪ 音樂"; b.classList.toggle("on", on) };
  b.onclick = () => { if (go) { removeEventListener("pointerdown", go, true); go = null } on = !on; localStorage.setItem("laundry:music", on ? "1" : "0"); on ? play() : stop(); show() };
  document.body.appendChild(b); show();
  // iPhone 要先點一下才能出聲：上次開著的話，第一次點畫面任何地方就接著放
  if (localStorage.getItem("laundry:music") === "1") {
    go = e => { if (e.target === b) return; removeEventListener("pointerdown", go, true); go = null; on = true; play(); show() };
    addEventListener("pointerdown", go, true);
  }
  document.addEventListener("visibilitychange", () => { if (!on) return; if (document.hidden) { stop(false); setTimeout(() => document.hidden && ctx && ctx.suspend(), 600) } else play() });
}
