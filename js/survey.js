// The planned mapping flight, sped up: 22 lines over a 1 km square, drawn in metres. An illustration, not flight data.
export function survey(cv, items, out, calm) {
  if (!cv) return;
  const g = cv.getContext('2d'), C = '#ff7a59', N = 22, SIDE = 1000, GAP = SIDE / N, PAD = 90, ALL = SIDE + 2 * PAD;
  const PHOTOS = 1170, T = { launch: 2.2, fly: 25, home: 2.6, map: 4.5 };
  let S = 1, on = false, raf = 0, last = 0, clock = 0, ground = null;
  // Path: out from the pilot in the middle, up and down the lines with round turns, then back
  const pts = [], mark = [];
  const add = (x, y) => pts.push([x, y]);
  for (let i = 0; i < N; i++) {
    const x = GAP * (i + .5), up = i % 2 === 0;
    mark.push(pts.length); add(x, up ? SIDE : 0); add(x, up ? 0 : SIDE);
    if (i < N - 1) for (let k = 1; k < 8; k++) { const a = Math.PI * k / 8; add(x + GAP / 2 - Math.cos(a) * GAP / 2, up ? -Math.sin(a) * GAP / 2 : SIDE + Math.sin(a) * GAP / 2); }
  }
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const LEN = len.at(-1), HOME = [SIDE / 2, SIDE / 2];
  const at = s => { let i = 1; while (i < len.length - 1 && len[i] < s) i++; const f = (s - len[i - 1]) / (len[i] - len[i - 1]), a = pts[i - 1], b = pts[i]; return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
  const mix = (p, q, f) => ({ x: p[0] + (q[0] - p[0]) * f, y: p[1] + (q[1] - p[1]) * f, a: Math.atan2(q[1] - p[1], q[0] - p[0]) });
  // Made-up rangeland: bare soil, a dry channel and scattered shrubs
  function paint() {
    const n = Math.max(2, Math.round(SIDE * S)); ground = document.createElement('canvas'); ground.width = ground.height = n;
    const c = ground.getContext('2d'); c.scale(n / SIDE, n / SIDE);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    c.fillStyle = '#5d4a39'; c.fillRect(0, 0, SIDE, SIDE);
    for (let i = 0; i < 60; i++) { const x = rnd() * SIDE, y = rnd() * SIDE, r = 60 + rnd() * 160, q = c.createRadialGradient(x, y, 0, x, y, r), k = rnd() < .5 ? '112,92,68' : '66,62,42'; q.addColorStop(0, `rgba(${k},.4)`); q.addColorStop(1, `rgba(${k},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    const bed = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(-20, 250); c.bezierCurveTo(260, 170, 330, 560, 560, 520); c.bezierCurveTo(760, 480, 760, 820, 1020, 780); c.stroke(); };
    bed(58, '#4a3a2d'); bed(40, '#9b8162'); bed(14, '#b29a78');
    for (let i = 0; i < 620; i++) { const x = rnd() * SIDE, y = rnd() * SIDE, r = 3 + rnd() * 7; c.fillStyle = 'rgba(20,18,12,.45)'; c.beginPath(); c.arc(x + 2, y + 3, r, 0, 7); c.fill(); c.fillStyle = ['#56673f', '#6d7a4a', '#47573a'][i % 3]; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  }
  let shown = '', stage = '';
  function draw(t) {
    const { launch, fly, home, map } = T, X = v => (v + PAD) * S;
    let done = 0, p = null, st = 'launch';
    if (t < launch) p = mix(HOME, pts[0], t / launch);
    else if (t < launch + fly) { st = 'fly'; done = (t - launch) / fly; p = at(done * LEN); }
    else { done = 1; if (t < launch + fly + home) p = mix(pts.at(-1), HOME, (t - launch - fly) / home); st = p ? 'home' : 'map'; }
    const s = done * LEN; let line = 0; while (line < N - 1 && len[mark[line + 1]] <= s) line++;
    g.clearRect(0, 0, cv.width, cv.height);
    // ground, uncovered strip by strip
    g.save(); g.beginPath();
    if (done > 0) for (let i = 0; i <= line; i++) { const f = Math.min(1, (s - len[mark[i]]) / SIDE), h = f * SIDE; g.rect(X(i * GAP), i % 2 ? X(0) : X(SIDE - h), GAP * S + .6, h * S); }
    g.clip(); g.globalAlpha = st === 'map' ? 1 : .8; g.drawImage(ground, X(0), X(0), SIDE * S, SIDE * S); g.restore();
    const fade = st === 'map' ? Math.max(0, 1 - (t - launch - fly - home) / .8) : 1;
    g.lineWidth = Math.max(1, 2 * S); g.strokeStyle = `rgba(243,242,238,${.13 * fade})`;
    g.beginPath(); for (let i = 0; i < N; i++) { const x = X(GAP * (i + .5)); g.moveTo(x, X(0)); g.lineTo(x, X(SIDE)); } g.stroke();
    g.strokeStyle = 'rgba(243,242,238,.4)'; g.lineWidth = Math.max(1, 3 * S); g.strokeRect(X(0), X(0), SIDE * S, SIDE * S);
    g.globalAlpha = fade; g.fillStyle = '#f3f2ee'; g.beginPath(); g.arc(X(HOME[0]), X(HOME[1]), 11 * S, 0, 7); g.fill(); g.strokeStyle = '#0d0d0d'; g.lineWidth = 4 * S; g.stroke(); g.globalAlpha = 1;
    if (p) {
      g.save(); g.translate(X(p.x), X(p.y)); g.rotate(p.a); g.scale(S, S);
      g.beginPath(); [[34, 0], [8, 12], [-26, 62], [-40, 62], [-22, 12], [-22, -12], [-40, -62], [-26, -62], [8, -12]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
      g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 14 * S; g.fillStyle = C; g.fill(); g.restore();
    }
    const n = done ? line + 1 : 0, txt = `${n} of ${N}|${Math.round(done * PHOTOS).toLocaleString('en-US')}|${Math.round(done * 100)} ha`;
    if (txt !== shown) { shown = txt; txt.split('|').forEach((v, i) => { out[i].textContent = v; }); }
    const key = st === 'home' ? 'fly' : st;
    if (key !== stage) { stage = key; items.forEach(li => li.classList.toggle('on', li.dataset.st === key)); }
  }
  const TOTAL = T.launch + T.fly + T.home + T.map;
  function tick(now) { const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; clock = (clock + dt) % TOTAL; draw(clock); raf = on ? requestAnimationFrame(tick) : 0; }
  new ResizeObserver(() => { const w = cv.clientWidth; if (!w) return; const r = Math.min(devicePixelRatio || 1, 2); cv.width = cv.height = Math.round(w * r); S = cv.width / ALL; paint(); draw(calm.matches ? T.launch + T.fly * .6 : clock); }).observe(cv);
  new IntersectionObserver(([e]) => { on = e.isIntersecting && !calm.matches; last = 0; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(cv);
}
