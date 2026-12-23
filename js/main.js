import { SECTIONS } from './wing-sections.js';
import { robot } from './robot.js';
import { survey } from './survey.js';
import { letters, nav } from './motion.js';

/* ---- Visitor counts (GoatCounter, set up in index.html). Does nothing where that script is absent. ---- */
const waiting = [];
const count = hit => { const g = window.goatcounter; if (g?.count) g.count(hit); else if (g) waiting.push(hit); };
document.querySelector('#stats')?.addEventListener('load', () => waiting.splice(0).forEach(count));
const clicked = (el, path, title) => el.addEventListener('click', () => count({ path, title, event: true }));

/* ---- Contact links: fill these in. Empty ones stay hidden. ---- */
const LINKS = {
  'ethandiaznm@gmail.com': 'mailto:ethandiaznm@gmail.com',
  LinkedIn: 'https://www.linkedin.com/in/diazethan',
};
const RESUME = 'assets/ethan-diaz-resume.pdf'; // opened from the Resume page

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

$('#links').replaceChildren(...Object.entries(LINKS).filter(([, u]) => u).map(([name, url], i) => {
  const a = document.createElement('a');
  a.href = url; a.className = i ? 'btn quiet' : 'btn hot'; a.textContent = name;
  clicked(a, url.startsWith('mailto') ? 'click-email' : `click-${name.toLowerCase()}`, name);
  if (!url.startsWith('mailto')) { a.target = '_blank'; a.rel = 'noopener'; }
  // Many people have no mail app set up, so the click also copies the address and says so
  else a.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(name); } catch {
      // Older or stricter browsers: copy through a hidden text box instead
      const t = document.createElement('textarea'); t.value = name; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select();
      const ok = document.execCommand('copy'); t.remove(); if (!ok) return;
    }
    a.style.minWidth = `${a.offsetWidth}px`; a.style.justifyContent = 'center'; a.setAttribute('aria-live', 'polite'); a.textContent = 'Email copied';
    clearTimeout(a._t); a._t = setTimeout(() => { a.textContent = name; }, 2200);
  });
  return a;
}));

if (RESUME) { $('#pdf').href = RESUME; $('#pdf').hidden = false; clicked($('#pdf'), 'click-resume-pdf', 'Opened the resume PDF'); }

/* ---- Title letters and the nav: js/motion.js ---- */
const type = letters(calm);
const bar = nav(hash => { if (hash === '#work' || hash === '#about') type.arm($(`${hash} h2`)); else if (hash === '#top' && !now && scrollY > innerHeight) type.arm($('.name')); });

/* ---- Pages: #manta-mapper etc. open a case study, anything else is home ---- */
const home = $('#home'), cases = Object.fromEntries($$('.case').map(c => [c.id.slice(5), c]));
const HOME_TITLE = document.title;
let now = null, homeY = 0, goingBack = false;
const slug = () => { const h = location.hash.slice(1); return cases[h] ? h : null; };

function show(id) {
  home.hidden = !!id;
  for (const [k, c] of Object.entries(cases)) c.hidden = k !== id;
  document.title = id ? `${cases[id].dataset.name} | Ethan Diaz` : HOME_TITLE;
  now = id;
  count({ path: `/${id || ''}`, title: id ? cases[id].dataset.name : 'Home' });
  const target = !id && !goingBack && location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  const root = document.documentElement; root.style.scrollBehavior = 'auto';
  if (target) target.scrollIntoView(); else scrollTo(0, id ? 0 : goingBack ? homeY || $('#work').offsetTop : homeY);
  goingBack = false;
  root.style.scrollBehavior = '';
  watch(); place(); bar.open();
  if (id) type.play($('h1', cases[id])); else if (!target && scrollY < 10) type.play($('.name'));
}
function route() {
  const id = slug();
  if (id === now) return;
  if (!now) homeY = lastY;
  const from = now || id;
  const card = $(`.job[data-id="${from}"] .shot`), lead = $('.lead-img', cases[from]);
  if (!card || !lead) return document.startViewTransition && !calm.matches ? void document.startViewTransition(() => show(id)).ready.catch(() => {}) : show(id);
  if (!document.startViewTransition || calm.matches || (now && id)) return show(id);
  const [a, b] = id ? [card, lead] : [lead, card];
  a.style.viewTransitionName = 'shot';
  const t = document.startViewTransition(() => { a.style.viewTransitionName = ''; show(id); b.style.viewTransitionName = 'shot'; });
  t.ready.catch(() => {});
  t.finished.finally(() => { b.style.viewTransitionName = ''; });
}
let lastY = 0;
addEventListener('scroll', () => { if (!now) lastY = scrollY; }, { passive: true });
addEventListener('hashchange', route);
// "Back to work" returns to where the reader was in the list
$$('.back').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goingBack = true; location.hash = 'work'; }));

/* ---- Reveal on scroll ---- */
const seen = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}), { rootMargin: '0px 0px -8% 0px' });
const watch = () => $$('.rv:not(.in)').forEach(e => seen.observe(e));

