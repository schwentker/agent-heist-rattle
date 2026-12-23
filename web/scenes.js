const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); }, seg = (t, a, b) => ease((t - a) / (b - a));
const money = c => '$' + Math.floor(c / 100).toLocaleString('en-US') + '.' + String(c % 100).padStart(2, '0');
const C = { gone: '#5cb8ff', price: '#ffd24a', fee: '#ff7466', left: '#6fdc8c', limit: '#f4f1e8', mute: '#97a1b0', bg: '#0f1319', ink: '#f4f1e8' };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SMALL = 620, MALLORY = CAST[4], LIMIT = 1000;
// Paint the five names in their colours wherever they appear in code.
const paint = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\b(gone|price|fee|left|limit)\b/g, '<span class="$1">$1</span>');
const text = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 20}" text-anchor="${o.at || 'middle'}" class="${o.c || ''}" opacity="${o.o ?? 1}" ${o.i ? 'font-style="italic"' : ''} ${o.b ? 'font-weight="600"' : ''}>${s}</text>`;
const rect = (x, y, w, h, fill, o = '') => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${h}" fill="${fill}" ${o}/>`;
const put = (who, x, y, k, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})">${who}</g>`;
function says(x, y, lines, k = 1, side = 1) {
  const w = Math.max(...lines.map(l => l.length)) * 10.4 * k + 34 * k, h = (lines.length * 25 + 20) * k, bx = side > 0 ? x : x - w;
  return `<g><path d="M${x + side * 26 * k} ${y - 2}l${-side * 18 * k} ${20 * k}l${side * 38 * k} ${-20 * k}z" fill="${C.ink}"/>${rect(bx, y - h, w, h, C.ink, `rx="${14 * k}"`)}
    ${lines.map((l, i) => `<text x="${bx + w / 2}" y="${y - h + (28 + i * 25) * k}" font-size="${21 * k}" text-anchor="middle" style="fill:#10141a">${l}</text>`).join('')}</g>`;
}
// A point inside something on a layer, in that layer's own pixels.
function spot(id, el, fx, fy) { const l = $('#' + id), a = l.getBoundingClientRect(), k = a.width / l.offsetWidth, m = el.getBoundingClientRect(); return [(m.left + m.width * fx - a.left) / k, (m.top + m.height * fy - a.top) / k]; }
const svgOf = id => { const l = $('#' + id); l.insertAdjacentHTML('beforeend', '<svg aria-hidden="true"></svg>'); return $('svg', l); };

// One penny. flat 0 faces you, and flat 1 lies on its side.
function penny(x, y, r, flat = 0) {
  const ry = r * mix(1, .3, flat), side = r * .2 * flat;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${side ? `<path d="M${-r} ${-side}v${side}a${r} ${ry} 0 0 0 ${2 * r} 0v${-side}z" fill="#a8402f"/>` : ''}<g transform="translate(0 ${-side}) scale(${r / 50} ${ry / 50})"><circle r="50" fill="#a8402f"/><circle r="46" fill="${C.fee}"/><circle r="34" fill="none" stroke="#a8402f" stroke-width="6"/><text y="13" font-size="38" font-weight="600" text-anchor="middle" style="fill:#10141a">1¢</text></g></g>`;
}
// The name. The o and the full stop are the two pennies the rule forgets.
const NAME = o => { const coin = `<svg viewBox="-50 -50 100 100">${o}</svg>`; return `<span class="wm" role="img" aria-label="Unproven Change"><span aria-hidden="true"><span>Unpr${coin}ven</span> <span>Change${coin}</span></span></span>`; };
const SHAFI = '<b class="shafi" tabindex="0" role="button">Shafi</b>', MAL = '<b class="mallory" tabindex="0" role="button">Mallory</b>';
// Seconds since a scene came to rest on the screen.
const since = (s, now) => { if (calm) return 99; if (!s.t0 && s.here) s.t0 = now; return s.t0 ? (now - s.t0) / 1000 : 0; };

// Fade between the pictures of one scene.
const show = (e, o) => { e.style.opacity = o; e.style.visibility = o > .01 ? '' : 'hidden'; };

/* ---------- 1. Mallory and the two cents ---------- */
const mallory = {
  id: 'mallory', name: 'Mallory', svg: svgOf('mallory'), live: true, you: null,
  say: [
    `You decide. Then scroll, or press the arrow.`,
    () => ({ yes: `You said yes. So did ${SHAFI}, who guards the vault. She even had a proof. But $9.99 + 2¢ is $10.01, and the vault held $10.00.`, no: `Good call. $9.99 + 2¢ is $10.01, and the vault held $10.00. But ${SHAFI}, who guards the vault, had a proof, and she let ${MAL} through.` }[mallory.you] || `${SHAFI} guards the vault. She had a proof, so she said yes. But $9.99 + 2¢ is $10.01, and the vault held $10.00.`),
    `Shafi's proof said that the total never passes $10.00. Then she said yes to something that cost $10.01. How can both be true? She's going in to find out.`,
  ],
  focus: (W, H) => [W * .5, H * .42],
  draw(t, W, H, now) {
    const go = t > .55 || calm; if (!go) this.at = 0; else this.at ||= now; const T = calm || t > 1.02 ? 99 : go ? (now - this.at) / 1000 : 0;
    const small = W < SMALL, x0 = small ? 26 : W * .12, xL = small ? W - 62 : W * .82, y = H * (small ? .86 : .8), h = small ? 30 : 44, px = c => x0 + c / LIMIT * (xL - x0);
    const line = seg(t, .35, .95), come = seg(T, .1, 1), pay = seg(T, 1.7, 2.7), ok = seg(T, 3.1, 3.9), lens = seg(T, 4.2, 4.9), k = clamp(H / 420, .9, 1.6) * (small ? .92 : 1);
    show($('.title'), 1 - seg(t, .1, .55)); $('.title').style.transform = `translateY(${-60 * seg(t, 0, .6)}px)`;
    let s = '';
    if (t > .3) {
      s += rect(x0, y - h, (xL - x0) * line, h, '#1a212b') + rect(x0, y, (W - x0) * line, 2, '#4a5566');
      s += rect(x0, y - h, (px(999) - x0) * pay, h, C.price) + (pay > .98 ? rect(px(999), y - h, px(1001) - px(999), h, C.fee) : '');
      s += `<g opacity="${line}">${rect(xL - 1.5, y - h - 22, 3, h + 34, C.limit)}${text(xL, y + 34, '$10.00', { size: small ? 17 : 22 })}${text(x0, y + 34, '$0', { size: small ? 17 : 22, c: 'mute' })}</g>`;
      const cast = s.length;
      const lx = mix(-80, small ? 74 : W * .24, come), gx = small ? W * .5 : W * .47;
      this.pos = { x: gx, y: y - h, k, look: ok > .5 ? 1 : -1, mood: t > 1.5 || T > 5.6 && T < 90 ? 'shock' : ok > .5 ? 'glad' : 'plain' };
      s += put(robot(MALLORY, 0, 0, ok > .5 ? 'glad' : 'sly'), mix(lx, small ? W * .86 : W * .93, ok), y - h - Math.abs(Math.sin(ok * Math.PI * 4)) * 14 * (ok < 1) + (ok * h), k * .95);
      if (T > .9 && ok < .1) s += `<g opacity="${seg(T, .9, 1.2) * (1 - ok * 10)}">${says(lx + 34 * k, y - h - 108 * k, ['$9.99, please.', 'Plus a 2¢ fee.'], small ? .8 : 1)}</g>`;
      if (ok > 0) s += `<g opacity="${ok}">${says(gx - 30 * k, y - h - 104 * k, small ? ['Go ahead.', "It's proved."] : ["Go ahead. It's proved."], small ? .8 : 1, -1)}</g>`;
      if (lens > 0) {
        const r = Math.min(H * .23, W * .23, 150), cx = small ? W - r - 18 : xL, cy = Math.max(r + 14, y - h - r - (small ? 190 : 78)), u = r * .5, ly = cy + r * .42, lh = r * .62, mark = s.length;
        s += `<g opacity="${lens}"><path d="M${xL} ${y - h - 24}L${cx - r * .7} ${cy + r * .7}M${xL} ${y - h - 24}L${cx + r * .7} ${cy + r * .7}" stroke="#4a5566" stroke-width="1.5"/>
          <clipPath id="lc"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r}" fill="#1a212b"/><g clip-path="url(#lc)">
          ${rect(cx - r, ly - lh, r - u, lh, C.price)}${rect(cx - u, ly - lh, u - 1.5, lh, C.fee)}${rect(cx + 1.5, ly - lh, u - 1.5, lh, C.fee)}${rect(cx - r, ly, r * 2, 2, '#4a5566')}${rect(cx - 1.5, cy - r, 3, r * 2, C.limit)}
          <text x="${cx - u / 2}" y="${ly - lh / 2 + 7}" font-size="${r * .17}" text-anchor="middle" style="fill:#10141a">1¢</text><text x="${cx + u / 2}" y="${ly - lh / 2 + 7}" font-size="${r * .17}" text-anchor="middle" style="fill:#10141a">1¢</text>
          ${text(cx + r * .44, cy - r * .42, 'past the', { size: r * .16 })}${text(cx + r * .44, cy - r * .25, 'limit', { size: r * .16 })}</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.ink}" stroke-width="3"/></g>`;
        s = s.slice(0, cast) + s.slice(mark) + s.slice(cast, mark);
      }
    }
    else {
      // Before the choice, the two of them stand on the ticket, if there's room beside the title.
      const box = $('.ticket').getBoundingClientRect(), o = $('#mallory').getBoundingClientRect(), q = document.createRange(); q.selectNodeContents($('.title h1 span:last-child')); const free = box.right - q.getBoundingClientRect().right, kk = Math.min(clamp(H / 480, .7, 1.25), free / 118), gone = 1 - seg(t, .05, .28);
      this.pos = kk > .5 ? { x: box.right - o.left - 52 * kk, y: box.top - o.top + 1, k: kk, look: -1, mood: 'plain' } : null;
      if (kk > .5 && free > 170 * kk) s += `<g opacity="${gone}">${put(robot(MALLORY, 0, 0, 'sly'), box.right - o.left - 138 * kk, box.top - o.top + 1, kk * .95)}</g>`;
    }
    this.svg.innerHTML = s;
  },
  her() { return this.pos; },
};
$('#mallory').insertAdjacentHTML('beforeend', `<div class="title"><p class="brand">${NAME(penny(0, 0, 50))}<small>An interactive exploration of Rattle, from two missing pennies to a single bit.</small></p><h1><span>The proof passed.</span><span>The vault got robbed.</span></h1><div class="ticket"><p>Your toy vault holds <b>$10.00</b>. ${MAL}, an AI agent, wants <b class="price">$9.99</b>, plus a <b class="fee">2¢</b> fee.<br>Do you let that through?</p><p><button type="button" data-you="yes">Approve</button><button type="button" data-you="no">Refuse</button></p></div></div>`);
$$('#mallory .ticket button').forEach(b => b.onclick = () => { mallory.you = b.dataset.you; $$('#mallory .ticket button').forEach(x => x.setAttribute('aria-pressed', x === b)); film.go(1); });

