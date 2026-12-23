// Click Mallory's name: a riddle that no proof checker may let in.
(() => {
  document.body.insertAdjacentHTML('beforeend', `<dialog id="egg" aria-labelledby="eggq"><button type="button" class="x" aria-label="Close">✕</button>
    <div class="robber"><svg viewBox="-36 -112 72 116" aria-hidden="true"></svg><p>“I'm an agent. I rob every agent who doesn't rob themselves, and no others.”</p></div>
    <h2 id="eggq">So, does Mallory rob Mallory?</h2>
    <div class="toss"><svg viewBox="-100 -72 200 144" aria-hidden="true"></svg><div><p class="why" role="status"></p><p class="choose"><button type="button" data-a="0">Yes</button><button type="button" data-a="1">No</button></p></div></div>
    <div class="after"><p>A proof checker that let this in could prove anything, even that <b class="fee">$10.01</b> fits in a <b>$10.00</b> vault. So deep inside Rattle, its checker AnTT is tested with the mathematicians' version, Russell's paradox. It has to say no, and it does.</p>
    <small>Mallory is fictitious, but the tricks aren't. Rattle's authors report that an AI agent tried about 230 programs against its prover, known paradoxes among them, and that none got a wrong verdict.</small></div></dialog>`);
  const egg = $('#egg'), coin = $('.toss svg', egg), why = $('.why', egg), WORD = ['YES', 'NO'], tip = $('#tip');
  const WHY = ['Yes? But Mallory robs <b>only</b> agents who don\'t rob themselves. So, no.', 'No? But Mallory robs <b>every</b> agent who doesn\'t rob themselves. So, yes.'];
  let first = null, t0 = 0, said = '', run = 0;
  const tell = s => { if (s !== said) why.innerHTML = said = s; };
  const face = mood => $('.robber svg', egg).innerHTML = robot(MALLORY, 0, 0, mood);
  // h counts half turns: whole numbers show a side, and a half shows only the edge.
  function draw(h, word, stamp) {
    const a = h * Math.PI, c = Math.cos(a), R = 60, rx = Math.max(7, R * Math.abs(c)), side = 8 * Math.sin(a) * (c < 0 ? -1 : 1);
    coin.innerHTML = `<ellipse cx="${side}" rx="${rx}" ry="${R}" fill="#b07f12"/><ellipse rx="${rx}" ry="${R}" fill="${C.price}" stroke="${INK}" stroke-width="3"/><g transform="scale(${Math.abs(c).toFixed(3)} 1)"><circle r="49" fill="none" stroke="#b07f12" stroke-width="3"/><text y="14" font-size="38" font-weight="600" text-anchor="middle" style="fill:#10141a">${word}</text></g>
      ${stamp ? `<g opacity="${stamp}" transform="rotate(-9) scale(${2 - stamp})"><rect x="-88" y="-27" width="176" height="54" rx="8" fill="#1a212b" stroke="${C.fee}" stroke-width="5"/><text y="11" font-size="31" font-weight="600" text-anchor="middle" letter-spacing="2" style="fill:${C.fee}">REFUSED</text></g>` : ''}`;
  }
  function toss(now) {
    if (first == null || !egg.open) return; t0 ||= now; const t = calm ? 99 : (now - t0) / 1000, h = seg(t, 2.9, 3.4) + seg(t, 6.2, 6.6) + 8.5 * Math.pow(clamp((t - 7.6) / 2.3), 2), stamp = seg(t, 10.1, 10.35);
    draw(h, WORD[(first + Math.round(h)) % 2], stamp);
    tell(calm ? WHY[first] + ' ' + WHY[1 - first] : t < 3.1 ? WHY[first] : t < 6.4 ? WHY[1 - first] : t < 10.1 ? 'So, no. So, yes. So, no…' : 'Neither answer works, so no such robber can exist.');
    if (stamp === 1) { face('sad'); egg.classList.add('done'); $$('.choose button', egg).forEach(b => { b.hidden = +b.dataset.a === first; b.textContent = 'Try “' + ['yes', 'no'][b.dataset.a] + '” instead'; }); return; }
    run = requestAnimationFrame(toss);
  }
  const pick = a => { cancelAnimationFrame(run); first = a; t0 = 0; egg.classList.remove('done'); egg.classList.add('on'); face('sly'); run = requestAnimationFrame(toss); };
  function open() {
    tip.hidden = true; first = null; egg.className = ''; face('sly'); draw(0, '?'); tell('You decide.'); $$('.choose button', egg).forEach((b, i) => { b.hidden = false; b.textContent = ['Yes', 'No'][i]; });
    egg.showModal();
  }
  $$('.choose button', egg).forEach(b => b.onclick = () => pick(+b.dataset.a)); $('.x', egg).onclick = () => egg.close();
  egg.onclick = e => { if (e.target === egg) egg.close(); }; egg.onclose = () => { cancelAnimationFrame(run); first = null; tip.hidden = true; };
  document.addEventListener('click', e => { if (e.target.closest?.('.mallory') && !egg.open) open(); });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('b.mallory')) { e.preventDefault(); open(); } });
})();
