// Scrolling is the camera. Each stop is one sentence, and going deeper is one long zoom.
const film = (() => {
  const stage = $('#stage'), cap = $('#caption'), nav = $('#depth'), len = $('#length'), TALL = Math.max(420, innerHeight) * .8, STEP = () => TALL, stops = [], at = [];
  SCENES.forEach((s, k) => { s.layer = $('#' + s.id); s.first = stops.length; s.say.forEach((c, i) => stops.push({ s, k, i, c })); s.init?.(); });
  // The way back up passes every layer, so it gets more room to scroll.
  stops.forEach((st, i) => at.push(i ? at[i - 1] + (st.s.out && !st.i ? 3 : 1) : 0));
  const UP = [top_, ...SCENES.slice(2, -1)], PASSED = ['every byte', 'the manual', 'the proof', 'the code', 'the minus sign', 'the gap'];
  const last = stops.length - 1; let W, H, shown = '', dirty = true, prev = 0, touching = false, still = 0, ride = null, way = 1, wasY = 0, aim = 0;
  $('#who').innerHTML = `<svg viewBox="-34 -112 68 116">${robot(MALLORY, 0, 0, 'sly')}</svg><span>${MAL}, an AI agent.<br>Wants $9.99 + 2¢.</span><svg viewBox="-46 -112 92 116">${guard(0, 0, -1)}</svg><span>${SHAFI} guards the vault.<br>Now she's looking inside.</span>`;
  nav.innerHTML = SCENES.map((s, i) => `<button type="button" data-i="${i}"><span>${s.name}</span></button>`).join('');
  const yOf = p => { const a = Math.min(Math.floor(p), last), b = Math.min(a + 1, last); return mix(at[a], at[b], p - a) * STEP(); };
  const where = () => { const y = clamp(scrollY / STEP(), 0, at[last]); let a = 0; while (a < last && at[a + 1] <= y + 1e-6) a++; return a === last ? last : a + (y - at[a]) / (at[a + 1] - at[a]); };
  const size = () => { W = SCENES[0].layer.clientWidth; H = SCENES[0].layer.clientHeight; len.style.height = at[last] * STEP() + innerHeight + 'px'; dirty = true; fit(); };
  // On a short screen, shrink a panel until it fits.
  function fit() { for (const q of ['.title', '.stone', '.steps', '.chipwrap', '.manual', '.bytes', '.byte', '.map', '.lastline', '.ask3', '.name']) for (const e of $$(q)) { e.style.zoom = 1; const c = [...e.children].map(x => x.getBoundingClientRect()).filter(x => x.height), k = e.closest('.layer').getBoundingClientRect().height / H, need = (Math.max(...c.map(x => x.bottom)) - Math.min(...c.map(x => x.top))) / k + 10; if (need > H) e.style.zoom = H / need; } }
  function go(i, quick) {
    i = clamp(i, 0, last); aim = i; const from = scrollY, to = yOf(i), p = where(), a = Math.round(p), out = stops[i].s.out && !stops[i].i && p < i && p > i - 1.01, cross = stops[i].k !== stops[a].k || Math.abs(i - p) > .5 && stops[i].k !== stops[clamp(Math.floor(p), 0, last)].k;
    const t0 = performance.now(), ms = out ? 5600 * Math.max(.2, i - p) : cross ? 1500 : 850; ride = null;
    if (calm || quick) { scrollTo(0, to); return; }
    const mine = ride = {}; (function step(now) { if (ride !== mine) return; const f = clamp((now - t0) / ms); scrollTo(0, mix(from, to, f)); if (f < 1) requestAnimationFrame(step); else ride = null; })(t0);
  }
  // Shafi is one figure for the whole film. She stays her own size while the world grows around her.
  stage.insertAdjacentHTML('beforeend', '<svg id="shafi" aria-hidden="true"><g></g></svg>'); const body = $('#shafi g'), me = { x: 0, y: 0, k: 0, o: 0, a: 0 }; let face = '';
  function walk(target, fly, dt, now, lamp) {
    const g = calm ? 1 : 1 - Math.exp(-dt / (fly ? 190 : 130)), top = SCENES[0].layer.offsetTop, to = target && { ...target, y: target.y + top }, far = to && me.o > .02 ? Math.hypot(to.x - me.x, to.y - me.y) : 0;
    if (to) { if (me.o < .02) Object.assign(me, { x: to.x, y: to.y, k: to.k }); for (const q of ['x', 'y', 'k']) me[q] += (to[q] - me[q]) * g; }
    me.o += ((to ? 1 : 0) - me.o) * g; me.a += ((fly && !calm ? Math.sin(now / 260) * 9 : 0) - me.a) * g; const hop = !fly && far > 6 && !calm ? Math.abs(Math.sin(now / 75)) * 7 * me.k : 0;
    if (to) { const f = [to.look, to.mood, lamp].join(); if (f !== face) { face = f; body.innerHTML = guard(0, 0, to.look, to.mood, lamp); } }
    body.setAttribute('transform', `translate(${me.x.toFixed(2)} ${(me.y - hop).toFixed(2)}) rotate(${me.a.toFixed(2)} 0 -50) scale(${me.k.toFixed(4)})`); body.style.opacity = me.o; body.style.visibility = me.o < .02 ? 'hidden' : '';
  }
  const ZOOM = Math.log(calm ? 1 : 16);
  function place(s, f, fx, fy, px, py, o) { const k = Math.exp(f * ZOOM); s.layer.style.transform = f ? `translate(${px - fx * k}px,${py - fy * k}px) scale(${k})` : ''; s.layer.style.opacity = o; }
  // f of the way from inside A to all of B, with B hidden in one spot of A.
  function dive(A, ai, B, bi, f, now) {
    if (f < 1) A.draw(ai, W, H, now); if (f > 0) B.draw(bi, W, H, now);
    const [x, y] = A.focus(W, H), px = mix(x, W / 2, f), py = mix(y, H / 2, f); place(A, f, x, y, px, py, 1 - seg(f, .35, .8)); place(B, f - 1, W / 2, H / 2, px, py, seg(f, .3, .7));
  }
  function frame(now) {
    requestAnimationFrame(frame); const p = where(), a = Math.min(Math.floor(p), last - (last > 0)), A = stops[a], B = stops[a + 1], cross = A.k !== B.k, out = cross && B.s.out, q = p - a, f = out ? ease((q - .03) / .94) : ease((q - .12) / .76), on = f < .5 ? A : B, dt = Math.min(60, now - prev); prev = now;
    stage.inert = scrollY > yOf(last) + 40;
    // A scroll that stops halfway finishes the way it was going.
    if (!ride && !touching && now - still > 200 && q > .01 && q < .99) go(way > 0 ? Math.ceil(p) : Math.floor(p));
    const fly = cross && f > .04 && f < .96, stand = () => walk(fly ? { x: W / 2, y: H / 2 + 50, k: .85, look: 0, mood: out ? 'glad' : 'shock' } : on.s.her(on === A && !cross ? A.i + f : on.i, W, H), fly, dt, now, on.k > 0);
    if (!dirty && !on.s.live && frame.p === p) return stand(); frame.p = p; dirty = false;
    // Out of the last bit, through every layer, and back to the row.
    const up = out && f > 0 && f < 1 && !calm, z = up ? (UP.length - 1) * (1 - f) : 0, n = Math.min(Math.floor(z), UP.length - 2), l = z - n, fl = mix(l, ease(l), .7), seen = up ? [fl < 1 && UP[n], fl > 0 && UP[n + 1]] : [(f < 1 || !cross) && A.s, f > 0 && B.s];
    for (const s of SCENES) { const vis = seen.includes(s); if (!vis && s.layer.style.visibility !== 'hidden') { s.layer.style.visibility = 'hidden'; s.left = true; s.t0 = 0; } if (vis) s.layer.style.visibility = 'visible'; s.dt = dt; s.up = up; s.here = !up && (!cross || f === 0 || f === 1); }
    if (up) dive(UP[n], n ? rest(UP[n]) : 0, UP[n + 1], rest(UP[n + 1]), fl, now);
    else if (!cross) { place(A.s, 0, 0, 0, 0, 0, 1); A.s.draw(A.i + f, W, H, now); }
    else if (out) { const s = f < 1 ? A : B; place(s.s, 0, 0, 0, 0, 0, 1); s.s.draw(s.i, W, H, now); }
    else dive(A.s, A.i, B.s, B.i, f, now);
    stand();
    if (up) say('up' + Math.round(UP.length - 1 - z), a + (f > .5)); else say(f < .5 ? a : a + 1, f < .5 ? a : a + 1);
  }
  const rest = s => s.back ?? s.say.length - 1; // what a layer shows on the way back up
  function say(key, i) {
    if (key === shown) return; const quick = shown === '', st = stops[i], n = key[0] === 'u' && +key.slice(2); shown = key;
    if (n !== false) cap.innerHTML = `Put that bit back. Now Shafi heads straight up, and checks what holds. <span class="ok">${PASSED.slice(0, n).map(x => `<span style="white-space:nowrap">✓ ${x}</span>`).join(' &nbsp; ')}</span>`;
    else { cap.classList.add('off'); setTimeout(() => { if (shown !== key) return; cap.innerHTML = typeof st.c === 'function' ? st.c() : st.c; cap.classList.remove('off'); }, quick || calm ? 0 : 200); }
    if (n !== false) cap.classList.remove('off');
    $('#who').hidden = st.k === 0; $('#prev').disabled = i === 0; $$('button', nav).forEach((b, k) => k === st.k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    history.replaceState(null, '', st.k ? '#' + st.s.id + (st.s.tag?.(st.i) || '') : location.pathname + location.search);
  }
  addEventListener('scroll', () => { still = performance.now(); if (scrollY !== wasY) way = scrollY - wasY; wasY = scrollY; }, { passive: true });
  for (const t of ['wheel', 'touchstart']) addEventListener(t, () => { ride = null; still = performance.now(); if (t === 'touchstart') touching = true; }, { passive: true });
  for (const t of ['touchend', 'touchcancel']) addEventListener(t, () => { touching = false; still = performance.now(); }, { passive: true });
  addEventListener('keydown', e => { if (e.target.matches('input') || $('#egg').open || e.metaKey || e.ctrlKey || e.altKey) return; const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key] || (e.key === ' ' && !e.target.matches('button,a,summary,.shafi,.mallory') ? 1 : 0); if (!d || scrollY > yOf(last) + 40) return; e.preventDefault(); next(d); });
  const next = d => { const i = ride ? aim : Math.round(where()); if (d > 0 && i === last) $('#end').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); else go(i + d); };
  // A name tells you where it comes from.
  document.body.insertAdjacentHTML('beforeend', '<div id="tip" role="tooltip" hidden></div>'); const tip = $('#tip');
  const NAMED = { shafi: 'Named after Shafi Goldwasser, who shared the 2012 Turing Award. She helped invent proofs that show something is true and give nothing else away.', mallory: 'Fictitious. In security stories, the attacker is traditionally called Mallory. This one has a riddle for you: click the name.' };
  const tell = e => { const n = e.target.closest?.('.shafi,.mallory'); if (!n || $('#egg').open) { tip.hidden = true; return; } tip.textContent = NAMED[n.matches('.shafi') ? 'shafi' : 'mallory']; tip.hidden = false; const q = n.getBoundingClientRect(), b = tip.getBoundingClientRect(); tip.style.left = clamp(q.left + q.width / 2 - b.width / 2, 10, innerWidth - b.width - 10) + 'px'; tip.style.top = (q.top > b.height + 14 ? q.top - b.height - 10 : q.bottom + 10) + 'px'; };
  for (const t of ['mouseover', 'focusin', 'click']) document.addEventListener(t, tell); addEventListener('scroll', () => tip.hidden = true, { passive: true }); document.addEventListener('focusout', () => tip.hidden = true);
  $('#next').onclick = () => next(1); $('#prev').onclick = () => next(-1); nav.onclick = e => { const b = e.target.closest('button'); if (b) go(SCENES[b.dataset.i].first, true); };
  addEventListener('resize', size); document.fonts?.ready.then(() => { fit(); dirty = true; });
  size(); history.scrollRestoration = 'manual'; const [id, ...more] = location.hash.slice(1).split('-'), h = SCENES.find(s => s.id === id); if (h) scrollTo(0, yOf(h.first + (h.open?.(more) || 0))); requestAnimationFrame(frame);
  return { go, stops, where, yOf, redraw: () => dirty = true, retell: () => shown = 0, tag: s => history.replaceState(null, '', '#' + s) };
})();
