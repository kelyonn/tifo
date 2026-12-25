/* ---------- A week of moving pixel pictures, 96 x 60, drawn by code ---------- */
const PW = 96, PH = 60; let B = new Uint32Array(PW * PH);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const P = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < PW && y < PH) B[y * PW + x] = c; };
const G_ = (x, y) => B[Math.max(0, Math.min(PH - 1, y | 0)) * PW + Math.max(0, Math.min(PW - 1, x | 0))];
const R = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c); };
const E = (cx, cy, a, b, c) => { for (let y = Math.floor(cy - b); y <= cy + b; y++) for (let x = Math.floor(cx - a); x <= cx + a; x++) if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1) P(x, y, typeof c === 'function' ? c(x, y) : c); };
const L = (x0, y0, x1, y1, c, w = 1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (w <= 1) P(Math.round(x), Math.round(y), c); else E(x, y, w / 2, w / 2, c); } };
const T = (pts, c) => { const ys = pts.map(p => p[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) { const xs = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if ((p[1] <= y) !== (q[1] <= y)) xs.push(p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }); xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) P(x, y, c); } };
const sky = (y0, y1, cs) => { for (let y = y0; y < y1; y++) for (let x = 0; x < PW; x++) { const f = (y - y0) / (y1 - y0) * (cs.length - 1), i = Math.min(cs.length - 2, f | 0); P(x, y, f - i > (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16 ? cs[i + 1] : cs[i]); } };
const rn = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const { sin, cos, abs, floor, PI, min, max, hypot, atan2, round } = Math;

const DAYS = [
  { name: 'Night swim', draw(t) {
    sky(0, 38, [0x0b1240, 0x1d1f68, 0x4a2c86, 0x9a3f8f, 0xe8688f]);
    for (let i = 0; i < 46; i++) if (sin(t * 2 + i * 2.3) > -.6) P(rn(i) * PW, rn(i + 50) * 26, i % 4 ? 0xb9b6f0 : 0xffffff);
    E(70, 17, 10, 10, 0xffe9c4); E(67, 14, 2.4, 2, 0xf3cfa4); E(73, 20, 3, 2, 0xf3cfa4); E(74, 13, 1.4, 1.2, 0xf3cfa4);
    const k = (t % 6) / 6, a = k * 1.25 - .12, x = 14 + a * 58, y = 47 - 38 * sin(max(0, min(1, a)) * PI), th = -cos(max(0, min(1, a)) * PI) * 1.05, c = cos(th), s = sin(th);
    if (a > 0 && a < 1) for (let j = -26; j < 27; j++) for (let i = -26; i < 27; i++) {
      const u = i * c + j * s, v = -i * s + j * c, h = u > -16 && u < 17 ? 7.4 * Math.pow(max(0, cos((u - 5) / 23 * PI / 2)), .75) * (u < -4 ? 1 - (-4 - u) / 17 : 1) : 0;
      if (abs(v) < h) P(x + i, y + j, v > h * .28 && u > -6 ? ((v | 0) % 2 ? 0xdfe8f5 : 0xa9bfdd) : v < -h * .55 ? 0x5b8fc9 : 0x2f5fa6);
      if (u <= -14 && u > -22 && abs(v) < (-13 - u) * .95 && abs(v) > (-17 - u) * .9) P(x + i, y + j, 0x274f90);
      if (u > 0 && u < 8 && v > 4 && v < 4 + u && v < 12) P(x + i, y + j, 0x1f4382);
      if (abs(u - 13) < .8 && abs(v - .5) < .8) P(x + i, y + j, 0x0a1030);
    }
    for (let y2 = 38; y2 < PH; y2++) for (let x2 = 0; x2 < PW; x2++) { const w = sin(x2 * .35 + y2 * 1.7 + t * 2.2) + sin(x2 * .13 - t * 1.4 + y2 * .8), near = (y2 - 38) / 22; let q = w > 1.1 - near * .4 ? 0x4b6bd0 : w > .2 ? 0x27409c : 0x182a72; if (abs(x2 - 70) < 3 + near * 9 && w > -.2) q = 0xffd9b0; P(x2, y2, q); }
    for (const [at, px] of [[.1, 14], [.9, 72]]) { const d = (k - at) * 6; if (d > -.1 && d < 1.3) for (let i = 0; i < 34; i++) { const vx = (rn(i) - .5) * 26, vy = 12 + rn(i + 9) * 22; P(px + vx * d, 42 - vy * d + 24 * d * d, i % 3 ? 0xffffff : 0xa9c4ff); } }
  } },
  { name: 'Side B', draw(t) {
    R(0, 0, PW, PH, 0xe8542f); for (let y = 0; y < PH; y += 6) R(0, y, PW, 1, 0xd9472a);
    R(3, 3, 90, 54, 0xffe2b0); R(3, 55, 90, 2, 0xd9a566); R(91, 3, 2, 54, 0xe7bd80);
    const a = t * 3.4; E(38, 30, 26.5, 26.5, 0x8c5a3a); E(38, 30, 25, 25, (x, y) => { const d = hypot(x - 38, y - 30), g = atan2(y - 30, x - 38), h = abs(((g * 2 / PI + 8.4) % 2) - 1); return h < .13 && d > 10 ? (d % 2 < 1 ? 0x7d6f9a : 0x54486f) : d % 3 < 1 ? 0x2d2440 : 0x191226; });
    E(38, 30, 9, 9, (x, y) => ((atan2(y - 30, x - 38) - a) % (PI * 2) + PI * 4) % (PI * 2) < PI ? 0x18a99a : 0xffc93c); E(38, 30, 4, 4, 0xfff4da); P(38 + cos(a) * 6.5, 30 + sin(a) * 6.5, 0x191226); E(38, 30, 1.2, 1.2, 0x191226);
    E(80, 12, 6, 6, 0xb98350); E(80, 12, 4, 4, 0xf7f3ea); const n = sin(t * .5) * 2; L(80, 12, 77, 34, 0x74665f, 2); L(77, 34, 59 + n, 42, 0x74665f, 2); R(56 + n, 40, 5, 5, 0x2d2440);
    for (let i = 0; i < 5; i++) { const h = 3 + abs(sin(t * (3 + i * .7) + i * 1.9)) * 11; for (let j = 0; j < 14; j++) R(70 + i * 4, 52 - j, 3, 1, j < h ? (j > 10 ? 0xe8542f : j > 6 ? 0xffc93c : 0x18a99a) : 0xe7c48d); }
    E(8, 8, 2, 2, 0xe8542f); E(8, 51, 2, 2, 0x18a99a);
  } },
  { name: 'Overhead', draw(t) {
    sky(0, 44, [0x2a0f4f, 0x7a1f6a, 0xe0455a, 0xff9340, 0xffd36a]); E(30, 38, 13, 13, 0xfff0b0);
    for (let x = 0; x < PW; x++) { const h = 38 - 3 * rn(x >> 1) - (sin(t * 6 + x * .5) > .7 ? 1 : 0); R(x, h, 1, 46 - h, 0x3a1248); if (rn(x * 3 + floor(t * 3)) > .94) P(x, h + 3, 0xffffff); }
    R(0, 45, PW, 15, 0x1f9a55); for (let i = 0; i < 6; i++) R(i * 18, 45, 9, 15, 0x27ab60); R(0, 46, PW, 1, 0xd9ffe6);
    for (let y = 16; y < 50; y += 3) L(78, y, 95, y - 3, 0xd9c5e0); for (let x = 78; x < 96; x += 3) L(x, 16 - (x - 78) / 6, x, 50, 0xd9c5e0); R(76, 14, 2, 38, 0xffffff); L(76, 14, 95, 10, 0xffffff, 2);
    const k = (t % 3.6) / 3.6, m = min(1, max(0, (k - .1) / .42)), up = sin(min(1, max(0, (k - .05) / .75)) * PI), sm = m * m * (3 - 2 * m), hx = 40, hy = 44 - up * 20, turn = -sm * 2.0 + (k > .75 ? 0 : 0), J = (ang, len, ox, oy) => [ox + cos(ang + turn) * len, oy + sin(ang + turn) * len];
    const show = k < .82 ? 1 : 0, hp = [hx, hy], sh = J(-PI / 2, 10, ...hp), hd = J(-PI / 2, 14.5, ...hp), kick = sin(min(1, m * 1.2) * PI) * 1.2;
    if (show) { const k1 = J(PI / 2 - .3 - kick, 7, ...hp), f1 = J(PI / 2 - .3 - kick * 1.25, 14, ...hp), k2 = J(PI / 2 + .5 - m * .3, 6, ...hp), f2 = J(PI / 2 + 1.1 - m * .2, 11, ...hp);
      L(...hp, ...k2, 0x8a4a2c, 3); L(...k2, ...f2, 0xffffff, 3); L(...sh, ...J(-PI / 2 + 1.9, 10, ...sh), 0x8a4a2c, 2.4); L(...hp, ...sh, 0x1649c7, 6); L(...hp, ...J(-PI / 2, 3, ...hp), 0xffffff, 6); L(...sh, ...J(-PI / 2 - 1.8, 10, ...sh), 0x8a4a2c, 2.4); L(...hp, ...k1, 0x8a4a2c, 3.4); L(...k1, ...f1, 0xffffff, 3); E(...f1, 2, 2, 0xffe14a); E(...hd, 3.2, 3.2, 0x8a4a2c); E(hd[0] - 1, hd[1] - 1, 3, 2, 0x1a0d18); }
    else { L(36, 48, 44, 49, 0x1649c7, 5); E(32, 47, 3, 3, 0x8a4a2c); L(45, 49, 54, 49, 0xffffff, 3); }
    const hit = .42, b = k < hit ? [12 + 38 * k / hit, 24 - 14 * sin(k / hit * PI) - 6 * k / hit] : [50 + min(1, (k - hit) / .16) * 36, 16 + min(1, (k - hit) / .16) * 10 + max(0, k - .6) * 60];
    if (k > hit && k < .62) for (let i = 1; i < 7; i++) P(b[0] - i * 3, b[1] - i * .8, 0xffffff); E(b[0], min(48, b[1]), 2.4, 2.4, 0xffffff); P(b[0], min(48, b[1]), 0x222222); P(b[0] + 1, min(48, b[1]) - 1, 0x222222);
  } },
  { name: 'Lift-off', draw(t) {
    sky(0, 50, [0x071b3a, 0x0f4a63, 0x2a9d8f, 0xf2c46d, 0xf08a4b]); for (let i = 0; i < 22; i++) P(rn(i + 5) * PW, rn(i + 80) * 20, 0xe8fff6);
    T([[0, 50], [14, 38], [26, 44], [40, 34], [58, 46], [74, 36], [96, 47], [96, 60], [0, 60]], 0x8a3b4a); T([[0, 52], [20, 45], [50, 50], [80, 44], [96, 50], [96, 60], [0, 60]], 0x5a2440); R(0, 52, PW, 8, 0x35172f);
    const k = (t % 7) / 7, go = max(0, k - .16), y = 30 - go * go * 130, x = 50 + (go < .02 && k > .05 ? round(sin(t * 40)) : 0);
    R(38, 22, 2, 32, 0x1f0f22); for (let i = 0; i < 6; i++) L(38, 24 + i * 5, 44, 27 + i * 5, 0x1f0f22); R(38, 30, 6, 1, 0x1f0f22);
    if (k > .06) { const f = 7 + 5 * abs(sin(t * 23)) + go * 12; for (let j = 0; j < f; j++) { const w = max(0, 3.4 * (1 - j / f)); R(x - w, y + 21 + j, w * 2 + 1, 1, j < f * .35 ? 0xffffff : j < f * .7 ? 0xffd34d : 0xff6b2e); }
      for (let i = 0; i < 46; i++) { const b = (rn(i) + k * 1.1) % 1, side = i % 2 ? 1 : -1, px = x + side * b * (14 + rn(i + 7) * 34) * min(1, k * 3), r = (2 + b * 6) * min(1, k * 5) * (k > .85 ? (1 - k) / .15 : 1); if (r > .6) { E(px, 54 - r * .5 - rn(i + 3) * 4 * b, r, r * .8, i % 3 ? 0xffe6cf : 0xf0b38f); } }
      for (let i = 0; i < 14; i++) { const py = y + 26 + i * 5; if (py < 50) E(x + sin(i * 2 + t) * 1.5, py, 1.8 + i * .22, 2.4, i % 2 ? 0xffe6cf : 0xf3c7a4); } }
    T([[x - 7, y + 20], [x - 4, y + 11], [x - 4, y + 20]], 0xe0453a); T([[x + 7, y + 20], [x + 4, y + 11], [x + 4, y + 20]], 0xe0453a); R(x - 3, y + 2, 7, 18, 0xf6f1e4); R(x + 2, y + 2, 2, 18, 0xc9c0b8); T([[x - 4, y + 3], [x, y - 7], [x + 4, y + 3]], 0xe0453a); E(x, y + 7, 2, 2, 0x2a9d8f); P(x - 1, y + 6, 0xd9fff6); R(x - 3, y + 14, 7, 1, 0xe0453a); R(x - 2, y + 20, 5, 2, 0x4a3a44);
  } },
  { name: 'In the tall grass', draw(t) {
    sky(0, PH, [0x0d3b2e, 0x14573c, 0x0a2c27]); for (let i = 0; i < 30; i++) { const x = rn(i) * PW, y = rn(i + 40) * 34; if (sin(t + i * 2) > .3) P(x, y, 0xd8f26a); }
    const by = sin(t * 1.4) * .8, cx = 48, cy = 33 + by, tw = sin(t * 1.1) > .93 ? 1 : 0;
    for (const s of [-1, 1]) { E(cx + s * 18, cy - 18 - (s > 0 ? tw : 0), 7, 7, 0xe07a1f); E(cx + s * 18, cy - 17, 4, 4, 0xffd9b8); }
    E(cx, cy, 25, 21, 0xf08c24); E(cx, cy + 3, 27, 14, 0xf08c24);
    for (const s of [-1, 1]) { E(cx + s * 19, cy + 6, 8, 7, 0xfff0d6); E(cx + s * 9, cy - 10, 6, 4, 0xfff0d6);
      for (const [a, b, c, d] of [[25, -4, 18, -1], [26, 1, 19, 3], [23, 12, 17, 9], [20, -12, 15, -7], [9, -20, 7, -14]]) L(cx + s * a, cy + b, cx + s * c, cy + d, 0x2a1420, 2); }
    for (const [x, y] of [[0, -20], [-4, -18], [4, -18]]) L(cx + x, cy + y, cx + x * .5, cy + y + 6, 0x2a1420, 2);
    const shut = t % 4.2 < .16, lk = sin(t * .7) * 1.8; for (const s of [-1, 1]) { const ex = cx + s * 10; if (shut) R(ex - 4, cy - 4, 9, 1, 0x2a1420); else { E(ex, cy - 4, 5, 4, 0x2a1420); E(ex, cy - 4, 4, 3.2, 0xd9f24a); E(ex + lk, cy - 4, 1.5, 2.6, 0x10210f); P(ex + lk - 1, cy - 6, 0xffffff); } }
    E(cx - 6, cy + 10, 7.4, 5.6, 0xfff0d6); E(cx + 6, cy + 10, 7.4, 5.6, 0xfff0d6); T([[cx - 5, cy + 3], [cx + 5, cy + 3], [cx, cy + 9]], 0xe8506a); L(cx, cy + 8, cx, cy + 12, 0x2a1420); L(cx, cy + 12, cx - 5, cy + 14, 0x2a1420); L(cx, cy + 12, cx + 5, cy + 14, 0x2a1420); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) P(cx + s * (8 + i * 2), cy + 9 + (i % 2) * 2, 0x2a1420);
    for (let i = 0; i < 74; i++) { const x = i * 1.36 - 2, h = 9 + rn(i) * 22 * (abs(x - 48) > 27 ? 1.5 : .62), b = sin(t * 1.5 + x * .12) * 3; L(x, 60, x + b * .4, 60 - h * .6, [0x1f7a45, 0x2fa055, 0x135a38][i % 3], 2); L(x + b * .4, 60 - h * .6, x + b, 60 - h, [0x2fa055, 0x7fd06a, 0x1f7a45][i % 3]); }
  } },
  { name: 'Slow morning', draw(t) {
    sky(0, 46, [0x6fc3e8, 0xa9dff0, 0xfff0cf, 0xffd3a8]); E(18, 34, 9, 9, 0xfffbe6);
    for (let i = 0; i < 4; i++) { const x = (rn(i) * 130 + t * (1 + i * .5)) % 124 - 14, y = 7 + i * 7; for (const [a, b, r] of [[0, 0, 4], [5, -1, 5], [11, 0, 4]]) E(x + a, y + b, r, r * .5, 0xffffff); }
    for (let x = 0; x < PW; x++) { const a = 40 + 5 * sin(x * .07) + 2 * sin(x * .19), b = 46 + 4 * sin(x * .05 + 2), c = 52 + 3 * sin(x * .08 + 4); R(x, a, 1, 60 - a, 0x8fc7b5); R(x, b, 1, 60 - b, 0x4fa58a); R(x, c, 1, 60 - c, 0x226f63); if (rn(x) > .7) R(x, c - 2, 1, 2, 0x226f63); }
    for (let y = 47; y < 60; y++) { const x = 60 + 9 * sin(y * .35) + (y - 47) * .8; R(x, y, 2 + (y - 46) * .5, 1, sin(t * 3 + y) > .6 ? 0xffffff : 0xbfeaf5); }
    const bal = (x, y, r, c1, c2, c3) => { for (let j = -r; j <= r * 1.3; j++) { const w = j < 0 ? Math.sqrt(max(0, r * r - j * j)) : r * (1 - (j / (r * 1.3)) ** 2 * .74); for (let i = -w; i <= w; i++) { const q = floor((i / max(w, .1) + 1) * 3.49); P(x + i, y + j, [c1, c2, c1, c3, c1, c2, c1][q]); } } R(x - r * .25, y + r * 1.3, r * .5 + 1, 1, c3); L(x - r * .25, y + r * 1.3, x - r * .16, y + r * 1.3 + 3, 0x6b4a34); L(x + r * .25, y + r * 1.3, x + r * .16, y + r * 1.3 + 3, 0x6b4a34); R(x - r * .18, y + r * 1.3 + 3, r * .36 + 1, max(2, r * .25), 0x8a5a35); if (sin(t * 2 + x) > .5) P(x, y + r * 1.3 + 1, 0xffd34d); };
    bal(82, 14 + sin(t * .5) * 2, 5, 0x3b6fd1, 0xffffff, 0x264d9e); bal(27, 17 + sin(t * .6 + 2) * 2, 7, 0xf2b632, 0xe5572f, 0xfff1cc); bal(54, 19 + sin(t * .45 + 1) * 3, 13, 0xe23b4e, 0xffe9d2, 0xf28a2e);
    for (let i = 0; i < 5; i++) { const x = (t * 6 + i * 6) % 130 - 10, y = 30 + i % 3 * 2 + sin(t + i) * 2, w = sin(t * 9 + i) > 0 ? -1 : 1; P(x, y, 0x31424f); P(x - 1, y + w, 0x31424f); P(x + 1, y + w, 0x31424f); }
  } },
  { name: 'Rain check', draw(t) {
    sky(0, 40, [0x140b2e, 0x2a1450, 0x4b1d6b]); for (let i = 0; i < 9; i++) { const h = 16 + rn(i) * 24, x = i * 12 - 4; R(x, 42 - h, 11, h, i % 2 ? 0x1c1038 : 0x241548); for (let j = 0; j < 14; j++) if (rn(i * 20 + j + (rn(j + i) > .9 ? floor(t) : 0)) > .5) R(x + 2 + (j % 3) * 3, 44 - h + floor(j / 3) * 5, 1, 2, [0xffd27a, 0xff9e5e, 0x6de0d2][j % 3]); }
    const on = sin(t * 11) > -.93; R(8, 10, 8, 20, 0x0d0720); if (on) { R(9, 11, 6, 1, 0xff3d8b); R(9, 28, 6, 1, 0xff3d8b); R(9, 11, 1, 18, 0xff3d8b); R(14, 11, 1, 18, 0xff3d8b); E(12, 16, 1.6, 1.6, 0xffe14a); R(11, 20, 3, 1, 0x38e8d8); R(11, 23, 3, 1, 0x38e8d8); }
    R(76, 6, 14, 9, 0x0d0720); E(83, 10, 3.4, 3, 0x38e8d8); E(83, 9, 3.4, 2.4, 0x0d0720); R(79, 12, 9, 1, 0xff3d8b);
    R(0, 42, PW, 5, 0x35205c); R(0, 42, PW, 1, 0x52337f); R(20, 26, 22, 16, 0xffb84d); R(20, 26, 22, 3, 0xe23b4e); for (let i = 0; i < 6; i++) R(20 + i * 4, 26, 2, 4, 0xfff0d6); E(27, 35, 2.2, 2.2, 0x5a2a20); R(24, 37, 6, 5, 0x5a2a20); E(36, 36, 2, 2, 0x3a1a24); R(34, 38, 5, 4, 0x3a1a24);
    const x = 66 + sin(t * .4) * 5, st = sin(t * 5) * 2.4, y = 24 + abs(sin(t * 5)) * -.8; R(x - 3, y + 6, 7, 11, 0x24407a); E(x + .5, y + 4, 2.4, 2.6, 0xc98a62); R(x - 1, y + 1, 4, 2, 0x1a1024); L(x, y + 17, x - st, y + 23, 0x161029, 2.4); L(x + 1, y + 17, x + 1 + st, y + 23, 0x161029, 2.4); E(x, y + 1, 13, 9, (a, b) => b > y ? G_(a, b) : (floor((a - x + 13) / 5.4) % 2 ? 0xff4f5e : 0xe02f4b)); R(x, y - 9, 1, 14, 0xffd9d0); 
    const cp = B.slice(); for (let yy = 47; yy < PH; yy++) for (let xx = 0; xx < PW; xx++) { const s = cp[max(0, floor(46 - (yy - 46) * 1.7)) * PW + max(0, min(PW - 1, xx + round(sin(yy * 1.3 + t * 3) * (yy - 45) * .22)))]; P(xx, yy, ((s >> 1) & 0x7f7f7f) + 0x05040f); } R(0, 46, PW, 1, 0x120a26);
    for (let i = 0; i < 60; i++) { const v = 45 + rn(i) * 30, ry = (rn(i + 60) * 60 + t * v) % 62, rx = rn(i + 120) * 104 - ry * .12; P(rx, ry, 0x9fb4e8); P(rx, ry - 1, 0x6f83c4); if (ry > 56 && i % 3 === 0) { P(rx - 1, 55, 0xcfe0ff); P(rx + 1, 55, 0xcfe0ff); } }
  } },
];
const frames = new Map(); // one shared picture per day and tick
const frameOf = (d, t) => { const k = floor(t * 12), c = frames.get(d); if (c && c.k === k) return c.b; B = new Uint32Array(PW * PH); DAYS[d].draw(k / 12 + 1.4); frames.set(d, { k, b: B }); return B; };
const cssMap = new Map(), css = c => { let s = cssMap.get(c); if (!s) { if (cssMap.size > 20000) cssMap.clear(); cssMap.set(c, s = '#' + c.toString(16).padStart(6, '0')); } return s; };
const thumb = (d, x0 = 0, w = PW) => { const c = document.createElement('canvas'); c.width = w; c.height = PH; const x = c.getContext('2d'), i = x.createImageData(w, PH), b = frameOf(d, [2.1, 0, .1, 1.8, 0, 0, 0][d]); for (let y = 0; y < PH; y++) for (let q = 0; q < w; q++) { const v = b[y * PW + q + x0], o = (y * w + q) * 4; i.data[o] = v >> 16; i.data[o + 1] = v >> 8 & 255; i.data[o + 2] = v & 255; i.data[o + 3] = 255; } x.putImageData(i, 0, 0); frames.delete(d); return c; };