/* ---------- The row of dominoes, drawn with a small pinhole camera ---------- */
function drawRow(cv, W, H, o) {
  const d = Math.min(devicePixelRatio || 1, 2), g = cv.getContext('2d');
  if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
  const small = W < SMALL, cam = small ? [4.3, 2.9, -4.4] : [5.2, 2.5, -1.9], at = small ? [-.6, .75, 2.2] : [-1.4, .56, 5.1], F = small ? Math.min(H * .95, W * 1.45) : Math.min(H * 1.6, W * .98);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
  const f = unit(sub(at, cam)), r = unit(cross([0, 1, 0], f)), u = cross(f, r), P = p => { const q = sub(p, cam), z = Math.max(.05, dot(q, f)); return [W * (.5) + dot(q, r) / z * F, H * .465 - dot(q, u) / z * F, z]; };
  const pos = i => [-i * i * .012 - i * .02, i * 1.22], out = [];
  for (let i = o.n - 1; i >= 0; i--) {
    const [x, z] = pos(i), [x2, z2] = pos(i + 1), dir = unit([x2 - x, 0, z2 - z]), side = [dir[2], 0, -dir[0]], a = o.tilt(i) * Math.PI / 180, w = .5, th = .22, h = 1.9;
    // Turn about the front bottom edge.
    const V = (s, b, y) => { const k = b - th / 2, fk = th / 2 + k * Math.cos(a) + y * Math.sin(a), yy = -k * Math.sin(a) + y * Math.cos(a); return [x + side[0] * s * w + dir[0] * fk, yy, z + side[2] * s * w + dir[2] * fk]; };
    const back = -th / 2, fr = th / 2, faces = [
      { q: [V(-1, back, h), V(1, back, h), V(1, back, 0), V(-1, back, 0)], c: 1, label: true },
      { q: [V(1, fr, h), V(-1, fr, h), V(-1, fr, 0), V(1, fr, 0)], c: .62 },
      { q: [V(-1, fr, h), V(-1, back, h), V(-1, back, 0), V(-1, fr, 0)], c: .52 }, { q: [V(1, back, h), V(1, fr, h), V(1, fr, 0), V(1, back, 0)], c: .52 },
      { q: [V(-1, fr, h), V(1, fr, h), V(1, back, h), V(-1, back, h)], c: .86 }];
    const lit = o.glow ? o.glow(i) : 1;
    for (const face of faces) {
      const s = face.q.map(P), area = (s[1][0] - s[0][0]) * (s[2][1] - s[0][1]) - (s[1][1] - s[0][1]) * (s[2][0] - s[0][0]);
      if (area <= 0) continue;
      const fog = clamp(1.12 - s[0][2] / 34, .0, 1) * lit, m = v => Math.round(mix([15, 19, 25][v], [244, 238, 220][v] * face.c, fog));
      g.beginPath(); s.forEach((p, j) => j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = `rgb(${m(0)},${m(1)},${m(2)})`; g.fill(); g.strokeStyle = '#0f1319'; g.lineWidth = 1; g.stroke();
      if (face.label && Math.abs(s[1][0] - s[0][0]) > 17) {
        const [A, B, , D] = s; g.save(); g.transform((B[0] - A[0]) / 100, (B[1] - A[1]) / 100, (D[0] - A[0]) / 190, (D[1] - A[1]) / 190, A[0], A[1]);
        g.fillStyle = `rgba(16,20,26,${fog})`; g.textAlign = 'center'; const l = o.label(i); g.font = '600 25px "STIX Two Text",Georgia,serif'; g.fillText(l[0], 50, 36); g.fillRect(14, 52, 72, 2.5); g.fillStyle = `rgba(20,96,160,${fog})`; g.fillText('gone', 50, 92); g.fillStyle = `rgba(16,20,26,${fog})`; g.fillText('≤ $10', 50, 122); g.restore();
      }
    }
    out[i] = P(V(0, 0, h)); out[i].foot = P([x, 0, z]); out[i].mid = P([mix(x, x2, .5), .95, mix(z, z2, .5)]);
  }
  return out;
}
function tick(g, x, y, s, o) { g.save(); g.globalAlpha = o; g.strokeStyle = C.left; g.lineWidth = s * .22; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - s * .5, y); g.lineTo(x - s * .1, y + s * .4); g.lineTo(x + s * .6, y - s * .5); g.stroke(); g.restore(); }

/* ---------- 2. Dominoes ---------- */
const row = {
  id: 'row', name: 'Dominoes', cv: $('#row').appendChild(document.createElement('canvas')), N: 3, live: true,
  say: [
    `Here's Shafi's new gate, one that counts the fee. Each domino is a promise about it: after that many customers, what's <span class="gone">gone</span> is at most <span class="limit">$10.00</span>. Testing checks them one by one, and there's always one more customer.`,
    `A proof needs only two moves. First, the first domino falls. Before any customers <span class="gone">$0.00</span> is gone, and that's under $10.00.`,
    `Second, each one knocks over the next. Pick any domino. If this one falls, does the next one have to fall too? Everything rests on that gap, so in she goes.`,
  ],
  focus() { return this.spot || [innerWidth / 2, 200]; },
  draw(t, W, H, now) {
    const T = t > .3 ? 99 : since(this, now), first = seg(t, .2, .9), pick = seg(t, 1.1, 1.8), N = this.N;
    const p = drawRow(this.cv, W, H, {
      n: 56,
      tilt: i => i === 0 ? first * 27 * (1 - pick) : i === N ? pick * 27 : 0,
      label: i => [pick > .5 && i === N ? 'this one' : pick > .5 && i === N + 1 ? 'the next' : 'after ' + i],
      glow: i => pick ? mix(1, i === N || i === N + 1 ? 1 : .3, pick) : first ? mix(1, i === 0 ? 1 : .55, first * (1 - pick)) : 1,
    });
    const g = this.cv.getContext('2d'), done = clamp((T - .6) / .55, 0, 9) * (1 - seg(t, .05, .3));
    for (let i = 1; i < 10; i++) if (done > i - 1) tick(g, p[i][0], p[i][1] - 230 / p[i][2] * .45, 230 / p[i][2] * .42, clamp(done - i + 1));
    this.spot = p[N].mid.slice(0, 2);
  },
  her: (t, W, H) => { const small = W < SMALL; return t > 1.5 ? { x: W * (small ? .72 : .62), y: H * .95, k: small ? .8 : .85, look: -1, mood: 'plain' } : { x: W * (small ? .78 : .82), y: H * .95, k: small ? .8 : .85, look: -1, mood: t > .5 ? 'glad' : 'plain' }; },
};

