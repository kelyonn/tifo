/* ---------- From a picture to a card plan: real code, one line at a time ---------- */
const KEYS = 'abcdefghijklmnopqrstuvwxyzABCDEF';

/* Pick at most n colours that sit closest to the picture */
function palette(px, n) {
  const N = px.length, pts = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pts[i * 3] = px[i] >> 16; pts[i * 3 + 1] = px[i] >> 8 & 255; pts[i * 3 + 2] = px[i] & 255; }
  const uniq = new Map(); for (const c of px) uniq.set(c, (uniq.get(c) || 0) + 1);
  let cs; if (uniq.size <= n) cs = [...uniq.keys()].map(c => [c >> 16, c >> 8 & 255, c & 255]); else {
    let boxes = [Array.from({ length: N }, (_, i) => i)]; // median cut, then let the colours settle
    while (boxes.length < n) { let best = -1, bs = 0, ax = 0; boxes.forEach((b, k) => { if (b.length < 2) return; for (let a = 0; a < 3; a++) { let lo = 255, hi = 0; for (const i of b) { const v = pts[i * 3 + a]; if (v < lo) lo = v; if (v > hi) hi = v; } const s = (hi - lo) * Math.pow(b.length, .35); if (s > bs) bs = s, best = k, ax = a; } }); if (best < 0) break; const b = boxes[best].sort((p, q) => pts[p * 3 + ax] - pts[q * 3 + ax]), lo = pts[b[0] * 3 + ax], hi = pts[b[b.length - 1] * 3 + ax]; let cut = b.findIndex(i => pts[i * 3 + ax] > (lo + hi) / 2); cut = Math.max(1, Math.min(b.length - 1, Math.round((cut + b.length / 2) / 2))); boxes.splice(best, 1, b.slice(0, cut), b.slice(cut)); }
    cs = boxes.map(b => [0, 1, 2].map(a => b.reduce((s, i) => s + pts[i * 3 + a], 0) / b.length));
    for (let r = 0; r < 5; r++) { const s = cs.map(() => [0, 0, 0, 0]); for (let i = 0; i < N; i++) { let k = 0, d = 1e9; for (let j = 0; j < cs.length; j++) { const e = (pts[i * 3] - cs[j][0]) ** 2 + (pts[i * 3 + 1] - cs[j][1]) ** 2 * 1.4 + (pts[i * 3 + 2] - cs[j][2]) ** 2; if (e < d) d = e, k = j; } s[k][0] += pts[i * 3]; s[k][1] += pts[i * 3 + 1]; s[k][2] += pts[i * 3 + 2]; s[k][3]++; } cs = cs.map((c, j) => s[j][3] ? s[j].slice(0, 3).map(v => v / s[j][3]) : c); } }
  const idx = new Uint8Array(N), count = cs.map(() => 0); for (let i = 0; i < N; i++) { let k = 0, d = 1e9; for (let j = 0; j < cs.length; j++) { const e = (pts[i * 3] - cs[j][0]) ** 2 + (pts[i * 3 + 1] - cs[j][1]) ** 2 * 1.4 + (pts[i * 3 + 2] - cs[j][2]) ** 2; if (e < d) d = e, k = j; } idx[i] = k; count[k]++; }
  const order = cs.map((_, i) => i).filter(i => count[i]).sort((a, b) => count[b] - count[a]), back = []; order.forEach((o, i) => { back[o] = i; }); return { idx: idx.map(k => back[k]), colours: order.map(o => cs[o].map(v => Math.round(v))) };
}

/* Which seats a shape covers */
const seatsIn = { box: (x, y, w, h, W, H, f) => { for (let r = Math.max(0, y); r < Math.min(H, y + h); r++) for (let c = Math.max(0, x); c < Math.min(W, x + w); c++) f(r * W + c); }, oval: (x, y, a, b, W, H, f) => { for (let r = Math.max(0, y - b); r <= Math.min(H - 1, y + b); r++) { const s = Math.sqrt(1 - ((r - y) / (b + .4)) ** 2) * (a + .4); for (let c = Math.max(0, Math.ceil(x - s)); c <= Math.min(W - 1, x + s); c++) f(r * W + c); } } };

