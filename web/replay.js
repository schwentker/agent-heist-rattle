// Replays heist.js, which is the compiled gates' own output. No decisions are made here.
(() => {
  const { cap, requests } = window.HEIST;
  const $ = (q, el = document) => el.querySelector(q);
  const usd = (cents) => '$' + (cents / 100).toFixed(2);
  const next = $('#next');
  let at = 0;

  function ticket(r) {
    const box = $('#ticket');
    box.replaceChildren();
    const who = document.createElement('b');
    const what = document.createElement('p');
    if (r) {
      who.textContent = r.who;
      const fee = r.fee ? ` plus a ${usd(r.fee)} fee` : '';
      what.textContent = `Key ${r.key}, badge ${r.badge.toLowerCase()}. Wants ${usd(r.amount)}${fee}.`;
    } else {
      who.textContent = 'The crew is outside';
      what.textContent = `Both vaults allow ${usd(cap)} in total. Keys 13 and 666 were revoked.`;
    }
    box.append(who, what);
  }

  function door(id, r, stamp, gone) {
    const el = $('#' + id);
    const li = document.createElement('li');
    const who = document.createElement('span');
    const mark = document.createElement('span');
    who.textContent = `${r.who}, ${usd(r.amount + r.fee)}`;
    mark.textContent = stamp;
    mark.className = 'stamp ' + stamp.split(' ')[0];
    li.append(who, mark);
    $('.log', el).append(li);
    $('.total b', el).textContent = usd(gone);
    // The cap line sits at 90% of the bar, so a robbery is visible past it.
    $('.fill', el).style.width = gone > cap ? '100%' : (gone / cap) * 90 + '%';
    el.classList.toggle('robbed', gone > cap);
  }

  function finish() {
    for (const id of ['v1', 'v2']) {
      const el = $('#' + id);
      const gone = requests.at(-1)['gone_' + id];
      const end = $('.end', el);
      end.hidden = false;
      end.textContent = gone > cap
        ? `Proof passed. ${usd(gone - cap)} over the cap.`
        : `Proof passed. The cap held.`;
      if (gone <= cap) el.classList.add('held');
    }
    next.disabled = true;
    next.textContent = 'Heist over';
  }

  function step() {
    const r = requests[at++];
    ticket(r);
    door('v1', r, r.v1, r.gone_v1);
    door('v2', r, r.v2, r.gone_v2);
    next.textContent = 'Send the next request';
    if (at === requests.length) finish();
  }

  function reset() {
    at = 0;
    ticket(null);
    for (const id of ['v1', 'v2']) {
      const el = $('#' + id);
      el.classList.remove('robbed', 'held');
      $('.log', el).replaceChildren();
      $('.total b', el).textContent = usd(0);
      $('.fill', el).style.width = '0';
      $('.end', el).hidden = true;
    }
    next.disabled = false;
    next.textContent = 'Send the first request';
  }

  next.addEventListener('click', step);
  $('#reset').addEventListener('click', reset);
  reset();
})();