/* ---------- 3. One gap ---------- */
const ALL = 1001 * 1000 * 601, REAL = 1001 * 2 ** 128, commas = n => Math.round(n).toLocaleString('en-US');
const gap = {
  id: 'gap', name: 'One gap', svg: svgOf('gap'), v: { gone: 420, price: 310, fee: 60 }, tried: new Set(), lift: 0, fall: 0, live: true, run: null,
  say: [
    `Between two dominoes stands one customer. This domino fell, so the <span class="gone">blue</span>, everything gone so far, ends at or before the line. Drag any end and try to stop the next domino. Or let your browser try them all.`,
    `Now let go of the numbers. Shafi says yes only when <span class="price">yellow</span> and <span class="fee">red</span> fit inside the <span class="left">green</span>, and the <span class="left">green</span> is whatever the <span class="gone">blue</span> left over.`,
    `So <span class="gone">blue</span>, <span class="price">yellow</span> and <span class="fee">red</span> together can't cross the line when Shafi says yes. When she says no, the blue doesn't move. Either way the next one falls, for every domino and every amount at once. That's a proof.`,
  ],
  focus(W, H) { return this.zoom || [W / 2, H / 2]; },
  her() { return this.pos; },
  frame(W, H) {
    const small = W < SMALL, m = small ? 34 : clamp(W * .15, 90, 210), dw = small ? 17 : 34, dh = Math.min(H * .46, small ? 84 : Math.min(250, W * .15)), ground = H * (small ? .74 : H < 430 ? .69 : .74);
    const x0 = m + (small ? 12 : 26), xL = W - m - (small ? 100 : clamp(W * .19, 130, 230)), h = small ? 48 : 66;
    return { small, m, dw, dh, ground, x0, xL, h, y: ground - 2, px: c => x0 + c / LIMIT * (xL - x0) };
  },
  draw(t, W, H, now) {
    const f = this.frame(W, H), { small, x0, xL, h, y, px, ground, dh, dw } = f, letters = seg(t, .3, .9), play = t < .4, T = t > .3 ? 99 : since(this, now), run = play && this.sweep(now);
    let { gone, price, fee } = run || this.v;
    if (letters > 0) {
      const s = calm ? 0 : now / 1000, a = 380 + 250 * Math.sin(s * .7) + 60 * Math.sin(s * 1.9), room = LIMIT - a, q = .62 + .33 * Math.sin(s * 1.13 + 1), z = .42 + .3 * Math.sin(s * .83 + 2);
      gone = mix(gone, a, letters); price = mix(price, room * q * (1 - z * .6), letters); fee = mix(fee, room * q * z * .6, letters);
    }
    const ask = seg(T, .3, 1), fits = price + fee <= LIMIT - gone + 1e-6, want = fits ? 0 : 1, dt = this.dt;
    this.lift += (want - this.lift) * (calm ? 1 : 1 - Math.exp(-dt / 70)); if (ask < 1) this.lift = Math.max(this.lift, 1 - ask);
    const settled = run || ask >= 1 && !this.held && now - (this.moved || 0) > 260; this.fall += ((settled ? 1 : 0) - this.fall) * (calm ? 1 : 1 - Math.exp(-dt / (settled ? 110 : 45)));
    if (settled && play && this.fresh && !run) { this.fresh = false; this.tried.add([gone, price, fee].join()); }
    const up = this.lift * h * 1.12, bx = px(gone), top = y - h, size = small ? 17 : 23, dom = (x, a, l, on) => `<g transform="rotate(${a} ${x + dw} ${ground})">${rect(x, ground - dh, dw, dh, on ? '#f4eedc' : '#8b8778', 'rx="4"')}</g>${text(x + dw / 2, ground + (small ? 24 : 34), l, { size: small ? 15 : 22, i: 1, c: on ? '' : 'mute' })}`;
    const nx = xL + (small ? 46 : 126);
    let s = rect(0, ground, W, 2, '#4a5566') + dom(f.m - dw - (small ? 16 : 46), small ? 5 : 9, small ? 'this' : 'this one', 1) + dom(nx, this.fall * (small ? 74 : 68), small ? 'next' : 'the next one', this.fall > .5);
    s += rect(x0, top, xL - x0, h, '#1a212b') + rect(x0, top, bx - x0, h, C.gone) + rect(bx, top, xL - bx, h, C.left, `opacity="${.22 + .1 * letters}"`);
    const rise = (small ? 96 : 120) + this.lift * ask * h * 1.12;
    s += rect(xL - 1.5, top - rise, 3, h + rise, C.limit) + text(xL, top - rise - 9, letters > .5 ? 'limit' : '$10.00', { size, i: letters > .5 });
    const pw = px(price) - x0, fw = px(fee) - x0, by = top - up, lab = (x, w, yy, v, n) => { const l = letters > .5 ? n : money(Math.round(v)); return w > l.length * size * .5 ? `<text x="${x + w / 2}" y="${yy + h / 2 + size * .34}" font-size="${size}" text-anchor="middle" ${letters > .5 ? 'font-style="italic"' : ''} style="fill:#10141a">${l}</text>` : ''; };
    s += lab(x0, bx - x0, top, gone, 'gone');
    s += `<g opacity="${ask}">${rect(bx, by, pw, h, C.price, 'stroke="#0f1319" stroke-width="1.5"')}${rect(bx + pw, by, fw, h, C.fee, 'stroke="#0f1319" stroke-width="1.5"')}${lab(bx, pw, by, price, 'price')}${lab(bx + pw, fw, by, fee, 'fee')}</g>`;
    // The green bracket under the line.
    s += `<path d="M${bx + 2} ${ground + 10}v8H${xL - 2}v-8" fill="none" stroke="${C.left}" stroke-width="2.5"/>` + text((bx + xL) / 2, ground + (small ? 40 : 46), letters > .5 ? 'left' : money(LIMIT - Math.round(gone)) + (xL - bx > 170 ? ' left' : ''), { size, c: 'left', i: letters > .5 });
    const knob = (n, x, yy, c) => `<g ${this.held === n || document.activeElement === this.keys[n] ? `stroke="${C.ink}" stroke-width="5"` : `stroke="${C.bg}" stroke-width="3"`}><circle cx="${x}" cy="${yy}" r="${small ? 13 : 15}" fill="${c}"/></g><path d="M${x - 5} ${yy - 4}v8M${x + 5} ${yy - 4}v8" stroke="${C.bg}" stroke-width="2.5"/>`;
    this.pos = { x: xL + (small ? 24 : 62), y: ground, k: small ? .46 : 1, look: -1, mood: t > 1.5 || this.run?.done ? 'glad' : 'plain' };
    this.knobs = { gone: [bx, top + h + 0], price: [bx + pw, by - 2], fee: [bx + pw + fw, by + h * .5] };
    if (play && ask > .9 && !run) s += knob('gone', ...this.knobs.gone, C.gone) + knob('price', ...this.knobs.price, C.price) + knob('fee', ...this.knobs.fee, C.fee);
    if (play && this.fall > .5) { const now2 = money(Math.round(fits ? gone + price + fee : gone)), tx = small ? W - 10 : W - 24, ty = ground - (small ? 106 : 176); s += `<g opacity="${(this.fall - .5) * 2}">${text(tx, ty - (small ? 17 : 27), now2 + ' gone', { at: 'end', size: small ? 14 : 21, c: 'gone' })}${text(tx, ty, '≤ $10.00', { at: 'end', size: small ? 14 : 21 })}</g>`; }
    // Yes or no, said by the gate.
    const over = Math.round(price + fee + gone - LIMIT), by1 = c => c < 100 ? c + '¢' : money(c);
    if (ask > .8 && t < .5) s += says(small ? xL + 14 : xL + 40, ground - (small ? 78 : 132) - this.lift * h * 1.12, [run ? 'Next! Next! Next!' : fits ? (over ? `Yes. ${by1(-over)} to spare.` : 'Yes. It just fits.') : `No. ${by1(over)} too much.`], small ? .82 : 1, -1);
    this.svg.innerHTML = s; this.zoom = [bx, y - h / 2];
    const sum = $('.sum', $('#gap')), e = seg(t, .5, 1), e2 = seg(t, 1.15, 1.5), e3 = seg(t, 1.5, 1.9), i = n => `<i class="${n}" style="font-style:italic">${n}</i>`;
    sum.style.left = small ? 0 : x0 + 'px'; sum.style.width = small ? '100%' : xL - x0 + 'px'; sum.style.top = small ? '52px' : `${clamp(H * .07, 20, 60)}px`;
    if (!sum.firstChild) sum.innerHTML = `<div>${i('price')} + ${i('fee')} ≤ ${i('left')}</div><div>${i('gone')} + ${i('left')} = ${i('limit')}</div><div>${i('gone')} + ${i('price')} + ${i('fee')} ≤ ${i('limit')}</div>`;
    [e, e2, e3].forEach((o, j) => sum.children[j].style.opacity = o);
    show(this.picks, play ? ask : 0); const gl = small ? 16 : Math.min(x0, W > 1100 ? x0 : 24); this.game.style.left = gl + 'px'; this.game.style.width = small ? W - 32 + 'px' : Math.min(620, xL - 165 - gl) + 'px';
    const r = this.run, n = this.tried.size; this.game.style.opacity = play && (r || n) ? 1 : 0;
    if (!play) return; let a;
    if (r?.done) { const years = (REAL - ALL) / (ALL / r.ms * 1000) / 31557600; a = `<b>All ${commas(ALL)} tried, and ${r.bad || 'none'} got past the line.</b> The real gate has about 340,000,000,000,000,000,​000,000,000,000,000,000,​000,000 cases. At this speed, that's 10<sup>${Math.round(Math.log10(years))}</sup> years.`; }
    else if (r) a = `<b>${commas(r.n)}</b> of ${commas(ALL)} tried. ${r.bad || 'None'} got past the line.`;
    else a = `You've tried ${n}. The next domino fell every time.`;
    if (this.game.innerHTML !== a) this.game.innerHTML = a;
  },
  // The gate's rule in JavaScript, on every amount the three ends can show: 1,001 x 1,000 x 601 of them.
  sweep(now) {
    const r = this.run; if (!r || r.done) return null; const t0 = performance.now(); let { g, p, bad } = r;
    do for (let k = 0; k < 24 && g <= LIMIT; k++) {
      const left = LIMIT - g;
      for (let f = 0; f <= 600; f++) { let out = g; if (p <= left && f <= left - p) out += p + f; if (out > LIMIT) bad++; }
      if (++p > LIMIT) { p = 1; g++; }
      r.n += 601;
    } while (g <= LIMIT && performance.now() - t0 < (r.ms < 500 ? 4 : 12));
    Object.assign(r, { g, p, bad, ms: r.ms + performance.now() - t0 }); if (g > LIMIT) r.done = true;
    const flick = Math.floor(now / 50), most = Math.max(40, this.most() - g); return { gone: Math.min(g, LIMIT), price: Math.min(1 + flick * 379 % 1000, most * .8), fee: Math.min(flick * 173 % 601, most * .2) };
  },
  most() { const f = this.frame(this.svg.clientWidth, this.svg.clientHeight); return Math.round((this.svg.clientWidth - 22 - f.x0) / (f.xL - f.x0) * LIMIT); },
  set(n, c) { const max = { gone: LIMIT, price: LIMIT, fee: 600 }[n]; c = Math.round(clamp(c, n === 'price' ? 1 : 0, max)); if (c !== this.v[n]) { this.v[n] = c; this.moved = performance.now(); this.fresh = true; }
    // Keep a refused request on the screen.
    const v = this.v, most = this.most(); this.run = null;
    v.price = clamp(v.price, 1, most - v.gone - 20); v.fee = clamp(v.fee, 0, most - v.gone - v.price); for (const k in v) this.keys[k].value = v[k]; },
  init() {
    $('#gap').insertAdjacentHTML('beforeend', `<div class="sum" aria-hidden="true"></div><div class="picks">${[998, 999, 1000].map(p => `<button type="button" data-p="${p}">${money(p)} + 2¢</button>`).join('')}<button type="button" data-p="all">Try them all</button></div><p class="game" role="status"></p><div class="hands"></div>`); this.game = $('.game', $('#gap')); this.picks = $('.picks', $('#gap'));
    $$('button', this.picks).forEach(b => b.onclick = () => { if (b.dataset.p === 'all') { this.run = { g: 0, p: 1, n: 0, bad: 0, ms: 0 }; return; } this.v = { gone: 0, price: 0, fee: 0 }; this.set('price', +b.dataset.p); this.set('fee', 2); this.set('gone', 0); this.fresh = true; this.moved = performance.now(); }); this.keys = {};
    for (const [n, max] of [['gone', LIMIT], ['price', LIMIT], ['fee', 600]]) { const i = document.createElement('input'); Object.assign(i, { type: 'range', min: 0, max, value: this.v[n], ariaLabel: `${n}, in cents` }); i.oninput = () => this.set(n, +i.value); $('.hands', $('#gap')).append(i); this.keys[n] = i; }
    drag(this.svg, {
      hit: (x, y) => { let best = 46, n = null; for (const k in this.knobs) { const d = Math.hypot(this.knobs[k][0] - x, this.knobs[k][1] - y); if (d < best) { best = d; n = k; } } return n; },
      start: (n, x) => { this.held = n; this.off = x - this.knobs[n][0]; }, end: () => { this.held = null; this.moved = performance.now(); },
      move: (n, x, y, W, H) => { const f = this.frame(W, H), c = (x - this.off - f.x0) / (f.xL - f.x0) * LIMIT; this.set(n, n === 'gone' ? c : n === 'price' ? c - this.v.gone : c - this.v.gone - this.v.price); },
    });
  },
};
// Drag a named handle. Fingers can still scroll up and down.
function drag(svg, h) {
  let on = null; const at = e => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r.width, r.height]; };
  svg.addEventListener('pointerdown', e => { const p = at(e), n = h.hit(...p); if (!n) return; on = n; svg.setPointerCapture(e.pointerId); h.start(n, ...p); e.preventDefault(); });
  svg.addEventListener('pointermove', e => { const p = at(e); if (on) h.move(on, ...p); else svg.style.cursor = h.hit(...p) ? 'ew-resize' : ''; });
  for (const t of ['pointerup', 'pointercancel']) svg.addEventListener(t, () => { if (on) h.end(); on = null; });
}

