// 12/14 像素主題：套每季兩色、畫點陣雲背景、放底部分頁
import { THEME, drawClouds, drawDayClouds } from "./village.js";
import { seasonOn } from "./season.js";
const EN = { 冬: "Winter", 春: "Spring", 夏: "Summer", 秋: "Autumn" };
export const isNight = () => { const h = new Date().getHours(); return h >= 19 || h < 5 };
export function seasonKey() { const ph = seasonOn(); return ph ? EN[ph.season] : (localStorage.getItem("manor:seasonEN") || "Autumn") }
export function applyTheme(S = seasonKey()) {
  const t = THEME[S] || THEME.Autumn, r = document.documentElement.style;
  r.setProperty("--ink", t.ink); r.setProperty("--pp", t.pp);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t.ink);
  return S;
}
const TABS = [["home", "🏡", "小鎮", "./"], ["today", "☀️", "今天", "./#today"], ["cycle", "🌙", "週期", "season.html"], ["letters", "✉️", "日記", "season.html#letters"], ["rules", "📜", "守則", "house.html"]];
export function nav(on) {
  let n = document.querySelector(".pxnav");
  if (!n) { n = document.createElement("nav"); n.className = "pxnav"; document.body.append(n) }
  n.innerHTML = TABS.map(([k, e, t, h]) => `<a class="${k === on ? "on" : ""}" href="${h}"${k === on ? ' aria-current="page"' : ""}><i>${e}</i>${t}</a>`).join("");
  if (!document.querySelector(".notch")) document.body.insertAdjacentHTML("afterbegin", '<div class="notch" aria-hidden="true"></div>');
}
export function cloudsBg(S, seed) {
  let c = document.querySelector("canvas.pxbg");
  if (!c) { c = document.createElement("canvas"); c.className = "pxbg"; c.setAttribute("aria-hidden", "true"); document.body.prepend(c) }
  const h = new Date().getHours();
  (h >= 19 || h < 5 ? drawClouds : drawDayClouds)(c, S, seed);
}
