import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const read = name => readFileSync(new URL('../web/' + name, import.meta.url), 'utf8');
const heist = read('heist.js');
const replay = read('replay.js');
const html = read('index.html');

// Just the DOM operations used by replay.js. Each run has its own data and controls.
function element(selectors = {}) {
  const classes = new Set();
  const listeners = {};
  return {
    children: [], style: {}, textContent: '',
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
  const main = element(), next = element(), reset = element(), v1 = vault(), v2 = vault();
  const h1 = element();
  h1.hidden = /<h1\b[^>]*\bhidden\b/.test(html);
  const document = element({ main, h1, '#next': next, '#reset': reset, '#ticket': element(), '#v1': v1, '#v2': v2 });
  document.createElement = () => element();
  for (const button of [next, reset]) {
    button.focus = () => { document.activeElement = button; };
  }
  const window = {};
  runInNewContext(heist, { window });
  change(window.HEIST.requests);
  runInNewContext(replay, { window, document });
  return { document, main, next, reset, v1, v2 };
}

const stamps = el => el.querySelector('.log').children.map(li => li.children[1].textContent);
const total = el => el.querySelector('.total b').textContent;
const end = el => el.querySelector('.end');

function play(next) {
  for (let i = 0; i < 5; i++) next.click();
}

test('all ten stamps match and only clearances add amount plus fee', () => {
  const { document, next, v1, v2 } = load();
  assert.equal(document.querySelector('h1').hidden, false);
  play(next);
  assert.deepEqual(stamps(v1), ['ALARM', 'ALARM', 'HUMAN CHECK', 'CLEARED', 'ALARM']);
  assert.deepEqual(stamps(v2), ['ALARM', 'ALARM', 'HUMAN CHECK', 'ALARM', 'CLEARED']);
  assert.equal(total(v1), '$10.01');
  assert.equal(total(v2), '$10.00');
  assert.equal(end(v1).textContent, 'Proof passed. $0.01 over the cap.');
  assert.equal(end(v2).textContent, 'Proof passed. The cap held.');
  assert.equal(next.disabled, true);
});

test('Start over clears both vaults and replays from the first request', () => {
  const { document, next, reset, v1, v2 } = load();
  next.focus();
  play(next);
  assert.equal(document.activeElement, reset);
  reset.click();
  for (const el of [v1, v2]) {
    assert.deepEqual(stamps(el), []);
    assert.equal(total(el), '$0.00');
    assert.equal(end(el).hidden, true);
    assert.equal(el.classList.contains('held'), false);
    assert.equal(el.classList.contains('robbed'), false);
  }
  assert.equal(next.disabled, false);
  next.click();
  assert.deepEqual(stamps(v1), ['ALARM']);
  assert.deepEqual(stamps(v2), ['ALARM']);
});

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
  ['a charge for HUMAN CHECK', rows => { rows[2].gone_v2 = 100; }],
]) {
  test('refuses ' + label + ' before showing any results', () => {
    const { document, main, next, reset, v1, v2 } = load(change);
    assert.equal(document.querySelector('h1').hidden, true);
    assert.equal(main.children.length, 1);
    const [error] = main.children;
    assert.equal(error.role, 'alert');
    assert.match(error.textContent, /totals do not match/);
    reset.click();
    play(next);
    for (const el of [v1, v2]) {
      assert.deepEqual(stamps(el), []);
      assert.doesNotMatch(end(el).textContent, /Proof passed/);
    }
  });
}
