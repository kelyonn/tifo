/* ---------- The page ---------- */
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, yard = stadium($('gl'));
const bitsOf = (c, w, h) => { const d = c.getContext('2d').getImageData(0, 0, w, h).data, o = new Uint32Array(w * h); for (let i = 0; i < o.length; i++) o[i] = d[i * 4] << 16 | d[i * 4 + 1] << 8 | d[i * 4 + 2]; return o; };
const shrink = (src, sw, sh, w, h, box) => { // step down by halves so small things survive
  let c = document.createElement('canvas'), W = Math.max(w, Math.min(sw, 1024)), H = Math.round(W * h / w); c.width = W; c.height = H; let x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#0c1118'; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; x.drawImage(src, ...(box || [0, 0, sw, sh]), 0, 0, W, H);
  while (W > w * 2) { const n = document.createElement('canvas'); n.width = Math.max(w, W >> 1); n.height = Math.max(h, H >> 1); x = n.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n.width, n.height); c = n; W = n.width; H = n.height; }
  const n = document.createElement('canvas'); n.width = w; n.height = h; x = n.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); return n; };

/* One picture a day, from the date alone. */
const moving = (d, still, by) => ({ title: d.name, by, w: PW, h: PH, move: d, still, px: () => frameOf(d, still).slice() });
const byHand = (i, still) => moving(DAYS[i], still, 'made by hand, and it moves');
const painted = (key, title, by) => ({ title, by, w: 128, h: 72, px: () => bitsOf(shrink(PAINT(key), 800, 450, 128, 72), 128, 72) });
const SPECIAL = [byHand(0, 3.5), painted('starry', 'The Starry Night', 'after Vincent van Gogh, 1889'), byHand(4, 1.4), painted(0, 'One street light', 'an original'), byHand(1, 1.4), painted('wave', 'The Great Wave', 'after Katsushika Hokusai, about 1831'), byHand(5, 1.4), painted(3, 'Pink water', 'an original'), byHand(2, 1.5), painted('home', 'Long way home', 'an original'), byHand(6, 1.4), painted(1, 'House in the pines', 'an original'), byHand(3, 3.2), painted('noodles', 'Last bowl, 2 AM', 'an original'), painted(2, 'Cold crossing', 'an original'), painted(6, 'Snowed in', 'an original'), painted(4, 'Tail lights', 'an original'), painted(5, 'Fair weather', 'an original')];
const made = new Map(), onDay = n => { if (!made.has(n)) { const h = DAILY_ART.special(n); if (h >= 0) made.set(n, SPECIAL[h]); else { const p = DAILY_ART.make(n); made.set(n, moving(p, p.still, 'drawn by the date, and it moves')); } } return made.get(n); };
const TUNE = ['hall', 'ode', 'gym'], dayNum = (() => { const d = new Date(); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 25)) / 864e5); })();
let since = 0, pic = null, plan = null, line = 0, typed = 0, rest = 0, clock = 0, last = 0, playing = false, speed = 1, rate = 1, hot = -1, party = 0, near = .8, acc = [255, 200, 60], ac2 = [240, 240, 230], accGoal = acc, ac2Goal = ac2, cam = [0, 0], aim = [0, 0], wait = 0, done = false, hold = 0, kept = false, own = false, tick = -1, tuneNow = TUNE[((dayNum % 3) + 3) % 3], started = false, els = [], ink = {}, tok = 0, seatNow = 0, up = 0;
const prog = () => plan ? Math.min(1, (line + (plan.lines[line] ? typed / (plan.lines[line].text.length || 1) : 0)) / plan.lines.length) : 0;

