// 12/16 Amelie 的小人（晨釣樓梯那個）＋頭上泡泡。p(色, x, y) 畫一格；莊園、洗衣房、果園共用
const KID = ['...ooo...', '..ohhho..', '.ohhhhho.', '.ohsssho.', '.oseseso.', '..ossso..', '...ooo...', '..obbbo..', '.obbbbbo.', '.obbbbbo.', '..obbbo..', '..oo.oo..'];
const SLEEP = KID.slice(); SLEEP[4] = '.oslslso.';
const C = { o: '#0E1828', h: '#3a2a20', s: '#e8c7a8', e: '#0E1828', b: '#F2A65A', l: '#8a5a44' };
const BUB = ['.wwwwwwwww.', 'wwwwwwwwwww', 'wwwwwwwwwww', 'wwwwwwwwwww', 'wwwwwwwwwww', 'wwwwwwwwwww', 'wwwwwwwwwww', 'wwwwwwwwwww', '.wwwwwwwww.', '...ww......', '...w.......'];
export const SYM = {
  heart: [['.rr.rr.', 'rrrrrrr', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], { r: '#e8505b' }],
  zzz: [['kkkk...', '...k...', '..k....', '.k.....', 'kkkkkkk', '.....k.', '....kkk'], { k: '#3d6a85' }],
  bang: [['...r...', '..rrr..', '..rrr..', '..rrr..', '...r...', '.......', '...r...'], { r: '#d8433a' }],
  drop: [['...b...', '..bbb..', '.bbbbb.', '.bbbbb.', 'bbbbbbb', '.bbbbb.', '..bbb..'], { b: '#5aa8e0' }],
  star: [['...y...', '..yyy..', 'yyyyyyy', '.yyyyy.', '..yyy..', '.yy.yy.', 'yy...yy'], { y: '#e6b13e' }],
  note: [['...nnnn', '...n..n', '...n..n', '...n..n', '.nnn.nn', 'nnnn.nn', '.nn....'], { n: '#7a5ac8' }],
  q: [['.qqqq..', 'qq..qq.', '....qq.', '...qq..', '..qq...', '.......', '..qq...'], { q: '#3d6a85' }],
  sweat: [['b......', 'bb.....', 'bbb..b.', '.b..bbb', '.....b.', '.......', '.......'], { b: '#5aa8e0' }],
};
export const ME_W = 9, ME_H = 12;
const draw = (p, m, c, x0, y0, flip) => m.forEach((r, j) => [...r].forEach((ch, i) => { if (c[ch]) p(c[ch], x0 + (flip ? r.length - 1 - i : i), y0 + j) }));
// 小人左上角在 (x, y)；bub＝泡泡符號；side：泡泡在頭上 "up"（預設）、右邊 "r"、左邊 "l"
export function drawMe(p, x, y, { sleep = false, bub = null, side = "up" } = {}) {
  draw(p, sleep ? SLEEP : KID, C, x, y);
  if (!bub || !SYM[bub]) return;
  const flip = side === "l", bx = side === "r" ? x + 7 : side === "l" ? x - 9 : x + 3, by = side === "up" ? y - 12 : y + 1;
  const O = { o: '#22384a' };
  const B2 = side === "up" ? BUB : BUB.slice(0, 9), ob2 = B2.map(r => r.replace(/w/g, 'o'));
  draw(p, ob2, O, bx - 1, by, flip); draw(p, ob2, O, bx + 1, by, flip); draw(p, ob2, O, bx, by - 1, flip);
  draw(p, B2, { w: '#fdf7ee' }, bx, by, flip); draw(p, SYM[bub][0], SYM[bub][1], bx + 2, by + 1);
}
