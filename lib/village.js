// 莊園首頁的像素小鎮：天空、遠山、地面跟著經期四季換；晚上家家戶戶亮燈。
// 建築都是單獨畫的，之後 Amelie 畫好一棟就換一棟（art/<key>.png 存在就用圖片）。
export const VW = 130, VH = 250;
// [key, label, x, 底部 y, 種類, 屋頂色, 連到哪]
export const BUILDINGS = [
  ["home", "主屋", 34, 128, "castle", "#c0503c", "house.html"],
  ["food", "花園", 96, 128, "glass", "", "garden/"],
  ["kitchen", "廚房", 26, 170, "bistro", "#d98a3a", "kitchen/"],
  ["fruit", "果園", 66, 166, "field", "", "fruit/"],
  ["market", "市集", 106, 170, "tent", "", "market/"],
  ["fishing", "碼頭", 92, 202, "pier", "", "fishing/"],
  ["laundry", "洗衣房", 22, 212, "laundry", "", "laundry/"],
  ["tower", "瞭望台", 92, 84, "farTower", "", "tower.html"],
  ["stars", "星星井", 66, 130, "jar", "", "stars.html"],
  ["mail", "信箱", 48, 198, "mailbox", "", "mail.html"],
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
  for (let x = 0; x < W; x++) p(P.hill, x, 92 + Math.round(4 * Math.sin(x / 12 + 1)), 1, H);
  p(P.ground, 0, 104, W, H);
  for (let i = 0; i < 120; i++) p(P.g2, (i * 53) % W, 104 + (i * 29) % 150, 2, 1);
  const ROADS = [[34, 130, 4, 44], [24, 172, 86, 4], [66, 168, 4, 8], [96, 130, 4, 46], [92, 176, 4, 18], [60, 176, 4, 74], [34, 131, 64, 3], [50, 193, 10, 3], [22, 213, 40, 3]].map(([x, y, w, h]) => w > h ? [x, y, w, h + 1] : [x, y, w + 1, h]);
  for (const [x, y, w, h] of ROADS) p(dim(P.path, .86), x - 3, y - 1, w + 2, h + 2);
  for (const [x, y, w, h] of ROADS) p(P.path, x - 2, y, w, h);
  for (const [x, y, w] of [[97, 104, 3], [93, 101, 6], [91, 98, 3], [91, 95, 8], [97, 92, 3], [93, 89, 6], [91, 86, 3]]) p(night ? dim(P0.path, .7) : P0.path, x, y, w, 2);
  p(P.water, 84, 194, 40, 22); p(P.water, 80, 198, 48, 14); p(P.water, 88, 192, 30, 26); p("#ffffff55", 92, 200, 8, 1); p("#ffffff55", 104, 206, 6, 1);
  for (let x = 4; x < 54; x += 4) p("#7a4e2c", x, 236, 1, 5); p("#9a6a3c", 4, 237, 50, 1);
  const FL = { Spring: ["#f6b8cc", "#fff2a0"], Summer: ["#e8504a", "#f6d845"], Autumn: ["#e08a3a", "#c9602c"], Winter: ["#ffffff", "#e8eef8"] }[season] || ["#f6b8cc", "#fff2a0"];
  const flowers = (x, y, n) => { for (let i = 0; i < n; i++) { const fx = x + (i * 5) % 14, fy = y + (i * 3) % 6; p(night ? dim("#4a8a3a", .6) : "#4a8a3a", fx, fy + 1, 1, 2); p(night ? dim(FL[i % 2], .7) : FL[i % 2], fx - 1, fy, 3, 1); p(night ? dim(FL[i % 2], .7) : FL[i % 2], fx, fy - 1, 1, 3) } };
  flowers(8, 222, 4); flowers(36, 224, 3); flowers(12, 190, 3); flowers(106, 240, 4); flowers(86, 224, 3);
  p("#5a3a1c", 96, 231, 14, 2); p("#7a4e2c", 96, 228, 14, 2); p("#4a2f1c", 97, 233, 1, 3); p("#4a2f1c", 108, 233, 1, 3);
  p("#3a3a44", 121, 214, 1, 22); p("#3a3a44", 119, 212, 5, 2); p(night ? "#ffd76a" : "#f6e7a8", 120, 214, 3, 2); if (night) { p("#ffd76a22", 117, 211, 9, 6); p("#ffd76a22", 115, 212, 13, 4); p("#ffd76a22", 119, 210, 5, 8) }
  for (const [x, h] of [[81, 6], [83, 8], [85, 5], [125, 7], [127, 5]]) { p(night ? dim("#5a8a3a", .6) : "#5a8a3a", x, 212 - h + 4, 1, h); p("#8a5a2c", x, 212 - h + 3, 1, 2) }
  for (const [x, y] of [[84, 186], [20, 244]]) { p(night ? "#6a6a76" : "#9a9aa8", x, y, 5, 3); p(night ? "#8a8a96" : "#c8c8d4", x + 1, y, 3, 1) }
  const lit = night ? "#ffd76a" : "#9cc8e8", wall = night ? "#b8ab90" : "#f2e4c4";
  const G = {};
  const SW = { castle: 30, bistro: 28, house: 28, farTower: 12, glass: 26, field: 34, tent: 26, laundry: 24, tower: 16, jar: 20, mailbox: 14 }, sh = night ? "rgba(10,12,30,.35)" : "rgba(40,50,80,.22)";
  for (const [, , x, yb, kind] of BUILDINGS) { const w = SW[kind]; if (!w) continue;
    p(sh, x - w / 2 + 2, yb + 1, w + 2, 1); p(sh, x - w / 2 + 4, yb + 2, w - 1, 1); p(sh, x - w / 2 + 7, yb + 3, w - 7, 1) }
  for (const [, , x, yb, kind, c] of BUILDINGS) {
    if (kind === "castle") {
      // 12/18 主屋改成小城堡：米白城牆、淺藍尖屋頂、中間高塔、兩邊小塔、粉紅旗、門上愛心；晚上窗戶和大門亮
      try { const t = JSON.parse(localStorage.getItem("manor:trip") || "null"), n = new Date(Date.now() - 6 * 36e5), d = n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0") + "-" + String(n.getDate()).padStart(2, "0"); if (t && t.start <= d && d <= t.end) G.away = 1 } catch (e) {}
      const N = night, cr = N ? "#c8bca8" : "#f4ead6", cs = N ? "#a89a86" : "#e2c8a8", PK = N ? "#6a90b8" : "#a8d4f0", PK2 = N ? "#4a6a90" : "#78a8d8", ol = "#4a2f1c", B = yb;
      const win = (wx, wy, ww = 1, wh = 2) => p(N ? "#ffd76a" : "#8a9ac8", wx, wy, ww, wh);
      const cone = (cx, top, half) => { for (let i = 0; i <= half; i++) { p(PK, cx - i, top + i * 1.4, 2 * i + 1, 2); p(PK2, cx + Math.ceil(i / 2), top + i * 1.4, Math.floor(i / 2) + 1, 2) } };
      const crenel = (lx, y, w) => { for (let i = 0; i < w; i += 2) p(cr, lx + i, y - 1, 1, 1) };
      p(ol, x - 13, B - 12, 26, 12); p(cr, x - 12, B - 11, 24, 11); p(cs, x + 4, B - 11, 8, 11); crenel(x - 12, B - 11, 24);
      if (N) p("#ffd76a22", x - 12, B - 6, 24, 6);
      p(ol, x - 3, B - 7, 6, 7); p(N ? "#ffd76a" : "#8a6a4a", x - 2, B - 6, 4, 6); p(ol, x - 2, B - 4, 4, 1); p(ol, x, B - 6, 1, 6);
      p("#e8628f", x - 1, B - 10, 2, 1); p("#e8628f", x - 1, B - 11, 1, 1); p("#e8628f", x + 1, B - 11, 1, 1);
      for (const wx of [x - 10, x - 7, x + 5, x + 8]) win(wx, B - 8);
      for (const tx of [x - 14, x + 11]) { p(ol, tx - 1, B - 17, 5, 17); p(tx > x ? cs : cr, tx, B - 16, 3, 16); crenel(tx, B - 16, 4); win(tx + 1, B - 13, 1, 2); cone(tx + 1, B - 23, 3) }
      const th = 26; p(ol, x - 5, B - th - 1, 10, th - 10); p(cr, x - 4, B - th, 8, th - 11); p(cs, x + 1, B - th, 3, th - 11); crenel(x - 4, B - th, 8);
      win(x - 2, B - th + 4, 1, 3); win(x + 1, B - th + 4, 1, 3); win(x - 2, B - th + 10, 1, 2); win(x + 1, B - th + 10, 1, 2);
      cone(x, B - th - 9, 5);
      p("#7a7a88", x, B - th - 15, 1, 6); p("#f07aa8", x + 1, B - th - 15, 4, 2); p("#fff", x + 2, B - th - 15, 1, 1);
    } else if (kind === "bistro") {
      // 12/18 廚房改成小餐館：木頭牆、橘瓦、大窗看得到鍋子冒煙、叉匙吊牌
      const w = 26, h = 16, wl = night ? "#9a7450" : "#c89a6a";
      p("#4a2f1c", x - w / 2 - 1, yb - h - 1, w + 2, h + 2); p(wl, x - w / 2, yb - h, w, h); for (let i = yb - h + 3; i < yb; i += 3) p(dim(wl, .88), x - w / 2, i, w, 1);
      for (let i = 0; i < 8; i++) p(night ? "#b0602c" : "#e07a3a", x - w / 2 - 2 + i, yb - h - 1 - i, w + 4 - 2 * i, 1); for (let i = 1; i < 8; i += 2) p(night ? "#8a4a22" : "#b85a28", x - w / 2 - 2 + i, yb - h - 1 - i, w + 4 - 2 * i, 1);
      p("#4a2f1c", x - w / 2 - 3, yb - h, w + 6, 1);
      p("#4a2f1c", x - 11, yb - 12, 12, 8); p(lit, x - 10, yb - 11, 10, 6); p("#3a3a44", x - 8, yb - 8, 6, 3); p("#5a5a66", x - 9, yb - 8, 8, 1); p("#ffffffaa", x - 6, yb - 10, 1, 1); p("#ffffffaa", x - 4, yb - 11, 1, 1);
      p("#7a4e2c", x + 3, yb - 9, 6, 9); p("#f6c945", x + 7, yb - 5, 1, 1);
      p("#4a2f1c", x + 10, yb - 13, 4, 1); p("#4a2f1c", x + 11, yb - 13, 1, 2); p("#f6e7a8", x + 9, yb - 11, 6, 5); p("#7a7a88", x + 10, yb - 10, 1, 3); p("#7a7a88", x + 13, yb - 10, 1, 3); p("#7a7a88", x + 12, yb - 10, 1, 1);
      p("#8a6a5a", x - 8, yb - h - 8, 3, 5); p("#ffffffaa", x - 7, yb - h - 11, 2, 2); p("#ffffff77", x - 6, yb - h - 14, 2, 2);
    } else if (kind === "house") {
      const w = 26, h = 16;
      if (c === "#c0503c") { let away = false; try { const t = JSON.parse(localStorage.getItem("manor:trip") || "null"), n = new Date(Date.now() - 6 * 36e5), d = n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0") + "-" + String(n.getDate()).padStart(2, "0"); away = !!(t && t.start <= d && d <= t.end) } catch (e) {}
        if (away) G.away = 1 } p("#4a2f1c", x - w / 2 - 1, yb - h - 1, w + 2, h + 2); p(wall, x - w / 2, yb - h, w, h);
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
    } else if (kind === "tower") {
      // 瞭望台：圓石塔＋城垛＋小旗，晚上窗戶亮
      const st = night ? "#8a8a96" : "#b8b8c4", st2 = night ? "#6a6a76" : "#9a9aa8";
      p("#3a3a44", x - 7, yb - 30, 14, 31); p(st, x - 6, yb - 29, 12, 29);
      for (let y = yb - 28; y < yb; y += 4) for (let i = 0; i < 3; i++) p(st2, x - 6 + ((y / 4) % 2 ? 2 : 0) + i * 4, y, 3, 1);
      p("#3a3a44", x - 9, yb - 34, 18, 5); p(st, x - 8, yb - 33, 16, 3); for (let i = 0; i < 4; i++) { p("#3a3a44", x - 8 + i * 5, yb - 37, 3, 3); p(st, x - 7 + i * 5, yb - 36, 1, 2) }
      p("#3a3a44", x - 2, yb - 22, 4, 6); p(night ? "#ffd76a" : "#9cc8e8", x - 1, yb - 21, 2, 4); p("#5a3a2c", x - 3, yb - 8, 6, 8); p("#f6c945", x + 3, yb - 42, 1, 5); p("#c0503c", x + 4, yb - 42, 4, 2);
    } else if (kind === "farTower") {
      // 山上的圓石塔（遠一點所以小一點）
      const st = night ? "#8a8a96" : "#b8b8c4", st2 = night ? "#6a6a76" : "#9a9aa8";
      p("#3a3a44", x - 5, yb - 20, 10, 21); p(st, x - 4, yb - 19, 8, 19);
      for (let y = yb - 18; y < yb; y += 3) p(st2, x - 4 + ((y / 3) % 2 ? 1 : 3), y, 3, 1);
      p("#3a3a44", x - 6, yb - 23, 12, 4); p(st, x - 5, yb - 22, 10, 2); for (let i = 0; i < 3; i++) p("#3a3a44", x - 6 + i * 5, yb - 25, 2, 2);
      p("#3a3a44", x - 1, yb - 15, 3, 5); p(night ? "#ffd76a" : "#9cc8e8", x, yb - 14, 1, 3); p("#5a3a2c", x - 1, yb - 5, 3, 5);
      p("#f6c945", x + 3, yb - 30, 1, 5); p("#c0503c", x + 4, yb - 30, 3, 2); if (night) p("#ffd76a44", x - 3, yb - 17, 7, 9);
    } else if (kind === "jar") {
      // 星星罐：星星許願井（石井＋紅屋頂＋水面星光）
      const sc = night ? "#ffe680" : "#f6c945", sn = night ? "#8a8a96" : "#b8b8c4";
      p("#3a3a44", x - 9, yb - 8, 18, 9); p(sn, x - 8, yb - 7, 16, 7); for (let i = 0; i < 4; i++) p("#9a9aa8", x - 8 + i * 4 + (i % 2), yb - 4, 3, 1);
      p(night ? "#2a3a5a" : "#4f7fb0", x - 7, yb - 8, 14, 2); p(sc, x - 3, yb - 8, 1, 1); p(sc, x + 2, yb - 7, 1, 1);
      p("#4a2f1c", x - 8, yb - 20, 1, 12); p("#4a2f1c", x + 7, yb - 20, 1, 12);
      for (let i = 0; i < 6; i++) p(night ? "#7a3a2c" : "#c0503c", x - 10 + i, yb - 21 - i, 20 - 2 * i, 1);
      p("#7a4e2c", x - 1, yb - 18, 1, 6); p("#c9a46a", x - 2, yb - 13, 3, 2); p(sc, x + 3, yb - 30, 2, 2); if (night) p("#ffe68044", x - 10, yb - 10, 20, 4);
    } else if (kind === "mailbox") {
      // 時光信箱：藍色圓頂鄉村信箱＋紅旗＋一封粉紅信
      p("#4a2f1c", x - 1, yb - 9, 2, 9); p("#4a2f1c", x - 8, yb - 16, 16, 8); p("#4a2f1c", x - 7, yb - 18, 14, 2);
      p(night ? "#5a7a9a" : "#8fb8d8", x - 7, yb - 15, 14, 6); p(night ? "#7a9aba" : "#b8d8ec", x - 6, yb - 17, 12, 2); p("#2c4a5c", x - 7, yb - 15, 1, 6);
      // 有信到期還沒讀：紅旗子立起來＋露出一封信；沒有就放下
      let up = false; try { up = JSON.parse(localStorage.getItem("manor:letters") || "[]").some(l => !l.read && Date.now() >= new Date(l.open + "T" + (l.time || "06:00") + ":00").getTime()) } catch (e) {}
      if (up) { p("#4a2f1c", x + 8, yb - 22, 1, 8); p("#d8503c", x + 9, yb - 22, 4, 3); p("#fdf7ee", x - 5, yb - 4, 4, 3); p("#e8628f", x - 4, yb - 3, 1, 1) }
      else { p("#4a2f1c", x + 8, yb - 13, 6, 1); p("#d8503c", x + 12, yb - 15, 2, 2) }
    } else if (kind === "pier") {
      p("#7a4e2c", x - 18, yb - 6, 16, 4); for (let i = x - 18; i < x - 2; i += 3) p("#5a3a1c", i, yb - 6, 1, 4); p("#7a4e2c", x - 17, yb - 2, 1, 4); p("#7a4e2c", x - 4, yb - 2, 1, 4);
      p("#9a5a2c", x + 4, yb - 2, 12, 3); p("#c0803c", x + 5, yb - 3, 10, 1); p("#4a2f1c", x + 2, yb - 12, 1, 10); p("#4a2f1c", x + 2, yb - 12, 6, 1); p("#4a2f1c", x + 8, yb - 12, 1, 4);
    }
  }
  // 夢之雲在水面的影子（雲本身是首頁上會飄的小圖，見 drawDreamCloud）
  p(night ? "rgba(255,150,200,.22)" : "rgba(120,60,110,.14)", DREAM[0] - 5, DREAM[1] + 8, 11, 1); p(night ? "rgba(255,150,200,.14)" : "rgba(120,60,110,.09)", DREAM[0] - 7, DREAM[1] + 9, 15, 1);
  if (window.__mapAway) G.away = 1;
  if (G.away) { const [, , x, yb] = BUILDINGS[0]; p("#4a2f1c", x + 20, yb - 9, 1, 9); p("#4a2f1c", x + 17, yb - 14, 8, 6); p("#f6e7a8", x + 18, yb - 13, 6, 4); p("#c0503c", x + 19, yb - 12, 4, 1); p("#c0503c", x + 19, yb - 10, 3, 1) }
  const dk = night ? "rgba(10,10,40,.28)" : "rgba(40,30,60,.16)";
  for (const [, , x, yb, kind] of BUILDINGS) {
    if (kind === "house") { p(dk, x + 4, yb - 16, 9, 16); for (let i = 0; i < 9; i++) p(dk, x, yb - 17 - i, 15 - i, 1) }
    else if (kind === "glass") p(dk, x + 5, yb - 16, 7, 16);
    else if (kind === "tent") p(dk, x + 5, yb - 10, 8, 10);
    else if (kind === "laundry") { p(dk, x + 4, yb - 12, 6, 12); for (let i = 0; i < 7; i++) p(dk, x, yb - 13 - i, 12 - i, 1) }
    else if (kind === "farTower") p(dk, x + 1, yb - 19, 3, 19);
    else if (kind === "jar") { p(dk, x + 3, yb - 7, 5, 7); for (let i = 0; i < 6; i++) p(dk, x, yb - 21 - i, 10 - i, 1) }
    else if (kind === "mailbox") p(dk, x + 2, yb - 15, 5, 6);
  }
  if (tree) for (const [x, y] of [[8, 112], [120, 110], [52, 104], [8, 232], [128, 180], [6, 150], [126, 146]]) g.drawImage(tree, x - 10, y - 20, 20, 20);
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
// 12/18 夢之雲：粉紅雲飄在池塘上，點了進夢境頁。畫在 28×18 的小畫布，中心 (14,10)
export const DREAM = [118, 192];
export function drawDreamCloud(cv, night) {
  cv.width = 28; cv.height = 18; const g = cv.getContext("2d"), p = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h) };
  const cx = 14, cy = 10, o = night ? "#d07aa6" : "#c2668f", f = night ? "#ffc4dd" : "#ffd3e4", h = "#fff0f6";
  const ROWS = [[-2, -5, 5], [-6, -4, 5], [-3, -4, 8], [-8, -3, 17], [-9, -2, 19], [-9, -1, 19], [-9, 0, 19], [-8, 1, 17]];
  // 晚上的光暈跟著雲的形狀，往外一圈（不是方框）
  if (night) for (const [dx, dy, w] of ROWS) { p("#ff9cc840", cx + dx - 1, cy + dy - 1, w + 2, 1); p("#ff9cc840", cx + dx - 1, cy + dy + 1, w + 2, 1); p("#ff9cc840", cx + dx - 1, cy + dy, 1, 1); p("#ff9cc840", cx + dx + w, cy + dy, 1, 1) }
  for (const [dx, dy, w] of ROWS) p(o, cx + dx, cy + dy, w, 1);
  for (const [dx, dy, w] of [[-1, -4, 3], [-5, -3, 3], [-2, -3, 6], [-7, -2, 15], [-8, -1, 17], [-8, 0, 17], [-7, 1, 15]]) p(f, cx + dx, cy + dy, w, 1);
  p(h, cx - 6, cy - 2, 3, 1); p(h, cx - 1, cy - 3, 2, 1);
  p(night ? "#ffe680" : "#f6c945", cx + 2, cy - 2, 2, 3); p(f, cx + 3, cy - 2, 1, 2);
  if (night) for (const [dx, dy] of [[-12, -6], [12, -5], [-4, -9], [9, 4]]) p("#fff6c8", cx + dx, cy + dy, 1, 1);
}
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
