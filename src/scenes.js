/* Still scenes, painted small by code: two redrawn paintings and a handful of originals */
const PAINT = (() => {
/* ---------- Paint helpers that the pieces call ---------- */
const W = 1600, H = 900, S = 0.5, UW = W * S, UH = H * S;
var flow, swirls, stars, moon, body, m;            // shared between the steps of one piece
let seedNow = 1, motion, extras, G, pixels, before;
const rnd = (a, b) => {
  seedNow = (seedNow * 48271) % 2147483647;
  const r = (seedNow - 1) / 2147483646;
  return a === undefined ? r : b === undefined ? r * a : a + r * (b - a);
};
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y = 0) => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
};
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v + (q[i] - v) * t)); };
const disc = (x, y, r, c) => { G.fillStyle = c; G.beginPath(); G.arc(x, y, Math.max(0.1, r), 0, 7); G.fill(); };
const oval = (x, y, a, b, c) => { G.fillStyle = c; G.beginPath(); G.ellipse(x, y, a, b, 0, 0, 7); G.fill(); };
const box = (x, y, w, h, c) => { G.fillStyle = c; G.fillRect(x, y, w, h); };
const frame = (x, y, w, h, t, c) => { G.strokeStyle = c; G.lineWidth = t; G.strokeRect(x, y, w, h); };
const shape = (pts, c) => { G.fillStyle = c; G.beginPath(); pts.forEach(p => G.lineTo(...p)); G.closePath(); G.fill(); };
const line = (pts, w, c) => {
  G.strokeStyle = c; G.lineWidth = w; G.lineCap = 'round'; G.beginPath(); G.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) G.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  G.lineTo(...pts[pts.length - 1]); G.stroke();
};
const glow = (x, y, r, c, a) => {
  const p = rgb(c), s = G.createRadialGradient(x, y, 0, x, y, r);
  for (let i = 0; i <= 8; i++) s.addColorStop(i / 8, `rgba(${p},${a * (1 - i / 8) ** 2})`);
  G.fillStyle = s; G.fillRect(x - r, y - r, r * 2, r * 2);
};
const ring = (x, y, r, t, c) => { // a broken ring of dabs
  G.strokeStyle = c; G.lineWidth = t; G.setLineDash([r * 0.38 + 6, 7]); G.lineDashOffset = rnd(50);
  G.beginPath(); G.arc(x, y, r, 0, 6.29); G.stroke(); G.setLineDash([]);
};
const ridge = (y, amp, len, seed, c, rough = 0.25) => {
  G.fillStyle = c; G.beginPath(); G.moveTo(-20, H + 20);
  for (let x = -20; x <= W + 20; x += 8) G.lineTo(x, y - amp * (2 * noise(x / len + seed * 7.3, seed) - 1) - amp * rough * noise(x / 40, seed));
  G.lineTo(W + 20, H + 20); G.fill();
};
const jagged = (y, amp, seed, c, snow) => {
  const top = x => y + amp * 0.5 - amp * (1.15 * noise(x / 210 + seed, seed) + 0.32 * noise(x / 52, seed) + 0.1 * noise(x / 15, seed));
  G.fillStyle = c; G.beginPath(); G.moveTo(-20, H + 20);
  for (let x = -20; x <= W + 20; x += 5) G.lineTo(x, top(x));
  G.lineTo(W + 20, H + 20); G.fill();
  for (let x = 0; x < W; x += 5) { const t = top(x), d = y - 12 - t; if (d > 0) { G.fillStyle = snow; G.globalAlpha = 0.85; G.fillRect(x, t, 5, d * (0.35 + 0.75 * noise(x / 13, seed))); G.globalAlpha = 1; } }
};
const curve = pts => { // smooth closed path through the points
  const p = new Path2D(); p.moveTo(...pts[0]);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
    p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  p.closePath(); return p;
};
const mirror = (y, a) => {
  const c = document.createElement('canvas'); c.width = UW; c.height = UH; c.getContext('2d').drawImage(G.canvas, 0, 0);
  box(0, y, W, H - y, '#05070c'); G.save(); G.globalAlpha = a; G.translate(0, y); G.scale(1, -1);
  for (let k = 0; k < (H - y) / 5; k++) G.drawImage(c, 0, (y - k * 5 * 1.6 - 8) * S, UW, 8 * S, 5 * Math.sin(k * 0.9) * (1 + k / 14), -(k + 1) * 5, W, 5.5);
  G.restore();
};
const drift = v => { motion.drift = v; }, sway = v => { motion.sway = v; };
const letters = (n, f) => { for (let i = 0; i < n; i++) extras.push(f(i)); };

