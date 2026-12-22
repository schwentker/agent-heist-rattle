import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { runInNewContext } from 'node:vm';

// verify.sh points WEB at a copy that holds the output of its own run.
const web = process.env.WEB ? pathToFileURL(process.env.WEB + '/') : new URL('../web/', import.meta.url);
const read = name => readFileSync(new URL(name, web), 'utf8');
const heist = read('heist.js');
const replay = read('replay.js');
const html = read('index.html');

// Just the DOM operations used by replay.js. Each run has its own data and controls.
function element(selectors = {}) {
  const classes = new Set();
  const listeners = {};
  return {
    children: [], style: {}, dataset: {}, textContent: '',
    querySelector: selector => selectors[selector],
    setAttribute(name, value) { this[name] = value; },
    append(...items) { this.children.push(...items); },
    replaceChildren(...items) { this.children = items; },
    addEventListener(name, handler) { listeners[name] = handler; },
    click() { if (!this.disabled) listeners.click?.(); },
    classList: {
      add: name => classes.add(name),
      remove: (...names) => names.forEach(name => classes.delete(name)),
      toggle: (name, on) => on ? classes.add(name) : classes.delete(name),
      contains: name => classes.has(name),
    },
  };
}

function vault() {
  return element({ '.log': element(), '.total b': element(), '.fill': element(), '.end': element() });
}

function load(change = () => {}) {
  const main = element(), v1 = vault(), v2 = vault();
  const ids = { '#v1': v1, '#v2': v2 };
  for (const [, id] of html.matchAll(/ id="([^"]+)"/g)) ids['#' + id] ??= element();
  for (const id of ['#rest', '#outcome']) {
    ids[id].hidden = new RegExp(`id="${id.slice(1)}"[^>]* hidden`).test(html);
  }
  for (const [, stamp] of html.matchAll(/data-stamp="([^"]+)"/g)) {
    const button = element();
    button.dataset.stamp = stamp;
    ids['#choices'].append(button);
  }
  const document = element({ main, ...ids });
  document.createElement = () => element();
  for (const el of Object.values(ids)) el.focus = () => { document.activeElement = el; };
  const window = {};
  runInNewContext(heist, { window });
  change(window.HEIST.requests, window.HEIST);
  runInNewContext(replay, { window, document });
  return { document, ids, main, next: ids['#next'], reset: ids['#reset'], v1, v2 };
}

const stamps = el => el.querySelector('.log').children.map(li => li.children[1].textContent);
const total = el => el.querySelector('.total b').textContent;
const end = el => el.querySelector('.end');

function play(next) {
  for (let i = 0; i < 5; i++) next.click();
}

test('all ten stamps match and only clearances add amount plus fee', () => {
  const { next, v1, v2 } = load();
  play(next);
  assert.deepEqual(stamps(v1), ['ALARM', 'ALARM', 'HUMAN CHECK', 'CLEARED', 'ALARM']);
  assert.deepEqual(stamps(v2), ['ALARM', 'ALARM', 'HUMAN CHECK', 'ALARM', 'CLEARED']);
  assert.equal(total(v1), '$10.01');
  assert.equal(total(v2), '$10.00');
  assert.equal(end(v1).textContent, 'Proof passed. $0.01 over the cap.');
  assert.equal(end(v2).textContent, 'Proof passed. The cap held.');
  assert.equal(next.disabled, true);
});

for (const button of ['#reset', '#again']) {
  test('Start over (' + button + ') goes back to the question and clears both heists', () => {
    const { document, ids, next, reset, v1, v2 } = load();
    ids['#choices'].children[0].click();
    next.focus();
    play(next);
    assert.equal(document.activeElement, reset);
    ids['#send'].click();
    ids[button].click();
    assert.equal(ids['#ask'].hidden, false);
    assert.equal(ids['#rest'].hidden, true);
    assert.equal(document.activeElement, ids['#question']);
    for (const el of [v1, v2]) {
      assert.deepEqual(stamps(el), []);
      assert.equal(total(el), '$0.00');
      assert.equal(end(el).hidden, true);
      assert.equal(el.classList.contains('held'), false);
      assert.equal(el.classList.contains('robbed'), false);
    }
    assert.equal(ids['#outcome'].hidden, true);
    assert.equal(ids['#calls'].children.length, 0);
    assert.equal(ids['#send'].disabled, false);
    // And it all plays again.
    ids['#choices'].children[1].click();
    assert.ok(ids['#verdict'].textContent.startsWith('You sounded the alarm.'));
    play(next);
    assert.equal(total(v1), '$10.01');
    ids['#send'].click();
    assert.equal(ids['#calls'].children.length, 3);
  });
}

