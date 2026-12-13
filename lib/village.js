// 莊園首頁的像素小鎮：天空、遠山、地面跟著經期四季換；晚上家家戶戶亮燈。
// 建築都是單獨畫的，之後 Amelie 畫好一棟就換一棟（art/<key>.png 存在就用圖片）。
export const VW = 130, VH = 250;
// [key, label, x, 底部 y, 種類, 屋頂色, 連到哪]
export const BUILDINGS = [
  ["home", "主屋", 34, 128, "house", "#c0503c", "house.html"],
  ["food", "花園", 96, 128, "glass", "", "garden/"],
  ["kitchen", "廚房", 26, 170, "house", "#d98a3a", "kitchen/"],
  ["fruit", "果園", 66, 166, "field", "", "fruit/"],
  ["market", "市集", 106, 170, "tent", "", "market/"],
  ["fishing", "碼頭", 92, 202, "pier", "", "fishing/"],
  ["laundry", "洗衣房", 22, 212, "laundry", "", "laundry/"],
];
const PAL = {
  Spring: { sky: ["#cfe0f5", "#e6eefa", "#f6eef4"], hill: "#b9d7a0", far: "#a7c9a8", ground: "#a8cf7f", g2: "#98c272", path: "#e8d3a0", water: "#8ec7e8", fx: "petal" },
  Summer: { sky: ["#7fc4ef", "#a9daf7", "#dff2fb"], hill: "#7dbb5f", far: "#6aa88a", ground: "#78b850", g2: "#6aa845", path: "#e3c98a", water: "#4fa8e0", fx: "sun" },
  Autumn: { sky: ["#f3d9b0", "#f7e6c8", "#fbf1de"], hill: "#d8b56a", far: "#c9a777", ground: "#cfb064", g2: "#c2a058", path: "#eed8a8", water: "#8fb4c4", fx: "leaf" },
  Winter: { sky: ["#b9c3dc", "#cfd6e8", "#e3e7f2"], hill: "#c9cfe6", far: "#9aa2c8", ground: "#dfe3f2", g2: "#cfd5ea", path: "#b9bfd8", water: "#6f86b8", fx: "snow" },
};
const NIGHT_SKY = ["#232850", "#343a6e", "#4b4f86"];
const dim = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = c => Math.round(c * k); return "#" + [n >> 16, n >> 8 & 255, n & 255].map(f).map(v => v.toString(16).padStart(2, "0")).join("") };