/* ---------- 4. The minus sign ---------- */
const WRAP = 18446744073709551616n;
const minus = {
  id: 'minus', name: 'The minus sign', svg: svgOf('minus'), over: 14, live: true,
  say: [
    `There's a trap in <span class="left">left</span> = <span class="limit">limit</span> − <span class="gone">gone</span>. On a chip, numbers like this one live on a ring, and one step below zero is the biggest number there is. Drag the <span class="gone">blue</span> past the line.`,
    `Rattle won't prove a program until it knows that can't happen. This domino is the wall that keeps the <span class="gone">blue</span> on the safe side of the minus sign. Take it out, and Rattle refuses at exactly that spot.`,
  ],
  focus() { return this.hub; },
  her() { return this.pos; },
  frame(W, H) { const small = W < SMALL, x0 = small ? 24 : W * .1, xL = small ? W - 104 : W * .62; return { small, x0, xL, y: H * (small ? .9 : .84), h: small ? 38 : 54, px: c => x0 + c / LIMIT * (xL - x0) }; },
  draw(t, W, H, now) {
    const f = this.frame(W, H), { small, x0, xL, y, h, px } = f, wall = seg(t, .3, .9);
    if (!this.touched && !calm) this.gone = 1000 + Math.round(26 * Math.sin(now / 1400)); if (this.gone == null) this.gone = 1001;
    const gone = wall > .5 ? Math.min(this.gone, LIMIT) : this.gone, left = LIMIT - gone, bad = left < 0, shown = bad ? WRAP + BigInt(left) : BigInt(left), dollars = '$' + (shown / 100n).toLocaleString('en-US') + '.' + String(shown % 100n).padStart(2, '0');
    let s = rect(0, y, W, 2, '#4a5566') + rect(x0, y - h, xL - x0, h, '#1a212b') + rect(x0, y - h, px(gone) - x0, h, C.gone) + (bad ? rect(xL, y - h, px(gone) - xL, h, C.fee) : '') + rect(xL - 1.5, y - h - 26, 3, h + 26, C.limit) + text(xL, y + 30, '$10.00', { size: small ? 16 : 21 });
    s += text(x0 + 14, y - h / 2 + 7, money(gone) + ' gone', { at: 'start', size: small ? 17 : 21 }).replace('<text', '<text style="fill:#10141a"');
    if (wall > 0) s += `<g opacity="${wall}" transform="translate(0 ${-(1 - wall) * 200})">${rect(xL + 3, y - (small ? 88 : 118), small ? 17 : 32, small ? 88 : 118, '#f4eedc', 'rx="4"')}</g>`;
    if (!small && wall < 1) {
      // Past zero, nearly anyone fits.
      const gx = xL + 110, end = W + 70; if (bad) this.walk = (this.walk || 0) + this.dt * .16; let crowd = '';
      if (bad || this.walk) CAST.forEach((who, i) => { const x = gx + 70 + ((this.walk || 0) + i * (end - gx) / 6) % (end - gx); if (bad) crowd += `<g opacity="${clamp((x - gx - 70) / 40)}">${put(robot(who, 0, 0, 'glad'), x, y - Math.abs(Math.sin(x / 15)) * 9, .8)}</g>`; });
      s += `<g opacity="${1 - wall}">${crowd}</g>`;
    }
    this.pos = wall > .5 ? { x: xL + (small ? 12 : 19), y: y - (small ? 88 : 118), k: small ? .42 : .55, look: -1, mood: 'glad' } : { x: xL + (small ? 66 : 110), y, k: small ? .6 : .9, look: bad ? 1 : -1, mood: bad ? 'shock' : 'plain' };
    // The ring of numbers.
    const R = Math.min(H * (small ? .17 : .28), W * .24), cx = small ? W / 2 : W * .3, cy = small ? 34 + R : R + 34, th = clamp(left / 30, -4.6, 4.6) * .2, ang = v => -Math.PI / 2 + v; this.hub = [cx, cy];
    const P = (a, r) => [cx + Math.cos(ang(a)) * r, cy + Math.sin(ang(a)) * r];
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#3a4452" stroke-width="3"/>`;
    for (let i = -9; i <= 9; i++) { const a = i * .2, [ax, ay] = P(a, R - 7), [bx, by] = P(a, R + 7); s += `<path d="M${ax} ${ay}L${bx} ${by}" stroke="${i < 0 ? C.fee : C.left}" stroke-width="3"/>`; }
    s += `<path d="M${cx} ${cy - R - 20}v${40}" stroke="${C.ink}" stroke-width="4"/>` + text(cx + R * .28, cy - R - 12, '0, 1, 2 …', { at: 'start', c: 'left', size: small ? 16 : 21 }) + text(cx - R * .28, cy - R - 12, '… the biggest', { at: 'end', c: 'fee', size: small ? 16 : 21 });
    const [hx, hy] = P(th + (bad ? -.05 : .0), R - 20); s += `<path d="M${cx} ${cy}L${hx} ${hy}" stroke="${bad ? C.fee : C.left}" stroke-width="6" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="8" fill="${C.ink}"/>`;
    const tx = small ? W / 2 : cx + R + 44, ty = small ? cy + R + 34 : cy - 16, at = small ? 'middle' : 'start', big = small ? 25 : clamp(W * .031, 26, 44);
    const tight = small && H < 500, words = tight ? 1 - wall : 1;
    s += `<g opacity="${words}">` + text(tx, ty - (small ? 0 : 34), bad ? 'With no check, the chip thinks there\'s' : 'The gate thinks there\'s', { at, c: 'mute', size: small ? 17 : 23 }) + text(tx, ty + (small ? 30 : 16), dollars, { at, c: bad ? 'fee' : 'left', size: big, b: 1 }) + text(tx, ty + (small ? 54 : 50), bad ? 'left, so nearly any price would fit.' : 'left.', { at, c: 'mute', size: small ? 17 : 23 }) + '</g>';
    this.knob = [px(gone), y - h]; s += `<circle cx="${px(gone)}" cy="${y - h}" r="${small ? 14 : 16}" fill="${C.gone}" stroke="${this.held || document.activeElement === this.key ? C.ink : C.bg}" stroke-width="4"/><path d="M${px(gone) - 5} ${y - h - 4}v8M${px(gone) + 5} ${y - h - 4}v8" stroke="${C.bg}" stroke-width="2.5"/>`;
    this.svg.innerHTML = s; this.no.style.opacity = this.up ? 0 : wall; this.no.style.left = small ? '14px' : xL + 74 + 'px'; this.no.style.top = small ? ty + (tight ? -22 : 64) + 'px' : 'auto'; this.no.style.bottom = small ? 'auto' : H - y + 16 + 'px'; this.no.style.right = '14px';
  },
  init() {
    $('#minus').insertAdjacentHTML('beforeend', `<div class="refusal"><b>Rattle refuses.</b> Without this domino, the blue might be past the line.<code>goal overflow_sub-left, line 15</code></div><div class="hands"><input type="range" min="0" max="1060" value="1001" aria-label="gone, in cents"></div>`);
    this.no = $('.refusal', $('#minus')); this.key = $('input', $('#minus')); const set = c => { this.touched = true; this.gone = Math.round(clamp(c, 0, 1060)); this.key.value = this.gone; }; this.key.oninput = () => set(+this.key.value);
    drag(this.svg, { hit: (x, y) => Math.hypot(x - this.knob[0], y - this.knob[1]) < 48 && 'gone', start: () => this.held = 1, end: () => this.held = 0, move: (n, x, y, W, H) => { const f = this.frame(W, H); set((x - f.x0) / (f.xL - f.x0) * LIMIT); } });
  },
};