/* ---------- What a look can ask about the hidden painting ---------- */
const at = (x, y) => (Math.max(0, Math.min(UH - 1, y * S | 0)) * UW + Math.max(0, Math.min(UW - 1, x * S | 0))) * 4;
const colour = (x, y) => { const i = at(x, y); return [pixels[i], pixels[i + 1], pixels[i + 2]]; };
const fresh = (x, y) => { // did this step change this spot?
  if (x < 0 || y < 0 || x >= W || y >= H) return false;
  if (!before) return true;
  const i = at(x, y); return Math.abs(pixels[i] - before[i]) + Math.abs(pixels[i + 1] - before[i + 1]) + Math.abs(pixels[i + 2] - before[i + 2]) > 14;
};
const bright = c => (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
const gap = (a, b) => Math.abs(pixels[a] - pixels[b]) + Math.abs(pixels[a + 1] - pixels[b + 1]) + Math.abs(pixels[a + 2] - pixels[b + 2]);
const detail = (x, y) => Math.min(1, Math.max(gap(at(x - 5, y), at(x + 5, y)), gap(at(x, y - 5), at(x, y + 5))) / 260);
const slope = (x, y) => {
  const dx = gap(at(x - 5, y), at(x + 5, y)), dy = gap(at(x, y - 5), at(x, y + 5));
  if (dx > dy * 2) return 0; if (dy > dx * 2) return 2;
  return gap(at(x - 5, y - 5), at(x + 5, y + 5)) > gap(at(x + 5, y - 5), at(x - 5, y + 5)) ? 1 : 3;
};
const shade = (c, d) => c.map(v => Math.max(0, Math.min(255, v + d)));
const lift = (c, t) => { const k = Math.max(...c, 40); return c.map(v => v + (v * 235 / k - v) * t); };
const alike = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 95;
const even = (x, y, r) => { const c = colour(x, y); return [[r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => alike(c, colour(x + a, y + b)) && (!before || fresh(x + a, y + b))); };
const nearest = (c, list) => { let b, d = 1e9; for (const h of list) { const p = rgb(h), e = (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2 + (c[2] - p[2]) ** 2; if (e < d) d = e, b = h; } return b; };


const under = document.createElement('canvas'); under.width = UW; under.height = UH;
/* ---------- The pieces. Every function below is shown in the code panel and is the one that runs. ----------
   g is a hidden canvas, 1600 x 900. Whatever a step paints on it, the look then covers in letters.          */

const STARRY = {
  id: 'starry', title: 'The Starry Night', by: 'after Vincent van Gogh, 1889', look: 'oil', focus: 0.24,
  steps: [
    function wind(g) {
      // two great swirls in the middle, one on the right, a moon, and eleven stars
      swirls = [[690, 330, 175, 1.5], [945, 430, 100, -1.3], [1410, 420, 120, 1.2]];
      stars = [[95, 95, 40], [265, 60, 30], [330, 235, 34], [505, 90, 36], [150, 330, 32], [430, 400, 26],
               [745, 75, 28], [1300, 110, 38], [1235, 330, 30], [545, 545, 48], [1500, 250, 34]];
      moon = [980, 150, 68];
      // every letter in the sky leans the way this wind blows
      flow = (x, y) => {
        let u = 1, v = 0.35 * Math.sin(x / 210 + y / 300);
        for (const [cx, cy, r, spin] of [...swirls, ...[...stars, moon].map(([a, b, c]) => [a, b, c * 1.9, 1.6])]) {
          const k = 5 * spin * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r));
          u -= k * (y - cy) / r;
          v += k * (x - cx) / r;
        }
        return Math.atan2(v, u);
      };
    },
    function sky(g) {
      const s = g.createLinearGradient(0, 0, 0, 660);
      s.addColorStop(0, '#142a6b');
      s.addColorStop(0.5, '#2c5fae');
      s.addColorStop(1, '#9cc0b0');
      g.fillStyle = s;
      g.fillRect(0, 0, W, H);
      // 3,200 loose strokes, each one carried along by the wind
      const paint = ['#0f2260', '#1b3f8f', '#3c78c4', '#6fa6d6', '#b9d6d2', '#e9e3a6'];
      for (let i = 0; i < 3200; i++) {
        let x = rnd(W), y = rnd(700);
        const near = swirls.some(([a, b, r]) => Math.hypot(x - a, y - b) < r * 1.25);
        g.strokeStyle = paint[Math.floor(near ? rnd(1, 6) : rnd() ** 1.5 * 5)];
        g.lineWidth = rnd(3, 8);
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 9; k++) g.lineTo(x += 9 * Math.cos(flow(x, y)), y += 9 * Math.sin(flow(x, y)));
        g.stroke();
      }
      drift(26);
    },
    function starlight(g) {
      for (const [x, y, r] of stars) {
        glow(x, y, r * 2.5, '#8fc0c8', 0.75);
        for (let k = 5; k > 0; k--) ring(x, y, r * k * 0.36, r * 0.17, k % 2 ? '#f4e27a' : '#cfe3b4');
        disc(x, y, r * 0.42, '#fff6c9');
      }
      drift(8);
    },
    function moonlight(g) {
      const [x, y, r] = moon;
      glow(x, y, r * 2.7, '#e8d36a', 0.9);
      for (let k = 6; k > 2; k--) ring(x, y, r * k * 0.36, 11, k % 2 ? '#f6d04d' : '#e9e6a0');
      disc(x, y, r * 0.72, '#f59a1b');
      disc(x - 24, y - 12, r * 0.5, '#f2dc77');
      drift(8);
    },
    function hills(g) {
      const blues = ['#7fa9c4', '#3f6fae', '#274f93', '#1b3a78', '#142c5e'];
      blues.forEach((c, i) => ridge(530 + i * 46, 74 - i * 8, 300 + i * 40, i * 7 + 3, c));
      // letters roll down the slopes
      flow = (x, y) => 0.55 * Math.cos(x / 95 + y / 60) - 0.12;
    },
    function village(g) {
      ridge(748, 14, 260, 9, '#17315f');
      for (let i = 0; i < 26; i++) {
        const x = 520 + i * 41 + rnd(-10, 10), y = 776 + rnd(-14, 44), w = rnd(34, 56), h = rnd(24, 40);
        box(x, y, w, h, ['#2f4f86', '#4b6b8f', '#24407a', '#6d7f7c'][i % 4]);
        shape([[x - 6, y], [x + w / 2, y - rnd(18, 30)], [x + w + 6, y]], ['#10214a', '#5b4a4a', '#1a2f5e'][i % 3]);
        if (i % 3) box(x + w * 0.35, y + 9, 11, 13, '#ffd34d');
      }
      // the church: the only thing that points straight up
      box(872, 716, 46, 92, '#5d7ea6');
      shape([[866, 718], [895, 556], [924, 718]], '#122450');
      box(888, 742, 13, 20, '#ffd34d');
      for (let i = 0; i < 60; i++) disc(rnd(420, W), rnd(830, 900), rnd(10, 26), ['#12305a', '#1f4a52', '#0e2146'][i % 3]);
      flow = (x, y) => (Math.abs(x - 895) < 32 ? -1.57 : 0.1);
    },
    function cypress(g) {
      // a black flame in front of everything
      for (let i = 0; i < 150; i++) {
        const t = rnd(), x = 262 + rnd(-1, 1) * 128 * t ** 0.8, top = 60 + 760 * t ** 1.35 * rnd(0.5, 1);
        const lean = rnd(-26, 26);
        shape([[x - 24, 905], [x + lean * 0.4 - 15, (top + 900) / 2], [x + lean, top], [x + 17, (top + 880) / 2], [x + 22, 905]],
          ['#0b1a1c', '#13291f', '#0a1420', '#2b3a1e', '#3a2c1c'][i % 5]);
      }
      flow = (x, y) => -1.57 + 0.45 * Math.sin(y / 48 + x / 40);
      sway(5);
    },
  ],
};