function open(p, mine = false) {
  const px = p.px(); plan = planFor(px, p.w, p.h, p.title, p.w > 100 ? 32 : 30); pic = p; own = mine; kept = false; hold = 0; done = false; line = typed = rest = 0; tok = seatNow = 0; hot = -1; up = 0; els = []; ink = {}; $('code').textContent = '';
  const [w, h] = yard.size; if (w !== p.w || h !== p.h) { yard.lay(p.w, p.h); wait = .5; } else { for (let i = 0; i < w * h; i++) yard.flip(i, null, clock + (i % w) / w * .5, .35); wait = 1; }
  let score = 0; const sat = c => { const a = Math.max(...c), b = Math.min(...c); return a ? (a - b) / a * a / 255 : 0; }, hue = c => { const a = Math.max(...c), d = a - Math.min(...c) || 1, [r, g, b] = c; return a === r ? ((g - b) / d + 6) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4; }; const cs = plan.colours.slice().sort((a, b) => sat(b) - sat(a)); const lit = c => { const m = Math.max(...c, 1); return c.map(v => Math.min(255, v * 235 / m)); }; accGoal = lit(cs[0]); if (sat(cs[0]) < .25) accGoal = [255, 206, 74]; const other = cs.find(c => { const d = Math.abs(hue(c) - hue(cs[0])); return Math.min(d, 6 - d) > 1.1 && sat(c) > .3; }); ac2Goal = other ? lit(other) : [240, 236, 222];
  const bright = accGoal[0] * .3 + accGoal[1] * .59 + accGoal[2] * .11, root = document.documentElement.style; const show = bright < 105 ? accGoal.map(v => v + (255 - v) * .45) : accGoal; root.setProperty('--acc', `rgb(${show.map(Math.round)})`); root.setProperty('--on', show[0] * .3 + show[1] * .59 + show[2] * .11 > 130 ? '#0b1016' : '#fff');
  const weight = plan.lines.reduce((s, l) => s + l.text.length * l.k + 3, 0); rate = weight / 18; near = .8; $('title').textContent = p.title; $('by').textContent = p.by; $('undo').hidden = !mine; $('keep').hidden = true; [...$('days').children].forEach(b => b.setAttribute('aria-current', onDay(+b.dataset.n) === p)); play(true); if (calm) finish(); note('');
}
const play = v => { playing = v; $('play').textContent = done ? 'Again' : v ? 'Pause' : 'Play'; };
const note = s => { $('note').textContent = s; };

/* The terminal. Each card letter wears its own colour. */
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const parts = text => { const o = []; let m; if (m = text.match(/^row\((\d+), '(.*)'\);$/)) { o.push(['fn', 'row'], ['', '('], ['nu', m[1]], ['', ", '"]); for (const q of m[2].match(/[.a-zA-F]\d*|\s/g) || []) o.push([q === ' ' || q[0] === '.' ? 'dim' : 'c' + q[0], q]); o.push(['', "');"]); return o; }
  const re = /(\/\/.*$)|('#[0-9a-f]{6}')|('[a-zA-F]')|\b(const)\b|(\b\d+\b)|\b(tifo|everyone|box|oval)\b/g; let i = 0; while (m = re.exec(text)) { if (m.index > i) o.push(['', text.slice(i, m.index)]); o.push([m[1] ? 'cm' : m[2] ? 'x' + m[2].slice(1, 8) : m[3] ? 'c' + m[3][1] : m[4] ? 'kw' : m[5] ? 'nu' : 'fn', m[0]]); i = m.index + m[0].length; } if (i < text.length) o.push(['', text.slice(i)]); return o; };
const chip = col => { const c = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)); return `background:${col};color:${c[0] * .3 + c[1] * .59 + c[2] * .11 > 120 ? '#0b1016' : '#fff'}`; };
const html = (ps, n) => { let s = ''; for (const [k, t] of ps) { if (n <= 0) break; const q = esc(t.slice(0, n)); n -= t.length; s += k[0] === 'c' && k.length === 2 && k !== 'cm' ? `<b style="${chip(ink[k[1]] || '#444444')}">${q}</b>` : k[0] === 'x' ? `<b style="${chip(k.slice(1))}">${q}</b>` : k ? `<i class="${k}">${q}</i>` : q; } return s; };
function write(l, n) { let e = els[l]; if (!e) { e = els[l] = document.createElement('div'); e.ps = parts(plan.lines[l].text); $('code').append(e); } e.innerHTML = html(e.ps, n) || '&#8203;'; }