/* ---------- 5. The same thing as code ---------- */
const w = (n, l = n) => `<span class="${n}">${l}</span>`, ASK = w('ask');
const codeOf = s => s.split('~').map((p, i) => i % 2 ? `<span class="cut">${paint(p)}</span>` : paint(p)).join('');
const ln = (who, s, note = '') => `<div class="ln"><b>${who}</b><div><code>${codeOf(s)}</code>${note}</div></div>`;
const verse = (plain, ...l) => `<div class="verse"><p>${plain}</p>${l.join('')}</div>`;
const PYIF = 'if price <= left ~and fee <= left - price~:', RTIF = 'if ask.price <= left ~&& ask.fee <= left - ask.price~ {';
const solid = s => s.replaceAll('~', '');
const code = {
  id: 'code', name: 'The code', cut: false, back: 0, live: true,
  say: [
    `That gap is three lines of code, in the same colors. Python first, then Rattle, a new language for when AI writes most of the code. A Rattle program comes with its proof.`,
    `And this line is the domino. Python can only check it on the run you're having. Rattle has to prove it for every run, or you don't get a proved program. What Rattle itself takes on trust is listed at the end.`,
    `Now cut out the ${w('fee')} check. Python stays happy until ${MAL} turns up. Rattle won't prove it, because one domino might not topple the next.`,
  ],
  focus() { return spot('code', $$('#code .cut')[1], .5, .5); },
  her: (t, W, H) => ({ x: W - (W < SMALL ? 40 : 64), y: H - 11, k: W < SMALL ? .6 : .78, look: -1, mood: t > 1.5 && code.cut ? 'shock' : 'plain' }),
  draw(t, W, H, now) {
    // It arrives whole. Then the check gets cut, unless you got there first.
    if (t < 1.6) { if (!this.mine) this.cut = false; this.due = 0; } else if (t > 1.98 && !this.mine && !this.cut) { this.due ||= now + (calm ? 0 : 2200); if (now >= this.due) this.cut = true; }
    $$('#code .stone').forEach((e, i) => show(e, clamp(1.25 - Math.abs(t - i) * 2.5)));
    const key = this.cut; if (key === this.was) return; this.was = key;
    $$('#code .stone:last-child .cut').forEach(c => c.classList.toggle('gone-now', key));
    const [p, r] = $$('#code .res'), chip = (n, s, c) => `<span class="${c}">${n} <b>${s}</b></span>`;
    p.innerHTML = '<span>Three separate runs:</span>' + chip('$4.20 + 1¢', 'fine', 'ok') + chip('$3.00 + 2¢', 'fine', 'ok') + (key ? chip('Mallory', 'AssertionError', 'no') : chip('Mallory', 'turned away', 'ok'));
    r.innerHTML = key ? `<span class="no"><b>Refused. It can't be proved.</b></span><small>goal loop-ask-preserved, line 14</small>` : `<span class="ok"><b>Accepted</b>, for every line of customers</span>`;
    const b = $('#code .try'); b.textContent = key ? 'Put the fee check back' : 'Cut the fee check'; b.setAttribute('aria-pressed', key);
  },
  init() {
    const fits = `<span>Do the ${w('price')} and the ${w('fee')} fit?</span>`;
    $('#code').innerHTML = `<div class="stone">${verse(`What's ${w('left')}?`, ln('Python', 'left = limit - gone'), ln('Rattle', 'let left = limit - gone;'))}${verse(fits, ln('Python', solid(PYIF)), ln('Rattle', solid(RTIF)))}${verse('Then pay.', ln('Python', 'gone += price + fee'), ln('Rattle', 'gone += ask.price + ask.fee;'))}</div>
      <div class="stone big">${verse(`What's ${w('gone')} never passes the ${w('limit')}.`, ln('Python', 'assert gone <= limit', '<em>checked while it runs, on this run</em>'), ln('Rattle', 'loop-ask = λ now. now.gone ≤ now.limit;', '<em>proved before it runs, for every run</em>'))}</div>
      <div class="stone">${verse(fits + '<button type="button" class="try"></button>', ln('Python', PYIF, '<div class="res" role="status"></div>'), ln('Rattle', RTIF, '<div class="res" role="status"></div>'))}</div>`;
    $('#code .try').onclick = () => { this.mine = true; this.cut = !this.cut; film.redraw(); };
  },
};

/* ---------- 6. Who checks the push ---------- */
const STEPS = [
  { claim: `${w('gone')} + ${ASK} ≤ ${w('gone')} + ${w('left')}`, plain: 'The request fits inside the green, so put blue in front of both.', msg: `expected  gone + ask ≤ gone + (limit - gone)\nbut this is  ask + ask ≤ ask + (limit - gone)` },
  { claim: `${w('gone')} + ${w('left')} = ${w('limit')}`, plain: 'Blue and green make up the whole line. This domino gets used here.', msg: `expected  gone + (limit - gone) ≡ limit\nbut this is  ask + (limit - gone - ask) ≡ limit - gone` },
  { claim: `${w('gone')} + ${ASK} ≤ ${w('limit')}`, plain: "Put the two together, and the next domino falls.", msg: `expected  gone + ask ≤ gone + (limit - gone)\nbut this is  ask ≤ limit - gone` },
];
const G = 42, A = 37;
function bars(a, b) {
  const lane = (list, y) => { let x = 4; return list.map(([c, n]) => { const q = rect(x, y, n * 2 - 1, 22, C[c] || '#ffa757'); x += n * 2; return q; }).join(''); };
  return `<svg class="mini" viewBox="0 0 220 58" aria-hidden="true">${lane(a, 5)}${lane(b, 31)}<path d="M204 0v58" stroke="${C.limit}" stroke-width="3"/></svg>`;
}
const PICS = [bars([['gone', G], ['ask', A]], [['gone', G], ['left', 100 - G]]), bars([['gone', G], ['left', 100 - G]], [['limit', 100]]), bars([['gone', G], ['ask', A]], [['limit', 100]])];

// A shape sorter: the claim is the hole, the proof is the block.
const BLOCK = {
  num: { fill: '#5cb8ff', path: 'M-50 0a50 50 0 1 0 100 0a50 50 0 1 0 -100 0z', word: '42', hole: ['a number'] },
  word: { fill: '#ffd24a', path: 'M-48 -34q0 -12 12 -12h72q12 0 12 12v68q0 12 -12 12h-72q-12 0 -12 -12z', word: 'Mallory', hole: ['some text'] },
  push: { fill: '#6fdc8c', path: 'M-66 -24h66v-28l64 52l-64 52v-28h-66z', word: 'proof', hole: ['if one falls,', 'so does the next'] },
};
const antt = {
  id: 'antt', name: 'The checker', broken: null, live: true, at: {}, home: { num: false, word: false, push: false },
  say: [
    `Who decides that the push is right? AnTT, the checker underneath Rattle. Picture a shape sorter. The claim is the hole, the proof is the block, and AnTT's job is to see whether it fits. Try a wrong one.`,
    `Here's the proof of the push, in three steps. ${ASK} is the ${w('price')} and the ${w('fee')} together. Break a step, and AnTT catches it. It doesn't care whether a person or an AI agent wrote the proof.`,
  ],
  focus() { return spot('antt', $$('.mini')[2], .5, .3); },
  her(t, W, H) { const small = W < SMALL, f = this.frame(W, H); return t < .5 ? { x: (f.x[0] + f.x[1]) / 2, y: f.board, k: small ? .4 : clamp(H / 640, .55, .9), look: this.home.push ? 1 : -1, mood: this.home.push ? 'glad' : 'plain' } : { x: W - (small ? 36 : 64), y: H - 11, k: small ? .55 : clamp(H / 480, .6, .9), look: -1, mood: this.broken == null ? 'glad' : 'shock' }; },
  frame(W, H) { const wide = Math.min(W - 40, 900), s = Math.min(H * .0024, wide / 520, 1.25), x = [W / 2 - wide * .33, W / 2, W / 2 + wide * .33]; return { s, x, wide, top: H * .2, board: H * .46, bh: Math.min(H * .5, 134 * s + 74), hy: H * .46 + 72 * s }; },
  draw(t, W, H, now) {
    const a = 1 - seg(t, .2, .5); show(this.svg, a); show($('#antt .steps'), seg(t, .4, .6)); if (a > 0) this.sort(W, H, now, t);
    if (t > .45) $$('.stepline').forEach((l, i) => l.style.opacity = this.broken != null && i > this.broken ? .3 : seg(t, .45 + i * .14, .7 + i * .14));
    if (t < .8 || this.up) this.broken = null; const key = this.broken + '|' + (t > .8) + W + H; if (key === this.key) return; this.key = key;
    $$('.stepline').forEach((l, i) => { const bad = this.broken === i; l.className = 'stepline ' + (bad ? 'bad' : 'good'); $('.mark', l).innerHTML = bad ? '<span class="no">✗</span>' : '<span class="ok">✓</span>'; const b = $('button', l); b.textContent = bad ? 'Fix it' : 'Break it'; b.style.visibility = t < .8 ? 'hidden' : ''; });
    $('#antt .said').innerHTML = this.broken == null ? '<span class="ok">All three fit. Proved.</span>' : `<span class="no">Refused. That piece shows something else.</span><small>${STEPS[this.broken].msg}</small>`;
  },
  sort(W, H, now, t) {
    const f = this.frame(W, H), { s, x, hy } = f, hole = { num: x[0], word: x[1], push: x[2] }, rest = { word: x[0], num: x[1], push: x[2] }; this.f = f; this.hole = hole;
    if (t < .02 && this.left) { this.left = false; this.touched = false; this.t0 = 0; this.home = { num: false, word: false, push: false }; } if (!this.t0) this.t0 = now;
    const T = calm ? 9 : (now - this.t0) / 1000; let nope = this.nope && now - this.nope.at < 1300 ? this.nope.k : null;
    const demo = !this.touched; if (demo) { this.home = { word: T > 2.7, num: T > 3.7, push: T > 4.6 }; if (T > 1.3 && T < 2.3) nope = 'num'; }
    let out = `<rect x="${W / 2 - f.wide / 2}" y="${f.board}" width="${f.wide}" height="${f.bh}" rx="18" fill="#f4eedc"/>`;
    for (const k in BLOCK) { const b = BLOCK[k], size = clamp(19 * s, 15, 24); out += `<path d="${b.path}" transform="translate(${hole[k]} ${hy}) scale(${s * 1.08})" fill="#0f1319"/>` + b.hole.map((l, i) => `<text x="${hole[k]}" y="${hy + 62 * s + size * (1 + i * 1.12)}" font-size="${size}" text-anchor="middle" style="fill:#10141a">${l}</text>`).join(''); }
    for (const k in BLOCK) {
      const b = BLOCK[k], p = this.at[k] ||= { x: rest[k], y: f.top }; let tx = rest[k], ty = f.top;
      if (this.home[k]) { tx = hole[k]; ty = hy; } if (demo && k === 'word' && T > .7 && T < 2.4) { tx = hole.num + (T > 1.3 && T < 2 ? Math.sin(T * 42) * 7 : 0); ty = hy - 40 * s; } if (this.held === k) { tx = this.px; ty = this.py; }
      const g = calm || this.held === k ? 1 : 1 - Math.exp(-this.dt / 75); p.x += (tx - p.x) * g; p.y += (ty - p.y) * g;
      out += `<g transform="translate(${p.x} ${p.y}) scale(${s})"><path d="${b.path}" fill="${b.fill}" stroke="${document.activeElement === this.keys?.[k] ? C.ink : C.bg}" stroke-width="3"/><text x="${k === 'push' ? -10 : 0}" y="9" font-size="27" font-weight="600" text-anchor="middle" style="fill:#10141a">${b.word}</text></g>`;
    }
    const size = clamp(24 * s, 18, 30); if (nope) out += text(hole[nope], demo ? hy - 100 * s : f.board - 14, "doesn't fit", { size, c: 'fee', b: 1 }); if (this.home.push && Math.abs(this.at.push.y - hy) < 4 && nope !== 'push') out += text(hole.push, f.board - 14, 'fits, so it\'s proved', { size, c: 'left', b: 1 });
    this.svg.innerHTML = out;
  },
  drop(k, to) { if (to === k) this.home[k] = true; else if (to) this.nope = { k: to, at: performance.now() }; },
  init() {
    $('#antt').innerHTML = `<svg aria-hidden="true"></svg><div class="hands">${Object.keys(BLOCK).map(k => `<button type="button" data-k="${k}">Put ${BLOCK[k].word} in its hole</button>`).join('')}</div>
      <div class="steps">${STEPS.map((s, i) => `<div class="stepline"><span class="mark"></span><div><div class="claim">${s.claim}</div><div class="plain">${s.plain}</div></div>${PICS[i]}<button type="button" data-i="${i}"></button></div>`).join('')}<p class="said" role="status"></p></div>`;
    this.svg = $('#antt svg'); this.keys = Object.fromEntries($$('#antt .hands button').map(b => [b.dataset.k, b]));
    $$('#antt .hands button').forEach(b => b.onclick = () => { this.touched = true; this.home[b.dataset.k] = !this.home[b.dataset.k]; });
    $$('#antt .stepline button').forEach(b => b.onclick = () => { this.broken = this.broken === +b.dataset.i ? null : +b.dataset.i; film.redraw(); });
    drag(this.svg, {
      hit: (x, y) => Object.keys(BLOCK).reverse().find(k => this.at[k] && Math.hypot(this.at[k].x - x, this.at[k].y - y) < 62 * this.f.s),
      start: (k, x, y) => { this.touched = true; this.held = k; this.home[k] = false; this.px = x; this.py = y; }, move: (k, x, y) => { this.px = x; this.py = y; },
      end: () => { const k = this.held; this.held = null; this.drop(k, Object.keys(BLOCK).find(j => Math.hypot(this.hole[j] - this.px, this.f.hy - this.py) < 85 * this.f.s)); },
    });
  },
};