/* Write the program: big shapes first, then every row put right */
function planFor(px, W, H, title, many = 30) {
  const { idx, colours } = palette(px, many), N = W * H, now = new Uint8Array(N), n = colours.length, D = new Float32Array(n * n); // D: how wrong one card is for another
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) D[i * n + j] = Math.hypot(...colours[i].map((v, k) => v - colours[j][k]));
  let sd = 7; const rnd = m => { sd = sd * 48271 % 2147483647; return sd % 1e6 / 1e6 * m; }, shapes = [], hist = new Uint32Array(n);
  const score = q => { hist.fill(0); let was = 0, cnt = 0; seatsIn[q[0]](q[1], q[2], q[3], q[4], W, H, i => { hist[idx[i]]++; was += D[now[i] * n + idx[i]]; cnt++; }); if (cnt < 6) return [0, 0]; let best = 0, bc = 0; for (let c = 0; c < n; c++) { let e = 0; for (let k = 0; k < n; k++) if (hist[k]) e += hist[k] * D[c * n + k]; if (was - e > best) best = was - e, bc = c; } return [best, bc]; };
  for (let k = 0; k < 64; k++) { const big = Math.max(.07, .6 * (1 - k / 50)); let top = null, ts = 0, tc = 0;
    for (let i = 0; i < 90; i++) { const a = 2 + rnd(W * big) | 0, b = 2 + rnd(H * big) | 0, q = rnd(1) < .5 ? ['box', rnd(W) - a / 2 | 0, rnd(H) - b / 2 | 0, a, b] : ['oval', rnd(W) | 0, rnd(H) | 0, 1 + a / 2 | 0, 1 + b / 2 | 0], [s, c] = score(q); if (s > ts) top = q, ts = s, tc = c; }
    if (!top) continue; for (let i = 0; i < 110; i++) { const q = top.slice(), j = 1 + rnd(4) | 0; q[j] = Math.max(j > 2 ? 1 : -4, q[j] + Math.round((rnd(2) - 1) * (i < 50 ? 7 : 2))); const [s, c] = score(q); if (s > ts) top = q, ts = s, tc = c; }
    if (ts < 160) continue; seatsIn[top[0]](top[1], top[2], top[3], top[4], W, H, i => { now[i] = tc; }); shapes.push(`${top[0]}(${top.slice(1).join(', ')}, '${KEYS[tc]}');`); }
  const L = [], say = (text, k) => L.push({ text, k });
  say(`// ${title}`, .5); say(`const stand = tifo(${W}, ${H}); // ${N.toLocaleString('en-IN')} fans`, .6); say('const card = {', .3); for (let i = 0; i < n; i += 3) say('  ' + colours.slice(i, i + 3).map((c, j) => `${KEYS[i + j]}: '#${c.map(v => v.toString(16).padStart(2, '0')).join('')}'`).join(', ') + ',', .3); say('};', .3); say('', 0);
  say('// everyone starts with the same card', .5); say(`everyone('a');`, 2.2); say('', 0); say('// block it in, biggest shapes first', .5); shapes.forEach(s => say(s, 1)); say('', 0); say('// now put every row right, top to bottom', .5);
  for (let r = 0; r < H; r++) { let t = '', c = 0; while (c < W) { const i = r * W + c, same = now[i] === idx[i], k = idx[i]; let m = 1; while (c + m < W && (same ? now[i + m] === idx[i + m] : idx[i + m] === k && now[i + m] !== k)) m++; if (!(same && c + m === W)) t += (t ? ' ' : '') + (same ? '.' : KEYS[k]) + (m > 1 ? m : ''); c += m; } if (t) say(`row(${r}, '${t}');`, .55); }
  return { W, H, title, lines: L, colours, goal: idx };
}

/* What "Copy code" hands over: the same lines, plus a small stand to run them on */
const runtime = `function tifo(w, h, s = 8) {
  const c = document.body.appendChild(document.createElement('canvas')), g = c.getContext('2d');
  c.width = w * s; c.height = h * s;
  const show = (x, y, k) => { if (x >= 0 && y >= 0 && x < w && y < h) { g.fillStyle = card[k]; g.fillRect(x * s, y * s, s - 1, s - 1); } };
  window.everyone = k => box(0, 0, w, h, k);
  window.box = (x, y, a, b, k) => { for (let r = y; r < y + b; r++) for (let q = x; q < x + a; q++) show(q, r, k); };
  window.oval = (x, y, a, b, k) => { for (let r = y - b; r <= y + b; r++) { const e = Math.sqrt(1 - ((r - y) / (b + .4)) ** 2) * (a + .4); for (let q = Math.ceil(x - e); q <= x + e; q++) show(q, r, k); } };
  window.row = (r, cards) => { let q = 0; for (const [, k, n] of cards.matchAll(/([.a-zA-F])(\\d*)/g)) for (let i = +n || 1; i--; q++) if (k !== '.') show(q, r, k); };
  return c;
}`;
const exported = p => '<!DOCTYPE html>\n<meta charset="utf-8">\n<body style="background:#0a0f14">\n<script>\n' + runtime + '\n\n' + p.lines.map(l => l.text).join('\n') + '\n<\/script>\n';