// Which tab is lit: the open page, or the section in the middle of the screen
function place() {
  if (now) return bar.set(now === 'resume' ? '#resume' : '#work');
  if (bar.held()) return;
  const mid = innerHeight * .5, top = q => $(q).getBoundingClientRect().top;
  bar.set(top('#about') < mid ? '#about' : top('#work') < mid ? '#work' : '#top');
}
addEventListener('scroll', place, { passive: true }); addEventListener('scrollend', place);
[$('#work h2'), $('#about h2'), ...$$('.rh')].forEach(type.arm);

/* ---- A/B figures ---- */
$$('.demo').forEach(d => {
  const set = s => {
    d.dataset.s = s;
    $$('[data-set]', d).forEach(b => b.setAttribute('aria-pressed', b.dataset.set === s));
    $$('[data-a]', d).forEach(e => { e.textContent = e.dataset[s]; });
  };
  $$('[data-set]', d).forEach(b => b.addEventListener('click', () => set(b.dataset.set)));
  set('a');
});

/* ---- Hero: the Manta Mapper drawn from its own CAD sections ---- */
{
  const cv = $('#craft'), g = cv.getContext('2d');
  const X0 = 300, all = [...SECTIONS.slice(1).reverse().map(s => ({ ...s, y: -s.y })), ...SECTIONS];
  const loops = all.map(s => s.p.map(([x, z]) => [s.y, x - X0, z]));
  const N = loops[0].length, spans = [0, 4, 8, 13, 19, 23].map(k => loops.map(l => l[k % N]));
  let w = 0, h = 0, grow = calm.matches ? 1 : 0, t0 = 0, on = false, raf = 0;
  // Air passing over the wing: an illustration, not a CFD result. Lines behind the wing are drawn first, those above it last.
  const STEPS = 36;
  const paths = loops.filter((_, i) => i % 2 === 0).map((l, i) => {
    const y = l[0][0], top = l.slice(0, 14), a = top[0], b = top[13], p = [];
    for (let k = 0; k < 9; k++) { const t = k / 9; p.push([y, a[1] - 620 * (1 - t), a[2] + 26 * t * t * t]); }
    for (const q of top) p.push([y, q[1], q[2] + 16]);
    for (let k = 1; k <= 16; k++) { const t = k / 16; p.push([y * (1 + .03 * t), b[1] + 880 * t, b[2] + 16 - 70 * t]); }
    const L = [0]; for (let k = 1; k < p.length; k++) L.push(L[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1], p[k][2] - p[k - 1][2]));
    const len = L.at(-1), even = [];
    for (let k = 0, j = 0; k <= STEPS; k++) {
      const s = len * k / STEPS; while (j < p.length - 2 && L[j + 1] < s) j++;
      const f = (s - L[j]) / (L[j + 1] - L[j]); even.push(p[j].map((v, c) => v + (p[j + 1][c] - v) * f));
    }
    return { p: even, a: Math.round(STEPS * L[8] / len), b: Math.round(STEPS * L[22] / len), off: (i * .618) % 1, spd: .85 + .3 * ((i * .377) % 1) };
  });
  const HUES = [[0, '255,122,89'], [.3, '255,122,89'], [.46, '255,190,168'], [.6, '190,206,250'], [.75, '110,160,255'], [1, '110,160,255']];
  const ramp = (q, k) => { // colour along the line, fading out at both ends
    const n = q.length - 1, c = g.createLinearGradient(q[0][0], q[0][1], q[n][0], q[n][1]);
    for (const [t, rgb] of HUES) c.addColorStop(t, `rgba(${rgb},${t === 0 || t === 1 ? 0 : k})`);
    return c;
  };
  const TAIL = .3, BITS = 9;
  function air(q, line, time, over) {
    if (grow < .55) return;
    const n = STEPS, { a, b, off, spd } = line, fade = Math.min(1, (grow - .55) / .45);
    const at = f => { const i = Math.min(n - 1, f | 0), t = f - i, u = q[i], v = q[i + 1]; return [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]; };
    const trace = (f0, f1) => { const m = at(f0); g.moveTo(m[0], m[1]); for (let i = Math.floor(f0) + 1; i < f1; i++) g.lineTo(q[i][0], q[i][1]); const e = at(f1); g.lineTo(e[0], e[1]); };
    const parts = over ? [[a, b]] : [[0, a], [b, n]];
    g.strokeStyle = line.c; g.globalAlpha = .12 * fade; g.lineWidth = 1;
    g.beginPath(); for (const [f0, f1] of parts) trace(f0, f1); g.stroke();
    // The streak: its position is continuous, so it glides instead of stepping from segment to segment
    const head = ((calm.matches ? .7 : time / 6200 * spd) + off) % 1 * (1 + TAIL) * n, bit = TAIL * n / BITS;
    g.lineWidth = 1.5;
    for (let k = 0; k < BITS; k++) {
      g.beginPath(); let any = false;
      for (const [f0, f1] of parts) { const u = Math.max(f0, head - (k + 1) * bit), v = Math.min(f1, head - k * bit); if (v > u) { trace(u, v); any = true; } }
      if (any) { g.globalAlpha = .8 * fade * (k ? (1 - k / BITS) ** 1.5 : .55); g.stroke(); }
    }
    g.globalAlpha = 1;
  }
  // One fixed size that fits at both ends of the sway, so the aircraft turns without appearing to pulse
  const MID = Math.PI + .8, SWAY = .2;
  let size1 = 1, mid = [[0, 0], [0, 0], [0, 0]];
  function draw(time, fit) {
    // Nose toward the bottom-left corner, with a slow sway either side
    const a = fit ?? MID + (calm.matches ? 0 : Math.sin(time / 5200) * SWAY), tilt = 1.02;
    const ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt), reach = grow * 1300;
    let sc = 1, ox = 0, oy = 0;
    const P = ([y, x, z]) => {
      const u = y * ca - x * sa, v = y * sa + x * ca, d = v * st - z * ct;
      const k = 3600 / (3600 - v * ct);
      return [ox + u * sc * k, oy + d * sc * k, v];
    };
    if (fit !== undefined) { // measure the outline at this angle
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const l of loops) for (const i of [0, 4, 13, 23]) { const p = P(l[i]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      return { s: Math.min(w * .84 / (x1 - x0), h * .66 / (y1 - y0), w / 2100), c: [(x0 + x1) / 2, (y0 + y1) / 2] };
    }
    sc = size1;
    const e = (a - MID) / SWAY, c = k => mid[1][k] + e * (mid[2][k] - mid[0][k]) / 2 + e * e * ((mid[2][k] + mid[0][k]) / 2 - mid[1][k]);
    ox = w / 2 - sc * c(0); oy = h * .47 - sc * c(1);
    const flow = paths.map(l => l.p.map(P)); flow.forEach((q, i) => { paths[i].c = ramp(q, 1); });
    g.clearRect(0, 0, w, h); g.lineJoin = 'round';
    flow.forEach((q, i) => air(q, paths[i], time, false));
    for (const l of loops) {
      const show = Math.min(1, (reach - Math.abs(l[0][0])) / 120); if (show <= 0) continue;
      const q = l.map(P), near = (q[0][2] + 1100) / 2200;
      g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
      g.globalAlpha = show; g.fillStyle = 'rgba(13,13,13,.72)'; g.fill();
      const le = q[0], te = q[13], c = g.createLinearGradient(le[0], le[1], te[0], te[1]);
      c.addColorStop(0, '#ff6a45'); c.addColorStop(.3, '#ffb59c'); c.addColorStop(.55, '#dfe3ee'); c.addColorStop(1, '#4f86ff');
      g.globalAlpha = show * (.4 + .6 * Math.max(0, Math.min(1, near))); g.strokeStyle = c; g.lineWidth = 1.15; g.stroke(); g.globalAlpha = 1;
    }
    spans.forEach((s, i) => {
      const q = s.filter(p => Math.abs(p[0]) <= reach).map(P);
      g.beginPath(); q.forEach((p, j) => j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
      g.strokeStyle = i === 0 ? '#ff7a59' : i === 3 ? '#6ea0ff' : 'rgba(243,242,238,.18)'; g.stroke();
    });
    flow.forEach((q, i) => air(q, paths[i], time, true));
  }
  function tick(t) {
    if (!t0) t0 = t;
    const p = Math.min(1, (t - t0) / 1900); if (!calm.matches) grow = 1 - (1 - p) ** 3;
    draw(t);
    raf = on && !calm.matches ? requestAnimationFrame(tick) : 0;
  }
  const size = new ResizeObserver(() => {
    const r = Math.min(devicePixelRatio || 1, 2), b = cv.getBoundingClientRect(); if (!b.width) return;
    w = b.width; h = b.height; cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0);
    const m = [-1, -.5, 0, .5, 1].map(k => draw(0, MID + k * SWAY));
    size1 = Math.min(...m.map(o => o.s)); mid = [m[0].c, m[2].c, m[4].c];
    draw(performance.now());
  });
  size.observe(cv);
  const vis = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); });
  vis.observe(cv);
}

// resume timeline: the line fills to 62% of the screen height
{
  const rail = $('.roles'), cards = $$('.roles .role'), top = $('.open');
  let due = false;
  const fill = () => {
    due = false;
    const b = rail.getBoundingClientRect(); if (!b.height) return;
    top.style.setProperty('--o', Math.min(1, scrollY / (innerHeight * .75)).toFixed(3)); // the opening drifts back as you leave it
    const y = innerHeight * .62, end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    rail.style.setProperty('--p', end ? 1 : Math.max(0, Math.min(1, (y - b.top - 44) / (b.height - 88))).toFixed(4));
    cards.forEach(c => c.classList.toggle('lit', end || c.getBoundingClientRect().top + 44 < y));
  };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(fill); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); new ResizeObserver(ask).observe(rail);
  $$('.stops button').forEach(b => b.addEventListener('click', () => cards[b.dataset.to].scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' })));
}
robot($('#sim'), $('#hits'), $$('#case-clearing-robot .states li'), calm);
survey($('#survey'), $$('#case-manta-mapper .states li'), $$('.tally dd'), calm);
show(slug());