/* ---------- 7. The chip ---------- */
const BYTES = '53|33 c9|45 33 c0|4d 8b c8|4c 3b ce|73 32|4d 8d 41 01|49 c1 e1 01|4e 8b 14 cf|4e 8b 4c cf 08|48 8b da|48 2b d9|4c 3b d3|77 dc|49 2b da|4c 3b cb|77 d4|4d 03 d1|49 03 ca|4d 8b c8|4c 3b ce|72 ce|48 8b c1|5b|c3'.split('|');
const HOT = { 10: 'left', 11: 'left', 12: 'price', 13: 'price', 14: 'left', 15: 'fee', 16: 'fee' };
// The nine instructions that decide. After each: gone, limit, price, fee, left, recorded with gdb while Mallory asked.
const NINE = [
  [`Fetch the ${w('price')}.`, 'mov r10, [rdi + r9*8]', 8, [0, 1000, 999, null, null]],
  [`Fetch the ${w('fee')}.`, 'mov r9, [rdi + r9*8 + 8]', 9, [0, 1000, 999, 2, null]],
  [`Start from the ${w('limit')}.`, 'mov rbx, rdx', 10, [0, 1000, 999, 2, 1000]],
  [`Take off what's ${w('gone')}. That's what's ${w('left')}.`, 'sub rbx, rcx', 11, [0, 1000, 999, 2, 1000]],
  [`Is the ${w('price')} more than what's ${w('left')}?`, 'cmp r10, rbx', 12, [0, 1000, 999, 2, 1000]],
  [`No, 999 fits in 1000. Carry on.`, 'ja 6', 13, [0, 1000, 999, 2, 1000]],
  [`Take the ${w('price')} off what's ${w('left')}.`, 'sub rbx, r10', 14, [0, 1000, 999, 2, 1]],
  [`Is the ${w('fee')} more than what's ${w('left')}?`, 'cmp r9, rbx', 15, [0, 1000, 999, 2, 1]],
  [`Yes, 2 is more than 1. Mallory gets nothing.`, 'ja 6', 16, [0, 1000, 999, 2, 1]],
];
const chip = {
  id: 'chip', name: 'The chip', at: 0, live: true,
  say: [
    `Rattle turns the proved gate into machine code. This is the whole gate: 69 bytes, which make 25 instructions. The colors show where your <code>if</code> went.`,
    `Now ${MAL} asks. Nine of the 25 instructions decide, and this is a recording of a real run. They're the same bars as before, and each one now sits in a slot on the chip.`,
    `How do you prove something about a chip? You write its manual as math, and the proof runs on that. Whether real metal follows the manual is tested, and not proved. Every proof stands on a floor.`,
  ],
  focus: (W, H) => [W / 2, H / 2],
  her(t, W, H) { const small = W < SMALL, low = { x: W - (small ? 38 : 64), y: H - 11, k: small ? .55 : .78, look: -1, mood: 'plain' }; if (t < .5) return low; if (t < 1.5) { if (small) return null; const [x, y] = spot('chip', $('#chip .reg .t'), .95, 0); return { x, y, k: clamp(H / 560, .55, .85), look: -1, mood: this.at === 8 ? 'glad' : 'plain' }; } if (small) return low; const [x, y] = spot('chip', $('#chip .floor'), .07, 0); return { x, y, k: clamp(H / 480, .68, 1), look: 1, mood: 'plain' }; },
  draw(t, W, H, now) {
    show($('.bytes'), 1 - seg(t, .2, .5)); show($('.chipwrap'), seg(t, .5, .8) * (1 - seg(t, 1.2, 1.5))); show($('.manual'), seg(t, 1.5, 1.8)); const fl = t < 1.8 ? 0 : seg(calm ? 99 : (now - (this.t2 ||= now)) / 1000, 1.4, 2.2); if (t < 1.8) this.t2 = 0; $('.manual .card').style.transform = `translateY(${(1 - fl) * H * .16}px)`; $('.metal').style.opacity = fl; $('.metal').style.transform = `translateY(${(1 - fl) * 40}px)`;
    if (t < .6) { this.at = 0; this.touched = false; this.last = now; } if (t > .8 && !this.touched) { if (calm) this.at = 8; if (now - this.last > (this.at ? 1900 : 1500) && this.at < 8) { this.at++; this.last = now; } }
    if (this.at === this.shown) return; this.shown = this.at; $('#chip input').value = this.at;
    const [say, op, k, [gone, limit, price, fee, left]] = NINE[this.at], v = { gone, limit, price, fee, left }; $('.tell').innerHTML = say; $('.raw').innerHTML = `<code>${op}</code><code>${BYTES[k]}</code>`; $('#chip .n').textContent = `${this.at + 1} of 9`;
    for (const n in v) { const r = $(`.reg[data-n=${n}]`), x = v[n], near = this.at > 5 && (n === 'left' || n === 'fee'); r.classList.toggle('near', near); $('b', r).style.width = (x == null ? 0 : near ? x * 30 : x / 10) + '%'; $('b', r).style.minWidth = x ? '' : 0; $('output', r).textContent = x ?? ''; r.style.opacity = x == null ? .35 : 1; }
  },
  init() {
    $('#chip').innerHTML = `<div class="bytes"><pre>let ${w('left', 'left = limit - gone')};\nif ${w('price', 'ask.price &lt;= left')} && ${w('fee', 'ask.fee &lt;=')} ${w('left', 'left - ask.price')} {</pre><p>${BYTES.map((b, i) => `<span class="${HOT[i] || ''}">${b}</span>`).join(' ')}</p></div>
      <div class="chipwrap"><p class="tell" role="status"></p><p class="raw"></p><div class="regs">${['limit', 'gone', 'price', 'left', 'fee'].map(n => `<div class="reg" data-n="${n}"><span class="${n}">${n}</span><span class="t ${n}"><b></b><em>zoomed in</em></span><output class="${n}"></output></div>`).join('')}</div><div class="scrub"><input type="range" min="0" max="8" value="0" aria-label="Step through the instructions"><span class="n"></span></div></div>
      <div class="manual"><div class="card"><h3>The manual says</h3><p><code>sub rbx, r10</code> takes the ${w('price')} off what's ${w('left')}</p><p class="big">1000 − 999 = <b class="left">1</b></p><small>and the other slots here keep their numbers</small></div><div class="metal"><div class="floor"><span>proved</span><span>tested</span></div><div class="card"><h3>The chip did</h3><p class="big">1000 became <b class="left">1</b> <span class="ok">✓</span></p></div></div></div>`;
    $('#chip input').oninput = e => { this.touched = true; this.at = +e.target.value; };
  },
};