/* Run what has been typed so far. The text on screen is the instruction the crowd follows. */
const rgbOf = k => [1, 3, 5].map(i => parseInt(ink[k].slice(i, i + 2), 16));
function run(text, n) {
  const end = n >= text.length, W = plan.W, H = plan.H; let m;
  if (m = text.match(/^row\((\d+), '(.*)'\);$/)) { hot = +m[1]; const list = m[2].split(' '), base = `row(${m[1]}, '`.length; let at = 0; list.forEach((q, k) => { at += q.length + 1; if (k < tok || base + at - 1 > n) return; tok = k + 1; const len = +q.slice(1) || 1; if (q[0] !== '.') { const c = rgbOf(q[0]); for (let i = 0; i < len; i++) yard.flip(hot * W + seatNow + i, c, clock + i * .006); up += len; } seatNow += len; }); if (end) tok = seatNow = 0; return; }
  if (!end) return; hot = -1;
  for (const [, k, c] of text.matchAll(/([a-zA-F]): '(#[0-9a-f]{6})'/g)) ink[k] = c;
  if (m = text.match(/^everyone\('(.)'\)/)) { const c = rgbOf(m[1]); for (let i = 0; i < W * H; i++) yard.flip(i, c, clock + (i % W) / W * 1.1 + Math.random() * .12); }
  if (m = text.match(/^(box|oval)\((.*), '(.)'\);/)) { const [x, y, a, b] = m[2].split(',').map(Number), c = rgbOf(m[3]), cx = m[1] === 'box' ? x + a / 2 : x, cy = m[1] === 'box' ? y + b / 2 : y; seatsIn[m[1]](x, y, a, b, W, H, i => yard.flip(i, c, clock + Math.hypot(i % W - cx, (i / W | 0) - cy) * .011)); }
}
function advance(dt) {
  if (wait > 0) { wait -= dt; return; } let left = dt * rate * speed;
  while (left > 0 && line < plan.lines.length) {
    const l = plan.lines[line], len = l.text.length, k = l.k || .1;
    if (rest < 3) { const r = Math.min(left, 3 - rest); rest += r; left -= r; if (rest < 3) break; } // a short breath before each line, kept between frames so no frame rate can stall it
    const need = (len - typed) * k; if (left >= need) { left -= need; write(line, len); run(l.text, len); line++; typed = rest = 0; } else { typed += left / k; left = 0; write(line, typed | 0); run(l.text, typed | 0); }
  }
  const c = $('code'); if (c.scrollHeight - c.scrollTop - c.clientHeight < 220) c.scrollTop = c.scrollHeight; if (line >= plan.lines.length && !done) complete();
}
function complete() { done = true; since = clock; hot = -1; party = 1; play(false); tick = -1; yard.cheer(plan.colours.slice(0, 8).concat([accGoal, ac2Goal])); yard.wave(-95, clock + .4); if (own) { hold = 60; $('keep').hidden = false; } const e = document.createElement('div'); e.innerHTML = `<i class="cm">// ${pic.move === undefined ? 'done. every fan is holding the right card' : 'done. now they keep swapping cards, so it moves'}</i>`; $('code').append(e); $('code').scrollTop = 1e9; }
function finish() { wait = 0; const s = speed, r = rate; speed = 1; rate = 1e9; advance(1); speed = s; rate = r; }