const WAVE = {
  id: 'wave', title: 'The Great Wave', by: 'after Katsushika Hokusai, about 1831', look: 'press',
  steps: [
    function sky(g) {
      const s = g.createLinearGradient(0, 0, 0, 640);
      s.addColorStop(0, '#d3b985');
      s.addColorStop(0.6, '#dcc28c');
      s.addColorStop(1, '#8c9aa0');
      g.fillStyle = s;
      g.fillRect(0, 0, W, H);
      flow = (x, y) => 0.05 * Math.sin(x / 200 + y / 90);
    },
    function fuji(g) {
      shape([[800, 655], [905, 560], [968, 508], [1012, 508], [1080, 566], [1200, 655]], '#2b4a72');
      shape([[905, 560], [968, 508], [1012, 508], [1080, 566], [1052, 574], [1026, 552], [1002, 582], [974, 552], [944, 580]], '#f7f1e0');
      flow = (x, y) => (x < 990 ? -0.75 : 0.7);
    },
    function sea(g) {
      ridge(640, 26, 330, 5, '#5d8fae');
      ridge(690, 40, 260, 2, '#1d3f70');
      ridge(742, 34, 300, 8, '#7fa8ba');
      ridge(770, 44, 340, 4, '#14305c');
      flow = (x, y) => 0.42 * Math.cos(x / 62 + y / 50);
      sway(4);
    },
    function greatWave(g) {
      // up from the left, over the top, and back under itself
      body = curve([[-40, 900], [-40, 250], [90, 215], [230, 120], [390, 62], [560, 66], [700, 128], [788, 236], [812, 330],
        [745, 268], [660, 236], [570, 252], [505, 322], [482, 430], [505, 545], [580, 650], [700, 735], [860, 790], [1040, 815], [1040, 900]]);
      g.fillStyle = '#12305a';
      g.fill(body);
      // pale bands follow the curl
      g.save();
      g.clip(body);
      for (let i = 0; i < 15; i++) {
        g.strokeStyle = i % 3 ? '#4f84a8' : '#f7f1e0';
        g.lineWidth = i % 3 ? 18 : 13;
        g.beginPath();
        for (let a = 1.05; a < 4.9; a += 0.05)
          g.lineTo(700 + (232 + i * 40) * Math.cos(a) * (1 + i * 0.012), 470 + (225 + i * 27) * Math.sin(a) * (1 + 0.5 * Math.max(0, Math.sin(a))));
        g.stroke();
      }
      g.restore();
      flow = (x, y) => { const k = y < 470 ? 1.2 : 0.85; return Math.atan2((x - 700) / k, (470 - y) * k); };
      sway(3);
    },
    function claws(g) {
      // foam: a finger grows two smaller fingers, three times over
      const claw = (x, y, a, s, deep) => {
        for (let k = 0; k < 7; k++) disc(x += Math.cos(a) * s * 0.6, y += Math.sin(a) * s * 0.6, s * (1 - k * 0.08), '#f7f1e0'), a += 0.16;
        if (deep) claw(x, y, a - 0.7, s * 0.66, deep - 1), claw(x, y, a + 0.55, s * 0.6, deep - 1);
      };
      const crest = [[-20, 236], [70, 212], [165, 160], [260, 104], [360, 70], [460, 58], [560, 66], [650, 104], [728, 168], [782, 246], [808, 326]];
      for (let i = 0; i < 10; i += 0.2) {
        const [a, b] = crest[i | 0], [c, d] = crest[Math.min(10, (i | 0) + 1)], t = i % 1, x = a + (c - a) * t, y = b + (d - b) * t;
        disc(x, y + 8, 20 + 12 * noise(i * 2.3), '#f7f1e0');
        claw(x, y + 14, 0.75 + i * 0.11, 9 + 7 * noise(i * 3.7, 5), 3);
      }
      flow = (x, y) => Math.atan2(y - 420, x - 520) + 1.2;
    },
    function boats(g) {
      for (const [x, y, s, tilt] of [[1160, 742, 1.15, -0.14], [560, 800, 1, 0.2], [1330, 662, 0.7, 0.1]]) {
        g.save();
        g.translate(x, y);
        g.rotate(tilt);
        g.scale(s, s);
        shape([[-210, -34], [-150, 4], [0, 20], [170, 0], [245, -50], [180, 34], [0, 52], [-150, 38]], '#e0a83c');
        shape([[-150, 4], [0, 20], [170, 0], [165, 12], [0, 32], [-145, 16]], '#7a4b22');
        for (let i = 0; i < 8; i++) disc(-120 + i * 32, -4, 14, '#12305a'), disc(-114 + i * 32, -20, 8, '#e9c9a0');
        g.restore();
      }
      flow = (x, y) => 0.1;
      sway(6);
    },
    function spray(g) {
      ridge(842, 40, 240, 12, '#12305a');
      ridge(872, 26, 190, 15, '#dfe4d2');
      ridge(892, 20, 230, 18, '#12305a');
      for (let i = 0; i < 210; i++) disc(rnd(560, 1080) + rnd(-90, 90), 150 + 430 * rnd() ** 1.3, rnd(2.5, 7), '#f7f1e0');
      flow = (x, y) => 0.4 * Math.cos(x / 50);
      sway(4);
    },
  ],
};

