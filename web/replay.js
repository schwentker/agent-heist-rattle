// Replays heist.js, which is the compiled gates' own output. No decisions are made here.
(() => {
  const { cap, revoked, requests: rows, agents, calls } = window.HEIST ?? {};
  const $ = (q, el = document) => el.querySelector(q);
  const usd = (cents) => '$' + (cents / 100).toFixed(2);
  const isCents = n => Number.isSafeInteger(n) && n >= 0;

  // Check both ledgers before the first step. Replay only the rows we checked.
  const requests = Array.isArray(rows) ? rows.map(row => ({ ...row })) : [];
  function totalsMatch() {
    if (!requests.length || !isCents(cap)) return false;
    const gone = { v1: 0, v2: 0 };
    for (const row of requests) {
      if (!isCents(row?.amount) || !isCents(row.fee)) return false;
      const charge = row.amount + row.fee;
      if (!isCents(charge)) return false;
      for (const id of ['v1', 'v2']) {
        if (row[id] === 'CLEARED') gone[id] += charge;
        if (!isCents(gone[id]) || gone[id] !== row['gone_' + id]) return false;
      }
    }
    return true;
  }

  // The second heist: who was in each call to version 2, and what the call's cap has to be.
  function callsMatch() {
    if (!Array.isArray(agents) || agents.length !== 2 || !Array.isArray(calls) || calls.length !== 4) return false;
    if (!agents.every(a => isCents(a?.amount) && isCents(a.fee))) return false;
    const [a, b] = agents;
    const alone = calls.find(c => c?.call === 'a_alone')?.gone;
    const plan = { together: [cap, a, b], a_alone: [cap, a], b_alone: [cap, b], b_leftovers: [cap - alone, b] };
    return Object.entries(plan).every(([name, [limit, ...sent]]) => {
      const call = calls.find(c => c?.call === name);
      if (!call || call.cap !== limit || call.stamps?.length !== sent.length) return false;
      const gone = sent.reduce((sum, r, i) => sum + (call.stamps[i] === 'CLEARED' ? r.amount + r.fee : 0), 0);
      return isCents(gone) && gone === call.gone;
    });
  }

  if (!totalsMatch() || !callsMatch()) {
    const error = $('#error');
    error.textContent = 'Replay stopped. The vault totals do not match the requests in heist.js.';
    $('main').replaceChildren(error);
    return;
  }

  const add = (parent, tag, text, className) => {
    const el = document.createElement(tag);
    el.textContent = text;
    if (className) el.className = className;
    parent.append(el);
    return el;
  };

  // The question. The answer comes from the gates' own stamps, and it stays hidden until someone picks.
  const lola = requests.find(r => r.v1 !== r.v2);
  const facts = [
    ['Spending limit', usd(cap)], ['Badge', lola.badge], ['Key', revoked.includes(lola.key) ? 'Revoked' : 'In good standing'],
    ['Purchase', usd(lola.amount)], ['Processing fee', usd(lola.fee)],
  ];
  for (const [name, value] of facts) {
    add($('#facts'), 'dt', name);
    add($('#facts'), 'dd', value);
  }

  const did = { CLEARED: 'cleared it', ALARM: 'sounded the alarm', 'HUMAN CHECK': 'asked a human' };
  function reveal(choice) {
    const total = usd(lola.amount + lola.fee);
    const you = choice ? `You ${did[choice]}. ` : '';
    $('#verdict').textContent = `${you}Lola's request comes to ${total}, and the vault is capped at ${usd(cap)}. `
      + `Version 1 ${did[lola.v1]}. Version 2 ${did[lola.v2]}. Both had passed their proofs.`;
    $('#ask').hidden = true;
    $('#rest').hidden = false;
    $('#headline').focus();
  }
  for (const button of $('#choices').children) {
    button.addEventListener('click', () => reveal(button.dataset.stamp));
  }
  $('#skip').addEventListener('click', () => reveal(null));

  // The second heist.
  $('#budget').textContent = usd(cap);
  $('#wants').textContent = agents.map(a => `${a.who} wants ${usd(a.amount)} plus a ${usd(a.fee)} fee.`).join(' ');
  $('#send').addEventListener('click', () => {
    const by = Object.fromEntries(calls.map(c => [c.call, c]));
    const box = $('#calls');
    box.replaceChildren();
    for (const [title, note, ...made] of [
      ['One call', 'Both requests, one cap.', by.together],
      ['Two calls', 'Each gets the whole cap.', by.a_alone, by.b_alone],
      ['Two calls, one budget', 'The second gets the leftovers.', by.a_alone, by.b_leftovers],
    ]) {
      const gone = made.reduce((sum, call) => sum + call.gone, 0);
      const card = add(box, 'article', '', 'vault ' + (gone > cap ? 'robbed' : 'held'));
      add(card, 'h3', title);
      add(card, 'p', note, 'mute');
      const total = add(card, 'div', '', 'total');
      add(total, 'b', usd(gone));
      add(total, 'span', 'left the vault');
      const log = add(card, 'ol', '', 'log');
      made.flatMap(call => call.stamps).forEach((stamp, i) => {
        const li = add(log, 'li', '');
        add(li, 'span', `${agents[i].who}, ${usd(agents[i].amount + agents[i].fee)}`);
        add(li, 'span', stamp, 'stamp ' + stamp.split(' ')[0]);
      });
    }
    $('#outcome').hidden = false;
    $('#outcome').focus();
    $('#send').disabled = true;
  });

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
    if (document.activeElement === next) $('#reset').focus();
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

  // Start over means all of it: both heists, and back to the question.
  function startOver() {
    reset();
    $('#outcome').hidden = true;
    $('#calls').replaceChildren();
    $('#send').disabled = false;
    $('#rest').hidden = true;
    $('#ask').hidden = false;
    $('#question').focus();
  }

  next.addEventListener('click', step);
  for (const id of ['#reset', '#again']) $(id).addEventListener('click', startOver);
  reset();
})();