function frame(n) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; clock += dt; if (!plan || !yard) return; if (playing) advance(dt);
  if (done && pic.move !== undefined && !calm) { const k = Math.floor(clock * 8); if (k !== tick) { tick = k; const f = frameOf(pic.move, pic.still + clock - since); for (let i = 0; i < f.length; i++) yard.flip(i, [f[i] >> 16, f[i] >> 8 & 255, f[i] & 255], clock, .17); } }
  if (hold > 0 && !kept && !music.own) { hold -= dt; const s = Math.ceil(hold); $('by').textContent = `Back to today\u2019s picture in ${s} s`; if (hold <= 0) back(); }
  party = Math.max(0, party - dt / 5); const beat = Math.max(music.beat(dt), !calm && playing ? .10 : 0); near += ((done ? 1 : .86 + .14 * prog()) - near) * Math.min(1, dt * 1.2); aim.forEach((v, i) => { cam[i] += (v - cam[i]) * Math.min(1, dt * 2.5); }); for (let i = 0; i < 3; i++) { acc[i] += (accGoal[i] - acc[i]) * Math.min(1, dt * 2); ac2[i] += (ac2Goal[i] - ac2[i]) * Math.min(1, dt * 2); }
  $('bar').style.width = prog() * 100 + '%'; const a = $('stand').getBoundingClientRect(); if (a.bottom < 0) return; const q = calm ? 0 : 1;
  yard.draw({ t: clock, dt, beat, party: party * q, hot, acc, ac2, cam: [cam[0] + Math.sin(clock * .21) * .35 * q, cam[1] + Math.sin(clock * .17) * .25 * q], w: a.width, h: a.height, near, fill: a.width < 700 ? .74 : .70, shift: a.width < 700 ? .06 : .07, smoke: .55 + beat * .5 + party * .4 });
}
const fit = () => { const a = $('stand').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), c = $('gl'); c.width = Math.round(a.width * d); c.height = Math.round(a.height * d); }; new ResizeObserver(fit).observe($('stand'));

/* People's own pictures and songs. All of it happens in this tab: nothing is sent and nothing is stored. */
async function putUp(blob, title, by = 'yours, only in this tab') {
  let im; try { im = blob instanceof Blob ? await createImageBitmap(blob) : blob; } catch { note('That file did not open as a picture. Try a JPG, PNG or WebP.'); return false; }
  const w0 = im.width, h0 = im.height, r = Math.max(.75, Math.min(1.8, w0 / h0)), h = Math.round(Math.sqrt(9800 / r)), w = Math.round(h * r); let bx = null; if (w0 / h0 > 1.8) bx = [(w0 - h0 * 1.8) / 2, 0, h0 * 1.8, h0]; if (w0 / h0 < .75) bx = [0, (h0 - w0 / .75) / 2, w0, w0 / .75];
  const c = shrink(im, w0, h0, w, h, bx), px = punch(bitsOf(c, w, h)); im.close?.(); open({ title: title || 'Your picture', by, w, h, px: () => px }, true); return true;
}
function punch(px) { // stretch the light and dark a little, so it reads from across the pitch
  const L = Array.from(px, c => (c >> 16) * .3 + (c >> 8 & 255) * .59 + (c & 255) * .11).sort((a, b) => a - b), lo = L[L.length * .01 | 0], hi = L[L.length * .99 | 0], k = Math.min(1.6, 250 / Math.max(40, hi - lo)), o = k > 1.02 ? lo * .85 : 0; return px.map(c => { const v = [c >> 16, c >> 8 & 255, c & 255].map(q => (q - o) * k), g = v[0] * .3 + v[1] * .59 + v[2] * .11, e = v.map(q => Math.max(0, g + (q - g) * 1.1)), top = Math.max(255, ...e), [r, y, b] = e.map(q => Math.round(q * 255 / top)); return r << 16 | y << 8 | b; }); }