/* ---------- 8. One bit ---------- */
const CODE = BYTES.join(' ').split(' ').map(x => parseInt(x, 16)), hex = x => x.toString(16).padStart(2, '0'), JUMP = 48;
const owner = BYTES.flatMap((b, i) => b.split(' ').map(() => HOT[i] || '')); // which name each byte is about
// SHA-256, so the page can take fingerprints without asking the browser for anything.
const K256 = [], H256 = [];
for (let n = 2; K256.length < 64; n++) { let ok = 1; for (let d = 2; d * d <= n; d++) if (n % d === 0) ok = 0; if (ok) { const part = r => { const x = Math.pow(n, r); return (x - Math.floor(x)) * 2 ** 32 | 0; }; if (H256.length < 8) H256.push(part(1 / 2)); K256.push(part(1 / 3)); } }
function sha256(bytes) {
  const m = [...bytes, 128]; while (m.length % 64 !== 56) m.push(0); for (let i = 7; i >= 0; i--) m.push(Math.floor(bytes.length * 8 / 2 ** (8 * i)) & 255);
  let h = [...H256]; const rot = (x, n) => x >>> n | x << 32 - n;
  for (let o = 0; o < m.length; o += 64) {
    const q = []; let [a, b, c, d, e, f, g, z] = h;
    for (let i = 0; i < 64; i++) {
      q[i] = i < 16 ? m[o + i * 4] << 24 | m[o + i * 4 + 1] << 16 | m[o + i * 4 + 2] << 8 | m[o + i * 4 + 3] : q[i - 16] + (rot(q[i - 15], 7) ^ rot(q[i - 15], 18) ^ q[i - 15] >>> 3) + q[i - 7] + (rot(q[i - 2], 17) ^ rot(q[i - 2], 19) ^ q[i - 2] >>> 10) | 0;
      const s = z + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + (e & f ^ ~e & g) + K256[i] + q[i] | 0, u = (rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + (a & b ^ a & c ^ b & c) | 0;
      z = g; g = f; f = e; e = d + s | 0; d = c; c = b; b = a; a = s + u | 0;
    }
    h = h.map((x, i) => x + [a, b, c, d, e, f, g, z][i] | 0);
  }
  return h.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
const flipped = k => CODE.map((x, i) => i === k >> 3 ? x ^ 1 << (k & 7) : x), PRINT = sha256(CODE);
// What the real program said for each flip, when Mallory, $4.20 + 1¢ and $3.00 + 2¢ stood in line.
const PAID = { 0: [], 723: [1, 2], 1001: [0] };
const HUE = { out: '#ff7466', same: '#4f9f68', odd: '#a07c2c', dead: '#4b5666' };
const kind = v => v === 'huge' || +v > LIMIT ? 'out' : v === '723' ? 'same' : v === 'crash' || v === 'loop' ? 'dead' : 'odd';
const COUNT = FLIPS.reduce((o, v) => (o[kind(v)]++, o), { out: 0, same: 0, odd: 0, dead: 0 });
const TELL = {
  0: 'The total is $0.00, as if everyone was turned away.', 421: 'The total is $4.21, as if only one customer fit.', 302: 'The total is $3.02, as if only one customer fit.', 723: 'Same total as before. Nothing looks wrong.',
  1001: `The total is <b class="fee">$10.01.</b> That's Mallory's price, over the limit.`, 1724: `The total is <b class="fee">$17.24,</b> out of a $10.00 vault.`,
  huge: 'The total is <b class="fee">an enormous number,</b> a new one on each run.', crash: 'The program crashes.', loop: 'The program hangs.', odd: 'The total changes from run to run.',
};
const tellOf = v => TELL[v] || (kind(v) === 'out' ? `The total is <b class="fee">${v.length > 6 ? 'an enormous number' : money(+v)},</b> which breaks the limit.` : `The total comes out wrong: ${money(+v)}.`);
// What the five extra lines of customers said about a flip that had looked fine.
const laterOf = k => !LATER[k] ? 'This copy passed all six tests I ran. Nothing looks wrong.' : `Same total. But this copy <b class="fee">${LATER[k] === 1 ? ([48, 272, 288, 386].includes(k) ? 'turns away' : 'miscounts') + '</b> a perfect fit, $9.98 + 2¢.' : `fails</b> on ${LINES[LATER[k] - 1]}.`}`;
// Byte 48 is "ja", skip if more. These are the words its neighbors stand for.
const ASKS = ['not more than', 'different from', 'at least', 'more than'], NOTE = ['', '', 'But $9.98 + 2¢ fits exactly, and now it\'s turned away.', 'But now a fee of $93 quadrillion gets in.'];
const bit = {
  id: 'bit', name: 'One bit', live: true, k: null, seen: new Set(), all: 0, more: 0, one: null,
  say: [
    `Rattle proved the program that holds these 69 bytes. What if one of them changes afterwards? This byte, <code>77</code>, means “skip if it's more”, and it's what stops ${MAL}. Under it are its eight bits. Flip the last one.`,
    () => `There are ${CODE.length * 8} bits in the gate. Each one was flipped in the real program, which then ran on a real chip. ${COUNT.out} of them broke the $10.00 limit. Can you find one?`,
  ],
  focus: (W, H) => [W / 2, H / 2],
  her(t, W, H) { const small = W < SMALL; if (t < .5) { const e = $('#bit .line'), h = e.clientHeight, [x, y] = spot('bit', e, .5, (h - 24) / h), v = this.one == null ? '723' : FLIPS[JUMP * 8 + this.one]; return { x, y, k: (h - 24) / 146, look: this.one == null ? -1 : 1, mood: kind(v) === 'same' ? 'plain' : 'shock' }; } return { x: small ? W - 34 : Math.min(W - 48, W / 2 + 540), y: H - 11, k: small ? .5 : clamp(H / 560, .55, .85), look: -1, mood: this.all || this.k != null && kind(FLIPS[this.k]) !== 'same' ? 'shock' : 'plain' }; },
  tag(i) { return i && this.k != null ? `-${this.k}` : ''; },
  open(rest) { const k = +rest[0]; if (!(rest[0] && k >= 0 && k < 552)) return 0; this.pick(k, true); return 1; },
  draw(t, W, H, now) {
    show($('#bit .byte'), 1 - seg(t, .2, .5)); show($('#bit .map'), seg(t, .5, .8));
    if (t < .6) this.crowd(now); if (t > .4) this.map(now);
  },
  // Three customers: the ones who get through walk past Shafi.
  crowd(now) {
    const v = this.one == null ? '723' : FLIPS[JUMP * 8 + this.one], paid = PAID[v], svg = $('#bit .line'), W = svg.clientWidth, H = svg.clientHeight, small = W < SMALL, k = (H - 24) / 146, gy = H - 24, who = [MALLORY, CAST[0], CAST[1]], cash = ['$9.99 + 2¢', '$4.20 + 1¢', '$3.00 + 2¢'], g = calm ? 1 : 1 - Math.exp(-this.dt / 170), gap = small ? W * .135 : Math.min(105, W * .11);
    this.x ||= who.map((_, i) => W / 2 - gap * (i + 1.1));
    let s = rect(0, gy, W, 2, '#4a5566');
    who.forEach((r, i) => { const out = paid?.includes(i), to = W / 2 + (out ? 1 : -1) * gap * (1.1 + (out ? paid.indexOf(i) : paid ? [0, 1, 2].filter(j => !paid.includes(j)).indexOf(i) : i)), d = to - this.x[i]; this.x[i] += d * g; const hop = Math.abs(d) > 2 ? Math.abs(Math.sin(this.x[i] / 11)) * 7 : 0; s += put(robot(r, 0, 0, paid ? out ? 'glad' : 'sad' : 'plain'), this.x[i], gy - hop, k * .92) + text(this.x[i], H - 4, small ? cash[i].split(' ')[0] : cash[i], { size: small ? 13 : 15, c: out ? i ? 'ok' : 'fee' : 'mute' }); });
    if (!small) s += text(W - 4, H * .3, 'let through', { at: 'end', size: 17, c: 'mute' }) + text(W - 4, H * .3 + 34, paid ? money(+v) : 'crash', { at: 'end', size: 32, b: 1, c: paid && +v <= LIMIT ? 'ok' : 'fee' }) + text(4, H * .3, 'turned away', { at: 'start', size: 17, c: 'mute' });
    svg.innerHTML = s;
  },
  // The byte and the map are two views of one program, so they show the same flip.
  flip(b) { this.one = this.one === b ? null : b; if (this.one == null) { this.k = null; this.byte(); this.idle(); } else this.pick(JUMP * 8 + b, true); },
  idle() { this.checks(null); $('#bit .map .tell').className = 'tell'; $('#bit .map .tell').textContent = 'Tap a square to flip that bit.'; $('#bit .which').innerHTML = 'A clue: the colors under the map are the colors of your <code>if</code>.'; },
  byte() {
    const x = CODE[JUMP] ^ (this.one == null ? 0 : 1 << this.one), v = this.one == null ? '723' : FLIPS[JUMP * 8 + this.one];
    $('#bit .hex b').textContent = hex(x); $$('#bit .tiles button').forEach(e => { const i = +e.dataset.b, on = x >> i & 1; e.textContent = on; e.setAttribute('aria-pressed', this.one === i); e.setAttribute('aria-label', `Bit ${i}, now ${on}. Flip it`); });
    $('#bit .means').innerHTML = this.one == null ? `Skip paying if the ${w('fee')} is <b>more than</b> what's ${w('left')}.` : ASKS[this.one] ? `Skip paying if the ${w('fee')} is <b class="fee">${ASKS[this.one]}</b> what's ${w('left')}.` : `That isn't a question any more. ${TELL[v]}`;
    $('#bit .so').innerHTML = this.one == null ? 'Mallory is 1¢ over, so Mallory is turned away. The other two fit.' : ASKS[this.one] ? tellOf(v).replace(' Nothing looks wrong.', '') + (NOTE[this.one] ? ' ' + NOTE[this.one] : '') : 'Tap it again to put it back.';
  },
  /* every bit, as a map */
  cells(W, H) { const bands = W < SMALL ? 3 : 1, cols = CODE.length / bands, gap = bands > 1 ? 16 : 0, cw = W / cols, ch = (H - 14 * bands - gap * (bands - 1)) / (8 * bands); return { bands, cols, cw, ch, at: k => { const i = k >> 3, b = Math.floor(i / cols); return [i % cols * cw, b * (ch * 8 + 14 + gap) + (7 - (k & 7)) * ch]; } }; },
  map(now) {
    const cv = $('#bit canvas'), W = cv.clientWidth, H = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2), g = cv.getContext('2d'), f = this.cells(W, H), sweep = this.all ? calm ? 99 : (now - this.all) / 1500 : 0; if (!W) return;
    const stage = this.stage(now), key = [W, H, this.k, this.seen.size, stage, Math.min(sweep, 1.2)].join(); if (key === this.drawn) return; this.drawn = key;
    if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
    for (let k = 0; k < 552; k++) { const [x, y] = f.at(k), on = this.seen.has(k) || sweep > (k >> 3) / 69 + (k * 7919 % 97) / 600; g.fillStyle = on ? HUE[LATER[k] <= stage ? 'odd' : kind(FLIPS[k])] : CODE[k >> 3] >> (k & 7) & 1 ? '#3b4655' : '#1d2530'; g.fillRect(x + .75, y + .75, f.cw - 1.5, f.ch - 1.5); }
    for (let i = 0; i < 69; i++) if (owner[i]) { const [x, y] = f.at(i * 8); g.fillStyle = C[owner[i]]; g.fillRect(x, y + f.ch + 4, f.cw + (owner[i + 1] === owner[i] ? .5 : -1), 5); }
    if (this.k != null) { const [x, y] = f.at(this.k); g.strokeStyle = C.ink; g.lineWidth = 3; g.strokeRect(x - 1, y - 1, f.cw + 2, f.ch + 2); }
  },
  pick(k, quiet) {
    this.k = k; this.one = k >> 3 === JUMP ? k & 7 : null; this.byte(); this.seen.add(k); const v = FLIPS[k], i = k >> 3, found = [...this.seen].filter(x => kind(FLIPS[x]) === 'out').length;
    $('#bit .map .tell').innerHTML = v === '723' ? laterOf(k) : tellOf(v); $('#bit .map .tell').className = 'tell ' + (kind(v) === 'out' ? 'hit' : '');
    $('#bit .which').innerHTML = `<code>${hex(CODE[i])}</code> became <code>${hex(flipped(k)[i])}</code>, byte ${i + 1} of 69. ${this.all ? '' : `You've tried ${this.seen.size}${found ? ` and found ${found}` : ''}.`}`;
    this.checks(k); if (this.more) this.more = 1; $('.hands input', $('#bit')).value = k; if (!quiet) film.tag('bit-' + k);
  },
  checks(k) { const f = k == null ? PRINT : sha256(flipped(k)); $('#bit .checks').innerHTML = `<div><b>The proof</b><span class="ok">✓ still true</span><em>${k == null ? "It's about these exact bytes." : "But it's about the original bytes, not this copy."}</em></div><div><b>The fingerprint</b>${k == null ? `<span class="ok">✓ matches</span>` : `<span class="no">✗ doesn't match</span>`}<em><code>${PRINT.slice(0, 8)}…</code> ${k == null ? '' : `is now <code>${f.slice(0, 8)}…</code>`}</em></div>`; },
  // How many of the five extra lines of customers have gone in so far.
  stage(now) { const n = this.more ? calm ? 5 : clamp(Math.floor((now - this.more) / 900), 0, 5) : 0; if (this.more > 1 && n !== this.sent) this.send(this.sent = n); return n; },
  send(n) {
    const left = COUNT.same - Object.values(LATER).filter(j => j <= n).length; $('#bit .map .tell').className = 'tell hit';
    $('#bit .map .tell').innerHTML = n < 5 ? `<b class="ok">${left}</b> still look fine.` : `<b class="fee">${left} still match.</b> Harmless, or not caught yet? These tests can't say.`;
    $('#bit .which').innerHTML = n < 5 ? `Now sending in ${LINES[n]}…` : 'That was six different lines of customers. The green squares got every one of them right.';
  },
  reveal() {
    if (this.all && !this.more) { this.k = this.one = null; this.byte(); this.sent = -1; this.more = performance.now(); $('#bit .every').textContent = 'Start again'; this.verdict(); return; }
    if (this.more) { this.all = this.more = 0; this.k = this.one = null; this.seen.clear(); this.byte(); this.idle(); $('#bit .every').textContent = 'Show all 552'; return; }
    this.all = performance.now(); this.k = this.one = null; this.byte(); $('#bit .every').textContent = 'Send in more customers'; this.verdict();
    $('#bit .map .tell').className = 'tell hit'; $('#bit .map .tell').innerHTML = `<b class="fee">${COUNT.out} broke the limit.</b> Another ${COUNT.same} still answered $7.23, the right total.`;
    $('#bit .which').innerHTML = `${[['out', 'over $10.00'], ['same', 'looks fine'], ['odd', `wrong total, ${COUNT.odd}`], ['dead', `crashes or hangs, ${COUNT.dead}`]].map(([h, s]) => `<span style="white-space:nowrap;margin:0 8px"><i style="background:${HUE[h]}"></i>${s}</span>`).join(' ')}`;
  },
  verdict() {
    this.caught ??= FLIPS.filter((_, k) => sha256(flipped(k)) !== PRINT).length;
    $('#bit .checks').innerHTML = `<div><b>The proof</b><span class="ok">✓ still true</span><em>But it's about the original bytes, not these copies.</em></div><div><b>The fingerprint</b><span class="ok">catches ${this.caught} of 552</span><em>Change any bit, and it no longer matches.</em></div>`;
  },
  init() {
    const near = (a, b) => CODE.slice(a, b).map(hex).join(' ');
    $('#bit').innerHTML = `<div class="byte"><p class="hex"><span>${near(JUMP - 5, JUMP)}</span><b></b><span>${near(JUMP + 1, JUMP + 6)}</span></p><div class="tiles">${[7, 6, 5, 4, 3, 2, 1, 0].map(b => `<button type="button" data-b="${b}"></button>`).join('')}</div><p class="means"></p><p class="so" role="status"></p><svg class="line" aria-hidden="true"></svg></div>
      <div class="map"><p class="tell" role="status"></p><p class="which"></p><canvas></canvas><div class="checks"></div><p class="foot"><button type="button" class="every">Show all 552</button></p><div class="hands"><input type="range" min="0" max="551" value="384" aria-label="Which bit to flip"></div></div>`;
    $$('#bit .tiles button').forEach(b => b.onclick = () => { this.flip(+b.dataset.b); }); this.byte(); this.idle();
    $('#bit .every').onclick = () => this.reveal(); $('.hands input', $('#bit')).oninput = e => this.pick(+e.target.value);
    const cv = $('#bit canvas'); cv.onclick = e => { const r = cv.getBoundingClientRect(), f = this.cells(r.width, r.height), x = e.clientX - r.left, y = e.clientY - r.top; let best = 1e9, k = 0; for (let i = 0; i < 552; i++) { const [a, b] = f.at(i), d = Math.hypot(a + f.cw / 2 - x, b + f.ch / 2 - y); if (d < best) { best = d; k = i; } } this.pick(k); };
  },
};

/* ---------- 9. Back at the top ---------- */
const top_ = {
  id: 'top', name: 'Back up', cv: $('#top').appendChild(document.createElement('canvas')), live: true, out: true, fixed: false,
  say: [
    `And the row falls. Every gap is closed, so every domino goes down, even the ones that no test will ever reach. Shafi's new gate keeps its rule, all the way down to its bytes.`,
    `But ${MAL} never touched a bit. There was no need. Shafi's first gate forgot the ${w('fee')} twice, once when it checked and once when it counted. Rattle proves that one too, because every domino still falls.`,
    `The proof was right: the total stays under the limit. But the rule never said that the total has to include every charge. A machine can check everything under this line. Deciding what counts as ${w('gone')} is still our job.`,
    `So Shafi comes back with three questions for your next release. A machine can answer the first and the third. The one in the middle is yours.`,
    () => top_.fixed ? `This time the gate counts the ${w('fee')}.` + (top_.told ? ` So ${MAL} leaves with nothing. At least until we forget something else.` : '') : `Two cents went uncounted, and the vault paid out one cent too many.` + (top_.told ? ` That's ${MAL} leaving with them.` : ''),
  ],
  focus() { return this.spot || [innerWidth / 2, 200]; },
  her(t, W, H) { const small = W < SMALL; if (t < .5) return { x: W * (small ? .78 : .82), y: H * .95, k: small ? .8 : .95, look: -1, mood: 'glad' }; if (t < 1.5) return { x: W - (small ? 40 : Math.max(64, W / 2 - 480)), y: H - 11, k: small ? .55 : clamp(H / 560, .6, .9), look: 0, mood: 'shock' }; if (t > 3.5) return this.pos; const [x, y] = spot('top', $(t < 2.5 ? '#top hr' : '#top .ask3 section'), small ? .9 : .94, 0); return { x, y, k: Math.min(small ? .55 : clamp(H / 480, .68, 1), Math.max(.4, (y + 40) / 112)), look: -1, mood: t < 2.5 && !this.fixed ? 'shock' : 'glad' }; },
  draw(t, W, H, now) {
    const s = t > .5 || calm ? 99 : since(this, now) * 8.5 - 3, REST = 60, lean = 27;
    this.cv.style.opacity = 1 - seg(t, .3, .7);
    if (t < 1) this.spot = drawRow(this.cv, W, H, { n: 56, label: i => ['after ' + i], tilt: i => { const q = clamp((s - i * .55) / 1.5); return s < i * .55 ? 0 : (q < .4 ? lean * Math.pow(q / .4, 1.6) : mix(lean, REST, 1 - Math.pow(1 - (q - .4) / .6, 2))); } })[row.N].mid.slice(0, 2);
    show($('#top .stone'), seg(t, .4, .8) * (1 - seg(t, 1.2, 1.5))); show($('#top .lastline'), seg(t, 1.5, 1.9) * (1 - seg(t, 2.2, 2.5))); show($('#top .ask3'), seg(t, 2.5, 2.9) * (1 - seg(t, 3.1, 3.4))); this.leave(t, W, H, now);
  },
  // The last picture. Mallory walks off with the two pennies in the name, unless you count the fee.
  leave(t, W, H, now) {
    const svg = this.svg, on = seg(t, 3.4, 3.8); show($('#top .name'), on); show(svg, on);
    if (t < 3.41) { this.at = 0; this.told = false; svg.innerHTML = ''; return; } if (t > 3.8 || calm) this.at ||= now;
    const T = calm ? 99 : this.at ? (now - this.at) / 1000 : 0, small = W < SMALL, k = small ? clamp(H / 480, .6, 1) : clamp(H / 420, .72, 1.4), g = H - 12, edge = small ? 50 : Math.max(76, W / 2 - 440), won = !this.fixed;
    const at = $$('#top .name .wm svg').map(e => [...spot('top', e, .5, .5), e.getBoundingClientRect().width / 2]), mid = (at[0][0] + at[1][0]) / 2, out = won ? [3.3, 4.6] : [3.6, 5], go = seg(T, ...out);
    const mx = T < out[0] ? mix(W + 70, mid, seg(T, .5, 1.7)) : mix(mid, won ? W - edge : W + 80, go), walking = T > .5 && T < 1.7 || go > 0 && go < 1, hop = walking ? Math.abs(Math.sin(now / 75)) * 6 * k : 0;
    let s = rect(0, g, W, 2, '#4a5566') + put(robot(MALLORY, 0, 0, won ? (T > 2.4 ? 'glad' : 'sly') : T > 3 ? 'sad' : 'sly'), mx, g - hop, k);
    // The right one drops first, and the left one lands on top of it.
    for (const [i, start] of [[1, 2], [0, 2.6]]) {
      const [x, y, r] = at[i], q = won ? clamp((T - start) / .42) : 0, R = mix(r, Math.min(r, 30 * k), q), top = g - hop - (i ? 104 : 104 + 9) * k - R * .12, shake = won && T > 1.7 && T < start ? Math.sin(now / 22) * 1.6 : 0;
      s += penny(mix(x, mx, q) + shake, mix(y, top, q * q), R, q);
    }
    svg.innerHTML = s; this.pos = { x: edge, y: g, k, look: won && T > 2 && T < 2.9 ? 0 : 1, mood: won && T > 2.1 ? 'shock' : 'glad' };
    if (T > out[0] && !this.told) { this.told = true; film.retell(); }
    const end = seg(T, out[1] - .3, out[1] + .2); for (const e of $$('#top .name > :not(.wm)')) show(e, end);
  },
  rule() {
    $('#top .name p').textContent = 'Every software update is a change. How much of yours is unproven?'; $('#top .yours').innerHTML = `“${w('gone')}” means the ${w('price')}${this.fixed ? ` plus the ${w('fee')}` : ''}.`; for (const b of $$('#top .mend')) b.textContent = this.fixed ? 'Take the fee out again' : b.closest('.name') ? 'Count the fee too' : 'Add “plus the fee”';
    $('#top .then').innerHTML = this.fixed ? `Rattle: <b class="ok">proved.</b> &nbsp;Mallory: <b class="ok">turned away, 1¢ over.</b>` : `Rattle: <b class="ok">proved.</b> &nbsp;Mallory: <b class="fee">out the door with $10.01.</b>`;
  },
  init() {
    $('#top').insertAdjacentHTML('beforeend', `<div class="stone struck">${verse(`Does the ${w('price')} fit?`, ln('Rattle', RTIF))}${verse('Then pay.', ln('Rattle', 'gone += ask.price~ + ask.fee~;'))}<div class="tally"><svg class="perch" viewBox="-50 -118 100 122" aria-hidden="true">${robot(MALLORY, 0, 0, 'glad')}</svg><div>The gate counted<b class="gone">$9.99</b></div><div>The vault lost<b class="fee">$10.01</b></div><div>Rattle said<b class="ok">proved</b></div></div></div>
      <div class="lastline"><small>This line is our call.</small><div class="yours"></div><p class="then" role="status"></p><p><button type="button" class="mend"></button></p><hr><small>Rattle checks everything under it.</small><ul><li>every customer and every amount</li><li>every step of the proof</li><li>the bytes, against the chip's manual</li></ul></div>
      <div class="ask3"><section><h3>What did we prove?</h3><p>The total this gate counts never passes $10.00.</p><code>ensures { result ≤ limit }</code></section><section><h3>What did we leave out?</h3><p>The ${w('fee')}. The rule never asked for it, so the proof never mentioned it.</p><code class="fee">2¢</code></section><section><h3>Is what we ship what we checked?</h3><p>Same fingerprint, same bytes.</p><code>sha256 ${PRINT.slice(0, 16)}…</code></section></div>
      <div class="name">${NAME('<circle r="45" fill="none" stroke="#5a6678" stroke-width="4" stroke-dasharray="11 9"/>')}<p></p><button type="button" class="mend"></button></div>`); svgOf('top'); this.svg = $('#top').lastElementChild;
    $$('#top .mend').forEach(b => b.onclick = () => { this.fixed = !this.fixed; this.at = 0; this.told = false; this.rule(); film.retell(); }); this.rule();
  },
};
const SCENES = [mallory, row, gap, minus, code, antt, chip, bit, top_];
$('#print').textContent = PRINT;