const NOODLES = {
  id: 'noodles', title: 'Last bowl, 2 AM', by: 'an original scene, for a film with rain in it', look: 'terminal',
  steps: [
    function night(g) {
      const s = g.createLinearGradient(0, 0, 0, 640);
      s.addColorStop(0, '#10131f');
      s.addColorStop(1, '#27424a');
      g.fillStyle = s;
      g.fillRect(0, 0, W, H);
      glow(1130, 470, 420, '#3f8f86', 0.6);
    },
    function towers(g) {
      const wall = ['#1a2230', '#202b38', '#151a26', '#24333c'];
      for (let i = 0; i < 9; i++) {
        const x = i * 185 - 40, w = 178, y = 50 + ((i * 97) % 190);
        box(x, y, w, 600, wall[i % 4]);
        for (let r = 0; r < 11; r++) for (let c = 0; c < 5; c++) {
          const on = rnd();
          if (on > 0.62) box(x + 16 + c * 32, y + 20 + r * 44, 18, 24, on > 0.92 ? '#ffd9a0' : on > 0.82 ? '#d98b4a' : '#33505a');
        }
      }
      // cables, because no old street has none
      for (let i = 0; i < 9; i++) line([[-20, 90 + i * 24], [500, 190 + i * 17], [1050, 150 + i * 22], [1640, 60 + i * 30]], 2, '#05070b');
    },
    function signs(g) {
      const neon = [[1015, 150, 46, 210, '#ff3d6e'], [1230, 210, 52, 170, '#35d0c0'], [1420, 120, 44, 240, '#ffb03a'], [905, 250, 40, 130, '#4c8dff']];
      for (const [x, y, w, h, c] of neon) {
        glow(x + w / 2, y + h / 2, h * 0.95, c, 0.55);
        box(x, y, w, h, '#0d0f18');
        frame(x + 4, y + 4, w - 8, h - 8, 4, c);
        for (let k = 0; k < h / 44 - 1; k++) box(x + 13, y + 18 + k * 42, w - 26, 5, c), box(x + w / 2 - 3, y + 18 + k * 42, 6, 26, c), box(x + 13, y + 38 + k * 42, w - 26, 5, c);
      }
      sway(1.5);
    },
    function stall(g) {
      glow(440, 480, 620, '#ff9a3c', 0.75);
      box(130, 330, 640, 330, '#ffc56b');
      box(130, 330, 640, 60, '#ffe2a6');
      for (let i = 0; i < 9; i++) box(160 + i * 66, 410, 44, 52, ['#d9783a', '#f3e3bd', '#a8482f'][i % 3]);
      box(110, 540, 680, 130, '#6b2f23');
      box(110, 540, 680, 14, '#f2b26a');
      // the awning, in red and cream
      for (let i = 0; i < 12; i++) shape([[118 + i * 56, 262], [174 + i * 56, 262], [180 + i * 57, 344], [116 + i * 57, 344]], i % 2 ? '#f0dcb4' : '#c8322f');
      // paper lanterns
      for (let i = 0; i < 6; i++) glow(170 + i * 112, 386, 74, '#ff5a2a', 0.8), oval(170 + i * 112, 386, 22, 28, '#ff6b35'), box(162 + i * 112, 356, 16, 5, '#1a1013');
    },
    function people(g) {
      // the cook, one late customer, and steam between them
      disc(318, 446, 24, '#7a3f2a'), box(294, 408, 48, 26, '#f5ead2'), oval(318, 410, 30, 12, '#f5ead2');
      shape([[296, 470], [340, 470], [376, 492], [384, 542], [252, 542], [262, 492]], '#f5ead2');
      disc(566, 470, 27, '#120d14'), shape([[548, 496], [586, 496], [632, 526], [640, 640], [494, 640], [502, 526]], '#1f1826');
      box(524, 640, 88, 12, '#0b090d'), box(538, 652, 8, 52, '#0b090d'), box(590, 652, 8, 52, '#0b090d');
      for (let i = 0; i < 26; i++) glow(445 + 34 * Math.sin(i / 3), 536 - i * 9, 20 + i * 1.3, '#fff1d6', 0.2);
      sway(4);
    },
    function rainyRoad(g) {
      mirror(664, 0.62); // the street upside down, a little darker
      for (let i = 0; i < 190; i++) box(rnd(W), rnd(672, 900), rnd(30, 170), 3, i % 3 ? '#0c1018' : '#36505a');
      sway(9);
    },
    function umbrella(g) {
      // someone walking home
      const x = 1180;
      shape([[x - 40, 560], [x + 38, 560], [x + 52, 730], [x - 50, 730]], '#0a0a12');
      disc(x, 536, 24, '#0a0a12');
      box(x - 28, 725, 17, 72, '#0a0a12'), shape([[x + 8, 725], [x + 28, 725], [x + 52, 792], [x + 34, 796]], '#0a0a12');
      g.fillStyle = '#e02f4b';
      g.beginPath();
      g.ellipse(x + 6, 520, 128, 82, 0, Math.PI, 0);
      g.fill();
      for (let i = -2; i < 3; i++) line([[x + 6, 438], [x + 6 + i * 32, 470], [x + 6 + i * 52, 520]], 3, '#8e1630');
      line([[x + 6, 430], [x + 6, 640]], 5, '#2a2430');
      sway(1);
    },
    function rain(g) {
      letters(1500, () => ({ x: rnd(W), y: rnd(H), size: rnd(9, 17), tilt: 1.45, colour: '#a9d6dc', alpha: rnd(0.15, 0.6), fall: rnd(500, 900) }));
    },
  ],
};