const nameOf = f => (f.name || '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim().slice(0, 40);
async function take(files) {
  const all = [...files], pics = all.filter(f => f.type.startsWith('image/')), song = all.find(f => f.type.startsWith('audio/') || /\.(mp3|m4a|flac|wav|ogg)$/i.test(f.name)); if (!pics.length && !song) { note('Drop a picture or a song.'); return; }
  let cover = null, deaf = false; if (song) { if (!pics.length) try { cover = await coverIn(song); } catch {} try { await music.file(song, () => { music.forget(); sync(); if (own && done) { hold = Math.max(hold, 8); } }); sync(); } catch { deaf = true; music.forget(); sync(); } }
  if (pics[0]) await putUp(pics[0], nameOf(pics[0])); else if (cover) await putUp(cover, nameOf(song), 'the cover inside your song'); else if (song && !deaf) { open(pic, own); note('No cover inside that song, so it plays over this picture. Add a picture to go with it.'); } if (deaf) note('This browser could not play that song.');
}
function back() { music.forget(); sync(); hold = 0; open(onDay(dayNum)); }
$('file').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) take(f); }; $('song').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) take(f); };
addEventListener('paste', e => { if (e.target.closest?.('input')) return; const f = [...(e.clipboardData?.files || [])]; if (f.length) take(f); });
addEventListener('dragover', e => { e.preventDefault(); document.body.classList.add('drag'); }); addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('drag'); }); addEventListener('drop', e => { e.preventDefault(); document.body.classList.remove('drag'); if (e.dataTransfer.files.length) take(e.dataTransfer.files); else { const u = e.dataTransfer.getData('text/uri-list'); if (u) link(u); } });
function link(u) { if (!/^https:\/\//i.test(u)) { note('Paste a full link to a picture, starting with https://'); return; } note('Fetching the picture\u2026'); const im = new Image(); im.crossOrigin = 'anonymous'; im.referrerPolicy = 'no-referrer'; im.onload = async () => { try { await putUp(await createImageBitmap(im), 'From a link', new URL(u).hostname); $('url').value = ''; } catch { note('That link did not open as a picture.'); } }; im.onerror = () => setTimeout(() => note('That link would not load. Many sites block it. Save the picture, then drop it here.'), 60); im.src = u; }
$('linkForm').onsubmit = e => { e.preventDefault(); link($('url').value.trim()); };

/* Buttons */
const sync = () => { $('music').setAttribute('aria-pressed', music.on); $('music').textContent = music.on ? 'Stop music' : 'Play music'; $('credit').textContent = music.own ? 'Your song, only in this tab' : `${TUNES[tuneNow].name}, ${TUNES[tuneNow].by}`; };
$('music').onclick = async () => { if (music.on) music.stop(); else try { await music.go(tuneNow, prog); } catch { note('This browser blocked the sound.'); } sync(); }; $('tune').onclick = async () => { music.stop(); music.forget(); tuneNow = TUNE[(TUNE.indexOf(tuneNow) + 1) % 3]; await music.go(tuneNow, prog); sync(); };
$('play').onclick = () => { if (done) { const p = pic, m = own; open(p, m); } else play(!playing); }; $('speed').onclick = e => { const b = e.target.closest('button'); if (!b) return; speed = +b.dataset.x; [...$('speed').children].forEach(o => o.setAttribute('aria-pressed', o === b)); }; $('skip').onclick = () => { if (!done) finish(); };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(exported(plan)); $('copy').textContent = 'Copied'; } catch { $('copy').textContent = 'Blocked'; } setTimeout(() => { $('copy').textContent = 'Copy code'; }, 1600); };
$('undo').onclick = back; $('keep').onclick = () => { kept = true; $('keep').hidden = true; $('by').textContent = pic.by; };
$('stand').addEventListener('pointermove', e => { const r = $('stand').getBoundingClientRect(); aim = [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; }); $('stand').addEventListener('pointerleave', () => { aim = [0, 0]; }); $('stand').addEventListener('click', e => { if (e.target.closest('button')) return; yard.wave(-95, clock); });
for (let k = 0; k < 7; k++) { const p = onDay(dayNum - k), b = document.createElement('button'); b.type = 'button'; b.dataset.n = dayNum - k; b.setAttribute('aria-label', p.title); const c = document.createElement('canvas'); c.width = p.w; c.height = p.h; const x = c.getContext('2d'), im = x.createImageData(p.w, p.h), px = p.px(); px.forEach((v, j) => { im.data.set([v >> 16, v >> 8 & 255, v & 255, 255], j * 4); }); x.putImageData(im, 0, 0); const d = new Date(); d.setDate(d.getDate() - k); const s = document.createElement('span'); s.textContent = k ? d.toLocaleDateString('en-IN', { weekday: 'short' }) : 'Today'; b.append(c, s); b.onclick = () => { music.forget(); sync(); open(p); if (innerWidth < 760) scrollTo({ top: 0, behavior: 'smooth' }); }; $('days').append(b); }
if (!yard) { $('title').textContent = 'WebGL is off'; $('by').textContent = 'This browser cannot draw the stadium.'; } else { sync(); fit(); open(onDay(dayNum)); requestAnimationFrame(frame); }