test('multiple clearances accumulate and later alarms preserve the total', () => {
  const { next, v1 } = load(rows => {
    rows[0].v1 = 'CLEARED';
    for (const row of rows) row.gone_v1 += 500;
  });
  play(next);
  assert.equal(total(v1), '$15.01');
});

for (const [label, change] of [
  ['a final gone_v2 of zero', rows => { rows.at(-1).gone_v2 = 0; }],
  ['an incorrect intermediate v1 total', rows => { rows[3].gone_v1 = 999; }],
  ['a second heist whose total is wrong', (rows, all) => { all.calls[2].gone = 500; }],
  ['a second heist whose stamp is wrong', (rows, all) => { all.calls[3].stamps[0] = 'CLEARED'; }],
  ['leftovers that are the whole cap', (rows, all) => { all.calls[3].cap = 1000; }],
  ['a missing call', (rows, all) => { all.calls.pop(); }],
  ['a charge for HUMAN CHECK', rows => { rows[2].gone_v2 = 100; }],
]) {
  test('refuses ' + label + ' before showing any results', () => {
    const { ids, main, next, reset, v1, v2 } = load(change);
    assert.equal(ids['#rest'].hidden, true);
    assert.equal(main.children.length, 1);
    const [error] = main.children;
    assert.equal(error, ids['#error']);
    assert.match(html, /id="error" role="alert"/);
    assert.match(error.textContent, /totals do not match/);
    reset.click();
    play(next);
    for (const el of [v1, v2]) {
      assert.deepEqual(stamps(el), []);
      assert.doesNotMatch(end(el).textContent, /Proof passed/);
    }
  });
}

test('the answer stays hidden until someone picks, and then it is the gates\' own', () => {
  for (const [i, said] of ['You cleared it.', 'You sounded the alarm.', 'You asked a human.'].entries()) {
    const { document, ids } = load();
    assert.equal(ids['#rest'].hidden, true);
    assert.equal(ids['#verdict'].textContent, '');
    ids['#choices'].children[i].click();
    assert.equal(ids['#rest'].hidden, false);
    assert.equal(ids['#ask'].hidden, true);
    assert.equal(document.activeElement, ids['#headline']);
    assert.ok(ids['#verdict'].textContent.startsWith(said));
    assert.match(ids['#verdict'].textContent, /\$10\.01.*\$10\.00.*Version 1 cleared it\. Version 2 sounded the alarm\./);
  }
});

test('the evidence can be opened without answering', () => {
  const { ids } = load();
  ids['#skip'].click();
  assert.equal(ids['#rest'].hidden, false);
  assert.ok(ids['#verdict'].textContent.startsWith("Lola's request"));
});

test('the second heist shows one call, two calls and the leftovers', () => {
  const { ids } = load();
  assert.equal(ids['#outcome'].hidden, true);
  ids['#send'].click();
  assert.equal(ids['#outcome'].hidden, false);
  const cards = ids['#calls'].children.map(card => {
    const [title, , total, log] = card.children;
    return [title.textContent, total.children[0].textContent, ...log.children.map(li => li.children[1].textContent)];
  });
  assert.deepEqual(cards, [
    ['One call', '$5.00', 'CLEARED', 'ALARM'],
    ['Two calls', '$10.01', 'CLEARED', 'CLEARED'],
    ['Two calls, one budget', '$5.00', 'CLEARED', 'ALARM'],
  ]);
});

test('links into the source point at the line they describe', () => {
  const links = [...html.matchAll(/blob\/main\/(\S+?)#L(\d+)" data-line="([^"]+)"/g)];
  assert.equal(links.length, (html.match(/#L\d+/g)).length);
  for (const [, path, line, text] of links) {
    const source = readFileSync(new URL('../' + path, import.meta.url), 'utf8').split('\n');
    assert.ok(source[line - 1].trim().startsWith(text), `${path}:${line} isn't "${text}"`);
  }
});
