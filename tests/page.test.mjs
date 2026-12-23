// Does the page show the code, the proofs and the runs that are in this folder?
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const html = read('web/index.html'), scenes = read('web/scenes.js');
const { FLIPS, LINES, LATER } = runInNewContext(read('web/flips.js') + '; ({ FLIPS, LINES, LATER })');
const flips = JSON.parse(read('page/flips/flips.json')).runs, more = JSON.parse(read('page/flips/more.json'));
const plain = s => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const blocks = [...html.matchAll(/<pre>([\s\S]*?)<\/pre>/g)].map(m => plain(m[1]));
const block = start => blocks.find(b => b.startsWith(start)) ?? assert.fail(`no block starts with ${start}`);
const code = scenes.match(/const BYTES = '([0-9a-f |]+)'/)[1].split('|').join(' ').split(' ').map(x => parseInt(x, 16));

test('the whole gate on the page is till/src/lib.rt', () => {
  assert.ok(read('till/src/lib.rt').replace('#[derive(Clone, Copy)]\n', '').includes(block('pub struct Request')));
});
test('the first gate on the page is till_first/src/lib.rt', () => {
  assert.ok(read('till_first/src/lib.rt').includes(block('        if ask.price <= left {')));
});
test('the domino and the push are the proofs in till/proofs', () => {
  assert.ok(read('till/proofs/Invariants.antt').includes(block('serve = record {')));
  assert.ok(read('till/proofs/Step.antt').includes(block('pub step')));
});
test('the 25 instructions are the 69 bytes', () => {
  const listed = [...block(' 0  53').matchAll(/^ ?(\d+)  ((?:[0-9a-f]{2} )*[0-9a-f]{2})\s/gm)];
  assert.equal(listed.length, 25);
  assert.deepEqual(listed.flatMap(m => m[2].split(' ').map(x => parseInt(x, 16))), code);
  assert.equal(code.length, 69);
  assert.match(createHash('sha256').update(Buffer.from(code)).digest('hex'), /^3684b32d/);
});
test('all 552 flips on the page are the recorded runs', () => {
  assert.equal(FLIPS.length, 552);
  FLIPS.forEach((shown, k) => {
    const runs = flips[k], totals = runs.filter(r => /^\d+$/.test(r)), same = runs.every(r => r === runs[0]);
    const want = same ? runs[0] : totals.length === 3 && totals.every(t => BigInt(t) > 1000n) ? 'huge' : 'odd';
    assert.equal(shown, want, `bit ${k}`);
  });
});
test('the five more lines of customers are the recorded runs', () => {
  const names = Object.keys(more.runs), alive = Array.from(FLIPS.keys()).filter(k => FLIPS[k] === '723');
  assert.equal(names.length, LINES.length);
  assert.deepEqual(more.flips, alive);
  for (const k of alive) {
    const first = names.findIndex(n => more.runs[n][k].some(r => r !== more.runs[n][-1][0])) + 1;
    assert.equal(LATER[k] ?? 0, first, `bit ${k}`);
  }
  assert.deepEqual([alive.length, alive.length - Object.keys(LATER).length], [110, 67]);
});
test('the page loads nothing from anywhere else', () => {
  assert.doesNotMatch(html.replace(/<a [^>]+>/g, ''), /(src|href)="https?:/);
  assert.doesNotMatch(read('web/film.css') + read('web/fonts.css'), /url\(["']?https?:/);
});