export function drawVillage(cv, season, night, tree) {
  const P0 = PAL[season] || PAL.Autumn, P = night ? { ...P0, sky: NIGHT_SKY, hill: dim(P0.hill, .62), far: dim(P0.far, .55), ground: dim(P0.ground, .62), g2: dim(P0.g2, .58), path: dim(P0.path, .6), water: dim(P0.water, .6) } : P0;
  const W = VW, H = VH, g = cv.getContext("2d"); cv.width = W; cv.height = H;
  const p = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h) };
  p(P.sky[0], 0, 0, W, 40); p(P.sky[1], 0, 40, W, 25); p(P.sky[2], 0, 65, W, 20);
  if (night) {
    for (let i = 0; i < 40; i++) p("#fff", (i * 37) % W, (i * 23) % 70, 1, 1);
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (x * x + y * y <= 30 && !((x - 3) ** 2 + (y + 2) ** 2 <= 22)) p("#f6e7a8", 112 + x, 58 + y, 1, 1);
  } else { p("#fff7d6", 106, 52, 12, 12); p("#fff7d6", 104, 54, 16, 8); p("#fffbe8", 108, 54, 8, 8) }
  for (let x = 0; x < W; x++) p(P.far, x, 78 + Math.round(6 * Math.sin(x / 9) + 4 * Math.sin(x / 4.3)), 1, H);
  p(night ? "#9a8f86" : "#e8dcc8", 60, 66, 10, 12); p("#b06a5a", 59, 63, 12, 3); p(night ? "#9a8f86" : "#e8dcc8", 57, 70, 4, 8); p(night ? "#9a8f86" : "#e8dcc8", 69, 70, 4, 8); p(night ? "#ffd76a" : "#7a5a8a", 64, 72, 2, 4);
  for (let x = 0; x < W; x++) p(P.hill, x, 92 + Math.round(4 * Math.sin(x / 12 + 1)), 1, H);
  p(P.ground, 0, 104, W, H);
  for (let i = 0; i < 120; i++) p(P.g2, (i * 53) % W, 104 + (i * 29) % 150, 2, 1);
  for (const [x, y, w, h] of [[34, 130, 4, 44], [24, 172, 86, 4], [66, 168, 4, 8], [96, 130, 4, 46], [92, 176, 4, 18], [60, 176, 4, 74]]) p(P.path, x - 2, y, w, h);
  p(P.water, 84, 194, 40, 22); p(P.water, 80, 198, 48, 14); p(P.water, 88, 192, 30, 26); p("#ffffff55", 92, 200, 8, 1); p("#ffffff55", 104, 206, 6, 1);
  for (let x = 4; x < 54; x += 4) p("#7a4e2c", x, 236, 1, 5); p("#9a6a3c", 4, 237, 50, 1);
  const lit = night ? "#ffd76a" : "#9cc8e8", wall = night ? "#b8ab90" : "#f2e4c4";
  for (const [, , x, yb, kind, c] of BUILDINGS) {
    if (kind === "house") {
      const w = 26, h = 16; p("#4a2f1c", x - w / 2 - 1, yb - h - 1, w + 2, h + 2); p(wall, x - w / 2, yb - h, w, h);
      for (let i = 0; i < 9; i++) p(night ? dim(c, .7) : c, x - w / 2 - 2 + i, yb - h - 1 - i, w + 4 - 2 * i, 1); p("#4a2f1c", x - w / 2 - 3, yb - h, w + 6, 1);
      p("#7a4e2c", x - 3, yb - 8, 6, 8); p("#f6c945", x + 1, yb - 4, 1, 1);
      p("#4a2f1c", x - 11, yb - 12, 6, 5); p(lit, x - 10, yb - 11, 4, 3); p("#4a2f1c", x + 5, yb - 12, 6, 5); p(lit, x + 6, yb - 11, 4, 3);
      p("#8a6a5a", x + 6, yb - h - 8, 3, 5); p("#ffffffaa", x + 7, yb - h - 11, 2, 2); p("#ffffff77", x + 8, yb - h - 14, 2, 2);
    } else if (kind === "glass") {
      const w = 24, h = 16; p("#4a2f1c", x - w / 2 - 1, yb - h - 6, w + 2, h + 7);
      for (let i = 0; i < 6; i++) p(night ? "#c8d8b8" : "#d8eef4", x - w / 2 + i, yb - h - 5 + i, w - 2 * i, 1);
      p(night ? "#e8dca0" : "#e4f4f6", x - w / 2, yb - h, w, h); for (let i = x - w / 2 + 4; i < x + w / 2; i += 5) p("#4a2f1c", i, yb - h, 1, h); p("#4a2f1c", x - w / 2, yb - h / 2, w, 1);
      p("#5aa04a", x - 8, yb - 6, 4, 5); p("#e8628f", x - 7, yb - 8, 2, 2); p("#5aa04a", x + 3, yb - 6, 4, 5); p("#f6c945", x + 4, yb - 8, 2, 2);
    } else if (kind === "field") {
      // 果園：圍籬裡三棵果樹，果子跟著季節變（春開花、夏紅蘋果、秋橘子、冬積雪）
      p("#7a4e2c", x - 16, yb - 2, 32, 1); p("#7a4e2c", x - 16, yb, 32, 1);
      for (let fx = x - 16; fx <= x + 16; fx += 4) p("#7a4e2c", fx, yb - 4, 1, 5);
      const leaf = season === "Autumn" ? "#c98a2c" : season === "Winter" ? "#5a7a6a" : season === "Spring" ? "#7ac05a" : "#3f8a3a";
      const leaf2 = season === "Autumn" ? "#e0a840" : season === "Winter" ? "#7a9a8a" : season === "Spring" ? "#9ad86a" : "#5aa84a";
      const fruit = season === "Spring" ? "#f6b8cc" : season === "Summer" ? "#e0403a" : season === "Autumn" ? "#f08a20" : null;
      for (const [tx, ty] of [[x - 9, yb - 8], [x + 9, yb - 8], [x, yb - 13]]) {
        p("#7a4e2c", tx - 1, ty - 1, 2, 6);
        p("#2c4d39", tx - 6, ty - 10, 12, 1); p("#2c4d39", tx - 7, ty - 9, 14, 7); p("#2c4d39", tx - 6, ty - 2, 12, 1);
        p(leaf, tx - 6, ty - 9, 12, 7); p(leaf2, tx - 4, ty - 8, 5, 2); p(leaf2, tx + 1, ty - 6, 3, 2);
        if (season === "Winter") { p("#f4f6fa", tx - 6, ty - 10, 12, 2) }
        if (fruit) for (const [a, b] of [[-4, -5], [2, -7], [3, -3], [-1, -3], [-5, -8]]) { p(fruit, tx + a, ty + b, 2, 2); p("#ffffff88", tx + a, ty + b, 1, 1) }
      }
      p(night ? "#9a6a3c" : "#c0803c", x + 10, yb - 4, 5, 3); p("#7a4e2c", x + 10, yb - 1, 5, 1); if (fruit) { p(fruit, x + 11, yb - 5, 2, 1); p(fruit, x + 13, yb - 5, 1, 1) }
    } else if (kind === "tent") {
      p("#4a2f1c", x - 13, yb - 16, 26, 17); for (let i = 0; i < 6; i++) p(i % 2 ? "#f6f0e0" : "#d8503c", x - 12 + i * 4, yb - 16, 4, 6); p(night ? "#e8c880" : "#e8d8b0", x - 12, yb - 10, 24, 10);
      p("#7a4e2c", x - 12, yb - 10, 1, 10); p("#7a4e2c", x + 11, yb - 10, 1, 10); p("#f6c945", x - 6, yb - 6, 3, 3); p("#e86a3a", x - 1, yb - 6, 3, 3); p("#6aa84a", x + 4, yb - 6, 3, 3);
    } else if (kind === "laundry") {
      // 洗衣房：藍屋頂小屋＋曬衣繩
      p("#2c4a5c", x - 11, yb - 13, 22, 14); p(night ? "#d8d0bc" : "#fdf7ee", x - 10, yb - 12, 20, 12);
      for (let i = 0; i < 7; i++) p(night ? "#3a6078" : "#4c7f9a", x - 12 + i, yb - 13 - i, 24 - 2 * i, 1);
      p("#95b7ca", x - 3, yb - 7, 6, 7); p("#2c4a5c", x - 9, yb - 10, 4, 3); p(lit, x - 8, yb - 9, 2, 1);
      p("#7a4e2c", x + 12, yb - 12, 1, 12); p("#7a4e2c", x + 22, yb - 12, 1, 12); p("#dddddd", x + 12, yb - 11, 11, 1); p("#95b7ca", x + 14, yb - 10, 3, 4); p("#efcd9f", x + 18, yb - 10, 3, 3);
    } else if (kind === "pier") {
      p("#7a4e2c", x - 18, yb - 6, 16, 4); for (let i = x - 18; i < x - 2; i += 3) p("#5a3a1c", i, yb - 6, 1, 4); p("#7a4e2c", x - 17, yb - 2, 1, 4); p("#7a4e2c", x - 4, yb - 2, 1, 4);
      p("#9a5a2c", x + 4, yb - 2, 12, 3); p("#c0803c", x + 5, yb - 3, 10, 1); p("#4a2f1c", x + 2, yb - 12, 1, 10); p("#4a2f1c", x + 2, yb - 12, 6, 1); p("#4a2f1c", x + 8, yb - 12, 1, 4);
    }
  }
  if (tree) for (const [x, y] of [[8, 112], [120, 110], [52, 104], [8, 232], [124, 192], [50, 216], [6, 150], [126, 146]]) g.drawImage(tree, x - 10, y - 20, 20, 20);
  for (let i = 0; i < 30; i++) { const x = (i * 41) % W, y = (i * 67) % H;
    if (P.fx === "petal") p("#f6b8cc", x, y, 2, 1); if (P.fx === "leaf") p(i % 2 ? "#e08a3a" : "#c9602c", x, y, 2, 2); if (P.fx === "snow") p("#ffffff", x, y, 1, 1) }
}

