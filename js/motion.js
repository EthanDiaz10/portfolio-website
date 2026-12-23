// Rising letters in page titles, and the folding nav with a highlight that glides between tabs
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---- Letters ---- */
export function letters(calm) {
  const done = new WeakSet(), timers = new WeakMap();
  // Words stay whole so lines still wrap normally. The plain text is kept for screen readers.
  const split = h => {
    if (done.has(h)) return;
    const box = document.createElement('span'), plain = document.createElement('span'), said = [];
    let n = 0;
    for (const node of [...h.childNodes]) {
      if (node.nodeName === 'BR') { box.append(node.cloneNode()); continue; }
      for (const word of node.textContent.split(/(\s+)/)) {
        if (!word) continue;
        if (!word.trim()) { box.append(' '); continue; }
        const w = document.createElement('span'); w.className = 'w'; said.push(word);
        for (const ch of word) { const c = document.createElement('span'); c.textContent = ch; c.style.setProperty('--l', n++); w.append(c); }
        box.append(w);
      }
    }
    box.setAttribute('aria-hidden', 'true'); plain.className = 'sr'; plain.textContent = said.join(' ');
    h.replaceChildren(plain, box); h.classList.add('split');
    h.style.setProperty('--s', `${Math.min(34, 520 / n).toFixed(1)}ms`);
    done.add(h);
  };
  const play = h => {
    if (!h || calm.matches) return;
    split(h); h.classList.remove('armed', 'play'); void h.offsetWidth; h.classList.add('play');
    clearTimeout(timers.get(h)); timers.set(h, setTimeout(() => h.classList.remove('play'), 1600));
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); play(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  // Hide a heading until it scrolls into view, then play it
  const arm = h => {
    if (!h || calm.matches) return;
    split(h); h.classList.remove('play'); h.classList.add('armed'); io.unobserve(h); io.observe(h);
  };
  return { play, arm };
}

/* ---- Nav ---- */
export function nav(onTab) {
  const bar = $('.nav'), tabs = $$('a', bar), GAP = 2;
  const pill = document.createElement('span'), more = document.createElement('span');
  pill.className = 'pill'; more.className = 'burger';
  [pill, more].forEach(e => e.setAttribute('aria-hidden', 'true'));
  bar.prepend(pill); bar.append(more);
  let wide = [], gap = GAP, at = 0, over = -1, folded = false, y = scrollY, run = 0, hold = 0;
  const draw = () => {
    tabs.forEach((a, i) => { a.style.width = `${folded && i !== at ? 0 : wide[i]}px`; });
    bar.classList.toggle('fold', folded);
    const i = !folded && over >= 0 ? over : at;
    pill.style.width = `${wide[i]}px`;
    pill.style.transform = `translateX(${folded ? 0 : wide.slice(0, i).reduce((s, w) => s + w + gap, 0)}px)`;
  };
  const measure = () => {
    const was = folded; folded = false; bar.classList.remove('fold'); bar.classList.add('measure');
    gap = parseFloat(getComputedStyle(bar).columnGap) || 0;
    wide = tabs.map(a => Math.ceil(a.getBoundingClientRect().width)); folded = was; draw();
    void bar.offsetWidth; bar.classList.remove('measure');
  };
  const fold = f => { if (f !== folded) { folded = f; over = -1; draw(); } };
  const set = hash => {
    const i = tabs.findIndex(a => a.hash === hash);
    if (i < 0 || (i === at && tabs[i].hasAttribute('aria-current'))) return;
    tabs.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    at = i; draw();
  };
  addEventListener('scroll', () => {
    const d = scrollY - y; y = scrollY;
    if (y < 80) { run = 0; fold(false); return; }
    run = Math.sign(d) === Math.sign(run) ? run + d : d;
    if (performance.now() < hold) return;
    if (run > 24 && !bar.matches(':hover') && !bar.matches(':focus-within')) fold(true);
    else if (run < -24) fold(false);
  }, { passive: true });
  bar.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') fold(false); });
  bar.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) fold(false); });
  bar.addEventListener('pointerover', e => {
    const i = tabs.indexOf(e.target.closest('a'));
    if (e.pointerType === 'mouse' && !folded && i >= 0) { over = tabs[i].classList.contains('btn') ? -1 : i; draw(); }
  });
  bar.addEventListener('pointerleave', () => { over = -1; draw(); });
  bar.addEventListener('click', e => {
    if (folded) { e.preventDefault(); hold = performance.now() + 700; fold(false); return; } // the first tap only opens the bar
    const a = e.target.closest('a'); if (!a) return;
    hold = performance.now() + 1300; over = -1;
    if (e.detail) a.blur(); // mouse or touch, not the keyboard
    if (!a.classList.contains('btn')) set(a.hash);
    onTab(a.hash);
  });
  measure(); document.fonts?.ready.then(measure); addEventListener('resize', measure);
  // After a page change: stay open and ignore the jump in scroll position
  const open = () => { hold = Math.max(hold, performance.now() + 700); fold(false); };
  return { set, open, held: () => performance.now() < hold };
}
