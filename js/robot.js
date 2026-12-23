// Simplified simulation of the robot's patrol / homing / attack logic, in a 100 x 100 arena
export function robot(cv, hitsEl, items, calm) {
  const g = cv.getContext('2d'), C = '#b79cff', IN = 9, OUT = 91, R = 6;
  let S = 0, t0 = 0, on = false, raf = 0;
  const bot = { x: 32, y: 66, a: -.5 }, obj = { x: 66, y: 36, on: true, fade: 1 };
  let state = 'patrol', hits = 0, step = 'drive', clock = 0, turn = 0, sweep = 0, wait = 0, aim = 0;
  const ang = a => Math.atan2(Math.sin(a), Math.cos(a));
  const set = s => { state = s; items.forEach(li => li.classList.toggle('on', li.dataset.st === s)); };
  const count = n => { hits = n; hitsEl.textContent = n; if (n) hitsEl.animate([{ color: C, textShadow: `0 0 12px ${C}, 0 0 4px ${C}` }, { color: C, textShadow: `0 0 12px ${C}, 0 0 4px ${C}`, offset: .3 }, { textShadow: '0 0 12px transparent, 0 0 4px transparent' }], { duration: 1000, easing: 'ease-out' }); };
  const edge = () => { const x = bot.x + Math.cos(bot.a) * R, y = bot.y + Math.sin(bot.a) * R; return x < IN || x > OUT || y < IN || y > OUT; };
  const move = d => { bot.x += Math.cos(bot.a) * d; bot.y += Math.sin(bot.a) * d; };
  const retreat = () => { step = 'back'; clock = .225; turn = (Math.random() < .5 ? -1 : 1) * (1.9 + Math.random() * 1.1); };
  const inFront = () => { const dx = obj.x - bot.x, dy = obj.y - bot.y, d = Math.hypot(dx, dy); return obj.on && d < 70 && Math.abs(ang(Math.atan2(dy, dx) - bot.a)) < Math.PI / 2; };
  // Anything touching the front is carried along between the pencils
  const push = () => {
    if (!obj.on) return;
    const dx = obj.x - bot.x, dy = obj.y - bot.y, f = dx * Math.cos(bot.a) + dy * Math.sin(bot.a), s = -dx * Math.sin(bot.a) + dy * Math.cos(bot.a);
    if (f > 0 && f < R + 4 && Math.abs(s) < 7) { const k = s * .8; obj.x = bot.x + Math.cos(bot.a) * (R + 4) - Math.sin(bot.a) * k; obj.y = bot.y + Math.sin(bot.a) * (R + 4) + Math.cos(bot.a) * k; }
    else { const d = Math.hypot(dx, dy); if (d < R + 3.5) { obj.x = bot.x + dx / d * (R + 3.5); obj.y = bot.y + dy / d * (R + 3.5); } }
    if (obj.x < IN || obj.x > OUT || obj.y < IN || obj.y > OUT) { obj.on = false; wait = 1.6; }
  };
  function tick(dt) {
    if (!obj.on) {
      obj.fade = Math.max(0, obj.fade - dt * 1.4); wait -= dt;
      if (wait <= 0) { do { obj.x = 24 + Math.random() * 52; obj.y = 24 + Math.random() * 52; } while (Math.hypot(obj.x - bot.x, obj.y - bot.y) < 28); obj.on = true; }
    } else obj.fade = Math.min(1, obj.fade + dt * 2);
    if (step === 'back') { move(-40 * dt); push(); if ((clock -= dt) <= 0) step = 'turn'; return; }
    if (step === 'turn') {
      const d = Math.sign(turn) * Math.min(Math.abs(turn), 6.4 * dt); bot.a += d; turn -= d;
      if (Math.abs(turn) < .001) { step = 'drive'; if (state === 'attack') { count(0); set('patrol'); } else if (hits >= 4) { set('homing'); step = 'sweep'; sweep = 0; } }
      return;
    }
    if (state === 'homing') {
      if (step === 'sweep') { if ((sweep += dt / 1.7) >= 1) { if (inFront()) step = 'aim'; else { count(0); set('patrol'); step = 'drive'; } } return; }
      aim = ang(Math.atan2(obj.y - bot.y, obj.x - bot.x) - bot.a);
      if (Math.abs(aim) < .03) { set('attack'); step = 'drive'; } else bot.a += Math.sign(aim) * Math.min(Math.abs(aim), (Math.abs(aim) > .35 ? 2 : .7) * dt);
      return;
    }
    move((state === 'attack' ? 64 : 52) * dt); push();
    if (edge()) { if (state === 'patrol') count(hits + 1); retreat(); }
  }
  function draw() {
    const k = S / 100; g.setTransform(k * devicePixelRatio, 0, 0, k * devicePixelRatio, 0, 0); g.clearRect(0, 0, 100, 100);
    g.lineWidth = 1.4; g.strokeStyle = '#5b5a56'; g.strokeRect(IN - 2, IN - 2, OUT - IN + 4, OUT - IN + 4);
    if (step === 'sweep') {
      g.save(); g.beginPath(); g.rect(IN - 2, IN - 2, OUT - IN + 4, OUT - IN + 4); g.clip();
      const a = bot.a - Math.PI / 2 + Math.PI * sweep;
      g.fillStyle = 'rgb(183 156 255/.1)'; g.beginPath(); g.moveTo(bot.x, bot.y); g.arc(bot.x, bot.y, 70, bot.a - Math.PI / 2, a); g.fill();
      g.strokeStyle = C; g.lineWidth = .7; g.beginPath(); g.moveTo(bot.x, bot.y); g.lineTo(bot.x + Math.cos(a) * 70, bot.y + Math.sin(a) * 70); g.stroke(); g.restore();
    }
    g.globalAlpha = obj.fade; g.fillStyle = '#c9c5ba'; g.beginPath(); g.arc(obj.x, obj.y, 3.4, 0, 7); g.fill(); g.globalAlpha = 1;
    g.save(); g.translate(bot.x, bot.y); g.rotate(bot.a);
    g.fillStyle = '#f4b942'; for (const [x, y] of [[-4.6, -6.2], [1.4, -6.2], [-4.6, 4.2], [1.4, 4.2]]) g.fillRect(x, y, 3.6, 2);
    g.fillStyle = '#26252b'; g.strokeStyle = C; g.lineWidth = .8; g.beginPath(); g.roundRect(-6, -4.4, 12, 8.8, 3.4); g.fill(); g.stroke();
    g.strokeStyle = '#f4b942'; g.lineWidth = 1; g.beginPath(); g.moveTo(4, -4); g.lineTo(11, -6.6); g.moveTo(4, 4); g.lineTo(11, 6.6); g.stroke();
    g.fillStyle = '#6ea0ff'; g.fillRect(3.4, -2.2, 1.8, 4.4); g.restore();
  }
  const loop = t => { const dt = Math.min(.05, (t - t0) / 1000); t0 = t; tick(dt); draw(); raf = on ? requestAnimationFrame(loop) : 0; };
  new ResizeObserver(() => { S = cv.clientWidth; if (!S) return; cv.width = cv.height = S * devicePixelRatio; draw(); }).observe(cv);
  new IntersectionObserver(([e]) => { on = e.isIntersecting && !calm.matches; if (on && !raf) { t0 = performance.now(); raf = requestAnimationFrame(loop); } }).observe(cv);
  set('patrol');
}