// ---- 12/14 點陣天空：白天藍天＋白雲、晚上兩色點陣夜空；房子永遠保留原色 ----
// 每一季一組兩色（深色 ink、淺色 pp），整個莊園的視窗、分頁也用這一組
export const THEME = {
  Spring: { zh: "春", ink: "#2b2342", pp: "#f4dbe3" },
  Summer: { zh: "夏", ink: "#12302c", pp: "#d9f0e2" },
  Autumn: { zh: "秋", ink: "#1d2a44", pp: "#e9c77c" },
  Winter: { zh: "冬", ink: "#141821", pp: "#e9ecdb" } };
const DAY = { Spring: ["#3d4fa8", "#7286d0", "#b3bfe8", "#fbeef3"], Summer: ["#23389a", "#3d62bd", "#5d86c8", "#d3deea"],
  Autumn: ["#34489a", "#6a7fc0", "#e0bd84", "#f8eedb"], Winter: ["#4e6396", "#8597c0", "#bfc9e0", "#f4f6fa"] };
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => (B4[(y % 4) * 4 + x % 4] + .5) / 16;
const hash = (x, y, sd) => { let h = (x * 374761393 + y * 668265263 + sd * 2246822519) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295 };
const sm = t => t * t * (3 - 2 * t);
export const noise = (x, y, sd) => { const a = Math.floor(x), b = Math.floor(y), fx = sm(x - a), fy = sm(y - b), v = (i, j) => hash(a + i, b + j, sd); return (v(0, 0) * (1 - fx) + v(1, 0) * fx) * (1 - fy) + (v(0, 1) * (1 - fx) + v(1, 1) * fx) * fy };
// 0–4 五階，用 2×2 點點表現
export const lv5 = (L, x, y) => { const lv = L < .22 ? 0 : L < .42 ? 1 : L < .6 ? 2 : L < .78 ? 3 : 4; return [0, 2, 3, 1][(y % 2) * 2 + x % 2] < lv };
export function drawManor(cv, season, night, tree) {
  const S = PAL[season] ? season : "Autumn";
  drawVillage(cv, S, night, tree);
  const g = cv.getContext("2d"), im = g.getImageData(0, 0, VW, VH), d = im.data;
  const SK = (night ? NIGHT_SKY : PAL[S].sky).map(hx), isSky = i => SK.some(c => c[0] === d[i] && c[1] === d[i + 1] && c[2] === d[i + 2]);
  const A = hx(THEME[S].ink), B = hx(THEME[S].pp), C = DAY[S].map(hx);
  for (let y = 0; y < 85; y++) for (let x = 0; x < VW; x++) {
    const i = (y * VW + x) * 4; if (!isSky(i)) continue;
    let c;
    if (night) {
      let n = noise(x / 14, y / 10, 5) * .6 + noise(x / 5, y / 5, 9) * .4 + Math.sin((x * .7 + y) / 20) * .2;
      n = Math.max(0, Math.min(1, (n - .5) * 2.4)) * (y > 60 ? .6 : 1);
      if (hash(x, y, 3) > .992) n = 1;
      c = lv5(n, x, y) ? B : A;
    } else {
      const t = y / 80 * 2 + (noise(x / 20, y / 6, 4) - .5) * .5, k = Math.floor(t), f = t - k;
      c = C[Math.max(0, Math.min(2, k + (f > bayer(x, y) ? 1 : 0)))];
      const cx = (x - 104) / 22, cy = (y - 50) / 16, blob = Math.exp(-(cx * cx + cy * cy)) * .9 + noise(x / 9, y / 7, 11) * .45 - .25;
      if (blob > .62 || (blob > .54 && (x + y) % 2 === 0) || (blob > .48 && x % 2 === 0 && y % 2 === 0)) c = C[3];
      else if (noise(x / 14, y / 3, 21) > .78 && (x + y) % 2 === 0) c = C[Math.max(0, Math.min(2, k + 1))];
    }
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
  }
  g.putImageData(im, 0, 0);
}
// 內頁背景：兩色點陣雲（每頁 seed 不同）
export function drawClouds(cv, season, seed = 3) {
  const W = 90, H = 190, T = THEME[season] || THEME.Winter, A = hx(T.ink), B = hx(T.pp);
  cv.width = W; cv.height = H; const g = cv.getContext("2d"), im = g.createImageData(W, H), d = im.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let n = noise(x / 14, y / 14, seed) * .6 + noise(x / 5, y / 5, seed + 7) * .4 + Math.sin((x * .6 + y) / 24 + seed) * .25;
    n = Math.max(0, Math.min(1, (n - .45) * 2.2)) * (y < 40 ? .5 : .85);
    if (hash(x, y, seed) > .993) n = 1;
    const dx = x - 70, dy = y - 16; if (dx * dx + dy * dy < 50) n = 1;
    const c = lv5(n, x, y) ? B : A, i = (y * W + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}
// 內頁白天背景：上深藍、下淺藍，交界點點，飄著白雲（跟小鎮白天同一組天色）
export function drawDayClouds(cv, season, seed = 3) {
  const W = 90, H = 190, C = (DAY[season] || DAY.Autumn).map(hx);
  cv.width = W; cv.height = H; const g = cv.getContext("2d"), im = g.createImageData(W, H), d = im.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = y / H * 2.4 + (noise(x / 20, y / 8, seed) - .5) * .5, k = Math.floor(t), f = t - k;
    let c = C[Math.max(0, Math.min(2, k + (f > bayer(x, y) ? 1 : 0)))];
    const n = noise(x / 16, y / 12, seed + 3) * .65 + noise(x / 6, y / 5, seed + 9) * .35 + Math.sin((x * .5 + y) / 30 + seed) * .15;
    if (n > .74 || (n > .69 && (x + y) % 2 === 0) || (n > .65 && x % 2 === 0 && y % 2 === 0)) c = C[3];
    const i = (y * W + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}