/* The mood kit: small original scenes for albums and films. m is the mood; each step reads it. */
const KIT = {
  sky(g) {
    const s = g.createLinearGradient(0, 0, 0, 700);
    m.sky.forEach((c, i) => s.addColorStop(i / (m.sky.length - 1), c));
    g.fillStyle = s;
    g.fillRect(0, 0, W, H);
    flow = (x, y) => 0.12 * Math.sin(x / 260 + y / 120);
  },
  stars(g) {
    for (let i = 0; i < 320; i++) disc(rnd(W), 620 * rnd() ** 1.4, rnd(1.5, 4.5), rnd() > 0.3 ? '#ffffff' : m.light);
    for (let i = 0; i < 60; i++) glow(300 + i * 18 + rnd(-60, 60), 420 - i * 6 + rnd(-60, 60), rnd(30, 90), m.light, 0.07);
    sway(1);
  },
  light(g) {
    const [x, y, r] = m.sun;
    glow(x, y, r * 3.4, m.light, 0.7);
    for (let k = 4; k > 0; k--) glow(x, y, r * (1 + k * 0.22), m.light, 0.25);
    disc(x, y, r, m.disc);
    flow = (px, py) => (Math.hypot(px - x, py - y) < r ? 0.3 : Math.atan2(py - y, px - x) + 1.57);
  },
  clouds(g) {
    // thin streaks, thickest in the middle of each bank
    for (let i = 0; i < 7; i++) {
      const cx = noise(i * 3.1, m.seed) * W * 1.2 - 160, cy = 110 + i * 58, wide = 260 + 340 * noise(i, m.seed);
      for (let k = 0; k < 34; k++) {
        const d = rnd(-1, 1), long = wide * (1 - Math.abs(d)) * rnd(0.3, 0.8);
        g.globalAlpha = 0.4;
        oval(cx + rnd(-0.6, 0.6) * wide, cy + d * 34, long, rnd(2, 5), m.cloud);
      }
      g.globalAlpha = 1;
    }
    sway(6);
  },
  peaks(g) {
    for (let i = 0; i < 3; i++) jagged(470 + i * 60, 190 - i * 30, m.seed + i * 5, mix(m.far, m.near, i * 0.3), m.disc);
    flow = (x, y) => (Math.sin(x / 70) > 0 ? 0.8 : -0.8);
  },
  dunes(g) {
    for (let i = 0; i < 5; i++) {
      const y = 590 + i * i * 13 + i * 26, c = mix(m.far, m.near, i / 4);
      ridge(y, 40 + i * 14, 560 - i * 40, m.seed + i * 11, mix(c, m.light, 0.45 - i * 0.08), 0);
      ridge(y + 7 + i * 3, 40 + i * 14, 560 - i * 40, m.seed + i * 11, c, 0);
      for (let k = 1; k < 5; k++) ridge(y + 14 + k * 20, 38 + i * 13, 540 - i * 40, m.seed + i * 11, mix(c, m.near, k * 0.11), 0);
    }
    flow = (x, y) => 0.3 * Math.sin(x / 140 + y / 80);
  },
  sea(g) {
    box(0, 560, W, 340, m.far);
    for (let i = 0; i < 900; i++) {
      const d = rnd() ** 1.6, y = 562 + 338 * d, close = Math.abs(rnd(-1, 1)) ** 1.5 * (60 + 330 * d);
      const lit = i % 3 === 0;
      box(lit ? m.sun[0] + (i % 2 ? close : -close) : rnd(W), y, 20 + 120 * d, 2 + 6 * d, lit ? m.disc : mix(m.far, m.near, rnd()));
    }
    flow = (x, y) => 0.12 * Math.sin(x / 40 + y / 14);
    sway(8);
  },
  city(g) {
    for (let row = 0; row < 3; row++) for (let i = 0; i < 22; i++) {
      const w = 60 + 50 * noise(i, row + m.seed), h = 110 + 300 * noise(i * 1.7, row * 9 + m.seed) - row * 45, x = i * 78 - 40 + row * 25;
      box(x, 700 - h, w, 260 + h, mix(m.far, m.near, row / 2));
      for (let k = 0; k < 26; k++) if (rnd() > 0.55) box(x + 8 + (k % 3) * 22, 716 - h + Math.floor(k / 3) * 26, 8, 12, m.disc);
    }
    box(0, 700, W, 200, m.near);
    flow = () => 0;
  },
  forest(g) {
    for (let row = 0; row < 4; row++) for (let i = 0; i < 34; i++) {
      const x = i * 50 + rnd(-22, 22), h = rnd(150, 270) + row * 26, y = 640 + row * 82, c = mix(m.far, m.near, row / 3);
      for (let k = 0; k < 5; k++) shape([[x - 14 - k * 9, y - h + 60 + k * h / 6], [x, y - h + k * h / 7], [x + 14 + k * 9, y - h + 60 + k * h / 6]], c);
      box(x - 4, y - 40, 8, 300, c);
    }
    ridge(850, 16, 300, m.seed, m.near);
    flow = (x, y) => 1.57 + 0.5 * Math.sin(x / 20);
    sway(3);
  },
  road(g) {
    shape([[m.sun[0] - 10, 592], [m.sun[0] + 10, 592], [1250, 900], [350, 900]], '#17131a');
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) ** 2, b = ((k + 0.5) / 9) ** 2, y = t => 592 + 308 * t, x = t => m.sun[0] + (800 - m.sun[0]) * t;
      shape([[x(a) - 1 - 9 * a, y(a)], [x(a) + 1 + 9 * a, y(a)], [x(b) + 1 + 9 * b, y(b)], [x(b) - 1 - 9 * b, y(b)]], m.disc);
    }
    flow = (x, y) => 1.57 + (m.sun[0] - x) / 900;
  },
  walker(g) {
    const ink = '#12060f';
    g.save();
    g.translate(m.at, m.floor || 690);
    g.scale(1.55, 1.55);
    shape([[-24, 0], [22, 0], [-60, 190], [-130, 190]], mix(m.near, m.far, 0.18)); // the shadow comes towards you
    disc(0, -106, 12, ink), shape([[-15, -92], [13, -92], [18, -40], [-20, -40]], ink), shape([[-19, -84], [-8, -84], [-22, -44], [-31, -46]], ink);
    shape([[-17, -44], [1, -44], [-13, 4], [-26, 2]], ink), shape([[-3, -44], [17, -44], [26, 2], [13, 4]], ink);
    // and the dog, slightly ahead
    g.scale(1.4, 1.4);
    oval(-76, -22, 25, 9, ink), disc(-103, -34, 9, ink), shape([[-114, -34], [-104, -28], [-120, -27]], ink), line([[-53, -26], [-42, -38], [-40, -50]], 4, ink);
    for (const k of [-94, -86, -64, -56]) box(k, -18, 4, 21, ink);
    g.restore();
  },
  boat(g) {
    const x = m.at, y = 700;
    shape([[x - 90, y - 12], [x + 92, y - 12], [x + 62, y + 24], [x - 64, y + 24]], '#0d0a12');
    line([[x, y - 12], [x, y - 90], [x, y - 172]], 6, '#0d0a12');
    shape([[x + 8, y - 168], [x + 84, y - 28], [x + 8, y - 28]], m.disc), shape([[x - 8, y - 140], [x - 62, y - 28], [x - 8, y - 28]], mix(m.disc, m.near, 0.4));
    sway(7);
  },
  house(g) {
    const x = m.at, y = 716;
    glow(x + 6, y - 20, 190, '#ffc163', 0.6);
    box(x - 64, y - 62, 128, 84, '#120d12'), shape([[x - 80, y - 60], [x, y - 122], [x + 80, y - 60]], '#1c1318'), box(x + 34, y - 126, 16, 44, '#120d12');
    box(x - 40, y - 40, 24, 26, '#ffd27a'), box(x + 14, y - 40, 24, 26, '#ffd27a');
    for (let k = 0; k < 12; k++) glow(x + 42 + k * 5 + 9 * Math.sin(k), y - 136 - k * 17, 12 + k * 3, m.cloud, 0.3);
  },
  car(g) {
    const x = 640, y = 800;
    glow(x, y - 14, 170, '#ff3b30', 0.5);
    shape([[x - 92, y], [x - 86, y - 46], [x - 56, y - 54], [x - 40, y - 92], [x + 40, y - 92], [x + 56, y - 54], [x + 86, y - 46], [x + 92, y]], '#0c090f');
    shape([[x - 44, y - 58], [x - 32, y - 84], [x + 32, y - 84], [x + 44, y - 58]], mix(m.near, m.light, 0.35));
    box(x - 82, y - 36, 34, 12, '#ff4436'), box(x + 48, y - 36, 34, 12, '#ff4436'), box(x - 80, y, 24, 14, '#050406'), box(x + 56, y, 24, 14, '#050406');
  },
  lamp(g) {
    // one street light, and someone waiting under it
    const x = m.at, ink = '#050308';
    box(0, 780, W, 120, mix(m.near, m.light, 0.14));
    shape([[x + 48, 430], [x + 96, 430], [x + 300, 800], [x - 160, 800]], mix(m.near, m.light, 0.42));
    oval(x + 70, 806, 270, 30, mix(m.near, m.light, 0.75));
    glow(x + 72, 424, 170, m.disc, 0.7);
    line([[x - 60, 815], [x - 60, 440], [x + 70, 398]], 12, ink), oval(x + 72, 412, 36, 13, m.disc);
    disc(x + 96, 634, 23, ink), shape([[x + 66, 662], [x + 126, 662], [x + 140, 746], [x + 118, 812], [x + 74, 812], [x + 52, 746]], ink);
  },
  birds() {
    letters(26, i => ({ x: 380 + i * 34, y: 250 + 60 * Math.sin(i / 3) + rnd(-26, 26), size: 24, char: i % 2 ? 'v' : '~', colour: '#170d14', sway: 14 }));
  },
  rain() {
    letters(1300, () => ({ x: rnd(W), y: rnd(H), size: rnd(9, 16), tilt: 1.45, colour: '#dbe9ee', alpha: rnd(0.12, 0.5), fall: rnd(480, 860) }));
  },
  snow() {
    letters(900, () => ({ x: rnd(W), y: rnd(H), size: rnd(9, 24), char: '*', colour: '#ffffff', alpha: rnd(0.3, 0.95), fall: rnd(24, 70), sway: 16 }));
  },
};

