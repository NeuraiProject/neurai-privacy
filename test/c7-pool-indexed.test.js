// The indexed trees kept by levels (c7-pool-indexed.js) against the whole trees of c7-transaction.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { C7IndexedTree } from '../src/c7-pool-indexed.js';
import { Indexed } from '../src/c7-transaction.js';
import { encodeField } from '../src/poseidon.js';

const hex = b => Buffer.from(b).toString('hex');
// Deterministic values below 2^253, and so below the field modulus.
function values(count, seed) {
  let x = BigInt(seed) * 0x9e3779b97f4a7c15n + 1n;
  const out = [];
  for (let i = 0; i < count; i++) {
    let v = 0n;
    for (let k = 0; k < 4; k++) { x = (x * 6364136223846793005n + 1442695040888963407n) & ((1n << 64n) - 1n); v = (v << 64n) | x; }
    out.push(v & ((1n << 253n) - 1n) || 1n);
  }
  return out;
}
const bytes = list => { const out = new Uint8Array(32 * list.length); list.forEach((v, i) => out.set(encodeField(v), 32 * i)); return out; };
const pick = (count, n, seed) => values(count, seed).map(v => Number(v % BigInt(n)));
const samePaths = (mine, ref, places) => { for (const i of places) assert.equal(mine.path(i).map(hex).join(), ref.tree.path(i).map(hex).join(), 'path of leaf ' + i); };

test('C7 indexed trees kept by levels give the transcripts of the whole trees, one insertion after another', () => {
  for (const kind of ['nf', 'cm']) {
    const ref = new Indexed(kind), mine = new C7IndexedTree(kind);
    for (const v of values(1000, kind === 'nf' ? 1 : 2)) assert.equal(hex(mine.insert(v)), hex(ref.insert(v)));
    assert.equal(hex(mine.root), hex(ref.tree.root));
    assert.equal(mine.count, ref.count);
    samePaths(mine, ref, [0, 1, 7, 8, 9, 500, 999, 1000, 1001, 1007, 1008, 4095, ...pick(20, 1001, 3)]);
  }
});

test('C7 indexed trees kept by levels are the same built at once, from saved pages and by batches', async () => {
  for (const [kind, count, seed] of [['nf', 1000, 4], ['cm', 1000, 5], ['nf', 10000, 6]]) {
    const list = values(count, seed), ref = Indexed.of(kind, list), all = bytes(list);
    const built = await C7IndexedTree.build(kind, all);
    assert.equal(hex(built.root), hex(ref.tree.root), kind + ' ' + count + ' built at once');
    samePaths(built, ref, [0, count, ...pick(12, count + 1, seed)]);
    const pages = built.pages(), again = await C7IndexedTree.build(kind, all, { pages });
    assert.equal(hex(again.root), hex(ref.tree.root), 'from pages');
    samePaths(again, ref, pick(12, count + 1, seed + 1));
    // The last thousand values in batches of random sizes, on a tree built from the others.
    const start = count - 1000, tree = await C7IndexedTree.build(kind, all.subarray(0, 32 * start)), sizes = pick(1000, 300, seed + 2);
    let paced = 0;
    for (let at = start, b = 0; at < count; b++) {
      const end = Math.min(count, at + 1 + sizes[b]);
      await tree.insertMany(b % 2 ? list.slice(at, end) : all.subarray(32 * at, 32 * end), async () => { paced++; });
      at = end;
    }
    assert.equal(hex(tree.root), hex(ref.tree.root), 'by batches');
    samePaths(tree, ref, [count, ...pick(12, count + 1, seed + 3)]);
    // Trees grown by batches save the same pages as trees built at once.
    assert.deepEqual(tree.pages().map(hex), pages.map(hex));
    assert.ok(paced >= 0);
  }
});

test('C7 indexed layers change nothing under them, and give the transcripts of a fork of the whole tree', async () => {
  const kind = 'cm', list = values(800, 7), ref = Indexed.of(kind, list), base = await C7IndexedTree.build(kind, bytes(list));
  const root = hex(base.root), count = base.count, more = values(300, 8);
  // A layer with batches and single insertions, and a layer over it, as a scan and a transaction use them.
  const layer = base.fork(), refLayer = new Indexed(kind, ref);
  await layer.insertMany(more.slice(0, 200)); for (const v of more.slice(0, 200)) refLayer.insert(v);
  assert.equal(hex(layer.root), hex(refLayer.tree.root));
  for (const v of more.slice(200, 250)) assert.equal(hex(layer.insert(v)), hex(refLayer.insert(v)));
  const top = layer.fork(), refTop = new Indexed(kind, refLayer);
  for (const v of more.slice(250)) assert.equal(hex(top.insert(v)), hex(refTop.insert(v)));
  assert.equal(hex(top.root), hex(refTop.tree.root));
  samePaths(top, refTop, [0, 800, 1050, 1100, ...pick(10, 1101, 9)]);
  // What is under a layer is as it was.
  assert.equal(hex(base.root), root); assert.equal(base.count, count);
  assert.equal(hex(layer.root), hex(refLayer.tree.root)); assert.equal(layer.count, 1051);
  samePaths(base, ref, pick(10, 801, 10));
  // Random insertions and batches on layers, against the reference, then the same values on the tree itself.
  const deep = values(400, 11);
  let mineTop = base.fork(), refNow = new Indexed(kind, ref);
  for (let at = 0, n = 0; at < deep.length; n++) {
    const size = 1 + (n * 7) % 23, chunk = deep.slice(at, at + size);
    if (n % 3 === 0) { for (const v of chunk) assert.equal(hex(mineTop.insert(v)), hex(refNow.insert(v))); }
    else { await mineTop.insertMany(chunk); for (const v of chunk) refNow.insert(v); }
    if (n % 5 === 4) { mineTop = mineTop.fork(); refNow = new Indexed(kind, refNow); }
    at += size;
  }
  assert.equal(hex(mineTop.root), hex(refNow.tree.root));
  await base.insertMany(deep);
  assert.equal(hex(base.root), hex(mineTop.root));
});

test('C7 indexed trees refuse a value already there, value 0 and the pages of another tree', async () => {
  const list = values(100, 12), tree = await C7IndexedTree.build('nf', bytes(list));
  assert.throws(() => tree.insert(list[40]), /indexed duplicate/);
  assert.throws(() => tree.fork().insert(list[41]), /indexed duplicate/);
  assert.throws(() => tree.insert(0n), /indexed duplicate\/range/);
  const layer = tree.fork(); layer.insert(5n);
  assert.throws(() => layer.insert(5n), /indexed duplicate/);
  await assert.rejects(C7IndexedTree.build('nf', bytes([...list, list[3]])), /indexed duplicate/);
  await assert.rejects(C7IndexedTree.build('nf', bytes([...list.slice(0, 10), 0n])), /indexed duplicate/);
  const pages = tree.pages();
  await assert.rejects(C7IndexedTree.build('cm', bytes(list), { pages }), /indexed page header/);
  await assert.rejects(C7IndexedTree.build('nf', bytes(list.slice(1)), { pages }), /indexed page header/);
  const cut = pages.map(p => p.slice(0, -32));
  await assert.rejects(C7IndexedTree.build('nf', bytes(list), { pages: cut }), /indexed page length/);
  // The levels above the pages are hashed again from the top node of each page, so a page whose top node changed
  // gives another root. The nodes below are not hashed again: a saved page is named by its SHA-256 in the
  // authenticated head, and the store refuses one whose bytes changed.
  const changed = pages.map(p => { const q = p.slice(); q[q.length - 1] ^= 1; return q; });
  assert.notEqual(hex((await C7IndexedTree.build('nf', bytes(list), { pages: changed })).root), hex(tree.root));
});