const moodPiece = (id, title, by, m, look) => ({ id, title, by, look, mood: m, steps: m.steps.map(k => KIT[k]) });

const HOME = moodPiece('home', 'Long way home', 'an original scene, for a slow desert record', {
  steps: ['sky', 'light', 'clouds', 'dunes', 'walker', 'birds'],
  sky: ['#5b1138', '#c92a42', '#ff8a4c', '#ffd9a0'], light: '#ffb25e', disc: '#fff0c2', cloud: '#ff9f86',
  far: '#d8484a', near: '#3a0d2e', sun: [980, 420, 190], at: 1010, floor: 574, seed: 4,
}, 'depth');

/* A week of the daily version. The moods are set by hand for now. */
const MOODS = [
  { steps: ['sky', 'light', 'city', 'lamp', 'rain'], sky: ['#0b0d1c', '#2a1732', '#7a1f33'], light: '#ff5a4a', disc: '#ffd0a8', cloud: '#7c5a6e', far: '#3a2140', near: '#0d0a14', sun: [1010, 270, 60], at: 640, seed: 2 },
  { steps: ['sky', 'light', 'clouds', 'forest', 'house', 'birds'], sky: ['#d9b36c', '#e2a850', '#d9713a'], light: '#ffd98f', disc: '#fff3d0', cloud: '#fbe9c8', far: '#b06a3a', near: '#2c1c1a', sun: [500, 330, 90], at: 980, seed: 7 },
  { steps: ['sky', 'stars', 'light', 'peaks', 'sea', 'boat'], sky: ['#0a1020', '#1b3042', '#567a7c'], light: '#bfe3d8', disc: '#f2fbef', cloud: '#7fa6a4', far: '#1d3a44', near: '#081018', sun: [760, 250, 70], at: 1020, seed: 9 },
  { steps: ['sky', 'stars', 'clouds', 'light', 'sea', 'boat'], sky: ['#140f3a', '#4a2a80', '#d86f9a', '#ffc9a8'], light: '#ff9ec4', disc: '#ffe9df', cloud: '#a86ab4', far: '#4a3a86', near: '#150f34', sun: [620, 440, 110], at: 1040, seed: 5 },
  { steps: ['sky', 'light', 'forest', 'road', 'car', 'rain'], sky: ['#0c1a1c', '#1f4a4a', '#8fb6a0'], light: '#cfe8c4', disc: '#f4f7da', cloud: '#76998c', far: '#2f5a55', near: '#071212', sun: [800, 470, 60], at: 640, seed: 12 },
  { steps: ['sky', 'light', 'clouds', 'sea', 'boat', 'birds'], sky: ['#8fc6c8', '#d8b778', '#e2934f'], light: '#ffe6b0', disc: '#fff6d8', cloud: '#fff1dc', far: '#3d86a0', near: '#0f2f52', sun: [980, 410, 100], at: 560, seed: 3 },
  { steps: ['sky', 'stars', 'light', 'peaks', 'dunes', 'house', 'snow'], sky: ['#0e1f4a', '#3b5fa6', '#c6d6e8'], light: '#dfeaff', disc: '#ffffff', cloud: '#d8e4f2', far: '#7f9ccc', near: '#dfe9f6', sun: [1180, 210, 64], at: 640, seed: 6 },
];


return key => { const p = { starry: STARRY, wave: WAVE, home: HOME, noodles: NOODLES }[key] || { mood: MOODS[key], steps: MOODS[key].steps.map(k => KIT[k]) }; G = under.getContext('2d', { willReadFrequently: true }); G.setTransform(S, 0, 0, S, 0, 0); G.globalAlpha = 1; seedNow = 4242; flow = () => 0; m = p.mood; p.steps.forEach((f, n) => { motion = {}; extras = []; seedNow = 4242 + n * 7919; f(G); }); return under; };
})();
