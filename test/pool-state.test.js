import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { poolIndexedLeaf, poolTreeNode } from '../src/pool-state.js';
import { BN254_SCALAR_FIELD, decodeField } from '../src/poseidon.js';
import { C7PublicWorld, Sparse } from '../src/c7-transaction.js';
import { C7AppendTree, C7Values, C7_SUBTREE_LEAVES } from '../src/c7-pool-tree.js';
import { C7PoolState, C7StatePart, C7MemoryStore, c7SortedOrder, c7LowerBound } from '../src/c7-pool-state.js';
import { C7PoolStore } from '../src/c7-pool-store.js';
import { C7RowColumns, C7_POOL_FORMS, encodeC7StatePart, c7Sha256Hex } from '../src/c7-pool-format.js';

const hex = bytes => Buffer.from(bytes).toString('hex');
const field = value => Uint8Array.from(Buffer.from(value.toString(16).padStart(64, '0'), 'hex'));
const deployment = JSON.parse(readFileSync(new URL('./fixtures/c7-deployment.json', import.meta.url))).deployment;

// CP1 roots frozen independently by NIP/bench/nip043_crypto_profile.py, including
// two nonzero leaves and an indexed tree whose insertion order is not sorted.
test('CP1 public trees of the C7 world match the independent vectors', () => {
  const world = new C7PublicWorld();
  assert.equal(hex(world.notes.root), '2f68a1c58e257e42a17a6c61dff5551ed560b9922ab119d5ac8e184c9734ead9');
  assert.equal(hex(world.nfs.tree.root), '14203f41551cb6fcd89b5d55a6f185dd280294c720c6e036ce61f9c0486306ab');
  assert.equal(hex(world.seen.tree.root), '0be6babfe208aa2911f64e3dfa993d5d0a3e7047522217249634d62d3998155b');
  // The empty world is the birth state of a C7 deployment.
  assert.equal(hex(world.opening()), deployment.anchor.opening);
  const first = 0x0c37d0d38b0b54c36f4d82617d3b959475f652d1776418270e9af1ada4b9a4d4n;
  const second = 0x18ae717ad62da856c8e3ed752eab5633c7c988c57d8f2298e1cba067b8857761n;
  world.transition({ form: 'D0', cms: [field(first)], nfs: [], rootIndex: null });
  world.transition({ form: 'D1', cms: [field(second)], nfs: [], rootIndex: null });
  assert.equal(hex(world.notes.root), '18411515318a26ebb43bda66b90d3ef85052107f7a872ed26bf60a85be81382f');
  assert.equal(hex(world.seen.tree.root), '08c3b82c2bf05a94273ed31521a232a17caf31484c37c0589809d38b59a5545f');
});

test('tree primitives reject malformed inputs and the world rejects bad transitions', () => {
  assert.throws(() => poolTreeNode(new Uint8Array(31), new Uint8Array(32)), /32 bytes/);
  assert.throws(() => poolIndexedLeaf('xx', 0n, 0n, 0), /cm or nf/);
  assert.throws(() => poolIndexedLeaf('nf', 0n, 0n, 0x100000000), /uint32/);
  const world = new C7PublicWorld();
  assert.throws(() => world.transition({ form: 'D1', cms: [field(7n)], nfs: [], rootIndex: null }), /mode/);
  world.transition({ form: 'D0', cms: [field(7n)], nfs: [], rootIndex: null });
  assert.throws(() => world.transition({ form: 'D1', cms: [field(7n)], nfs: [], rootIndex: null }), /indexed duplicate/);
  assert.throws(() => world.transition({ form: 'T1', cms: [field(8n)], nfs: [field(9n)], rootIndex: 1 }), /historical root/);
  assert.throws(() => world.transition({ form: 'T2', cms: [field(8n)], nfs: [field(9n)], rootIndex: 0 }), /transition shape/);
});

// A made-up thread that uses every form, as the events of a scan: values as hex, and the opening after each one.
const unhex = text => Uint8Array.from(Buffer.from(text, 'hex'));
const step = e => ({ form: e.form, cms: e.cms.map(unhex), nfs: e.nfs.map(unhex), rootIndex: e.rootIndex });
function thread(length, seed = 'thread') {
  const world = new C7PublicWorld(), events = [], openings = [hex(world.opening())];
  let made = 0;
  const value = () => hex(field(BigInt('0x' + createHash('sha256').update(`${seed}:${made++}`).digest('hex')) % BN254_SCALAR_FIELD || 1n));
  const forms = ['D1', 'T1', 'T2', 'T3', 'W_partial_no_change', 'W_partial_change', 'J2', 'D1', 'T2', 'W_full_no_change'];
  // The thread ends with the reserve in place, so that any form but D0 can follow.
  for (let i = 0; events.length < length || !world.mode; i++) {
    const form = world.mode ? forms[i % forms.length] : 'D0', deposit = form[0] === 'D';
    const created = deposit || form === 'J2' || form === 'W_partial_change' ? 1 : form[0] === 'T' ? Number(form[1]) : 0;
    const event = { form, cms: Array.from({ length: created }, value), nfs: Array.from({ length: deposit ? 0 : form === 'J2' ? 2 : 1 }, value),
      rootIndex: deposit ? null : (7 * i) % world.roots.length };
    world.transition(step(event)); events.push(event); openings.push(hex(world.opening()));
  }
  return { world, events, openings, value };
}
// Everything a world holds: the entries and the nodes of its four trees.
const whole = w => ({ opening: hex(w.opening()), notes: w.noteCount, mode: w.mode, roots: w.roots.map(hex),
  trees: [w.notes, w.history, w.nfs.tree, w.seen.tree].map(tree => tree.layers), entries: [w.nfs, w.seen].map(t => [t.entries, t.order]) });

test('a world built at once is the world of the transitions, one after another', () => {
  const { world, events, openings, value } = thread(60);
  assert.equal(hex(C7PublicWorld.after([]).opening()), deployment.anchor.opening);
  for (const length of [1, 2, 3, 17, 40]) assert.equal(hex(C7PublicWorld.after(events.slice(0, length)).opening()), openings[length]);
  const direct = C7PublicWorld.after(events);
  assert.deepEqual(whole(direct), whole(world));
  // Whatever comes next has the same transcript on both.
  const next = { form: 'T3', cms: [value(), value(), value()], nfs: [value()], rootIndex: 5 }, transcript = hex(direct.transition(step(next)));
  assert.equal(hex(world.transition(step(next))), transcript);
  // What a transition refuses in a value, this refuses too.
  const twice = events.map((e, i) => (i === 9 ? { ...e, cms: [events[0].cms[0], ...e.cms.slice(1)] } : e));
  assert.throws(() => C7PublicWorld.after(twice), /indexed duplicate/);
  assert.throws(() => C7PublicWorld.after([{ ...events[0], cms: ['00'.repeat(32)] }]), /indexed duplicate/);
  assert.throws(() => C7PublicWorld.after([{ ...events[0], form: 'D9' }]), /form/);
});

test('the entry before a new value is the one a search through every entry finds', () => {
  // The linked list as the plain search builds it, and its tree hashed from the leaves.
  const entries = [[0n, 0n, 0]], world = new C7PublicWorld(), { value } = thread(1, 'order');
  const root = leaves => { let row = leaves, empty = field(0n);
    for (let i = 0; i < 32; i++) { const above = []; for (let n = 0; n < row.length; n += 2) above.push(poolTreeNode(row[n], row[n + 1] ?? empty)); row = above; empty = poolTreeNode(empty, empty); }
    return hex(row[0]); };
  for (let i = 0; i < 90; i++) {
    const cm = value(), v = decodeField(unhex(cm));
    let before = 0;
    for (let k = 0; k < entries.length; k++) if (entries[k][0] < v && entries[k][0] > entries[before][0]) before = k;
    const [pv, nv, ni] = entries[before];
    entries[before] = [pv, v, entries.length]; entries.push([v, nv, ni]);
    world.transition(step({ form: i ? 'D1' : 'D0', cms: [cm], nfs: [], rootIndex: null }));
  }
  assert.deepEqual(world.seen.entries, entries);
  assert.equal(hex(world.seen.tree.root), root(entries.map(e => poolIndexedLeaf('cm', ...e))));
  assert.deepEqual(world.seen.order.map(i => entries[i][0]), entries.map(e => e[0]).sort((a, b) => (a < b ? -1 : 1)));
});

test('a transition on a layer leaves the world under it as it was', () => {
  const { world, events, value } = thread(40), before = whole(world), copy = C7PublicWorld.after(events);
  // Values next to each other, out of order: the entry before the last two is one that the layer itself added.
  const near = decodeField(unhex(events[5].cms[0])), close = n => hex(field(near + n));
  const three = { form: 'T3', cms: [close(2n), close(1n), close(3n)], nfs: [value()], rootIndex: 3 };
  const layer = world.fork(), transcript = hex(layer.transition(step(three)));
  assert.deepEqual(whole(world), before);
  assert.equal(transcript, hex(copy.transition(step(three)))); assert.equal(hex(layer.opening()), hex(copy.opening()));
  // A second transition on the same layer, and one on a layer over it.
  const two = { form: 'J2', cms: [close(5n)], nfs: [close(8n), close(7n)], rootIndex: world.roots.length };
  const upper = layer.fork(), expected = hex(copy.transition(step(two)));
  assert.equal(hex(upper.transition(step(two))), expected); assert.equal(hex(layer.transition(step(two))), expected);
  assert.deepEqual(whole(world), before);
  // A value is refused when the world under the layer has it, and when the layer added it.
  const again = cm => ({ form: 'T1', cms: [cm], nfs: [value()], rootIndex: 0 });
  assert.throws(() => world.fork().transition(step(again(events[5].cms[0]))), /indexed duplicate/);
  assert.throws(() => layer.fork().transition(step(again(close(2n)))), /indexed duplicate/);
  assert.throws(() => layer.transition(step({ form: 'T1', cms: [value()], nfs: [close(8n)], rootIndex: 0 })), /indexed duplicate/);
  assert.deepEqual(whole(world), before);
});

test('an append-only tree kept by subtrees is the sparse tree of its leaves', async () => {
  const N = 2600, leaves = Array.from({ length: N }, (_, i) => field(BigInt(i * 7919 + 13)));
  const tree = new C7AppendTree();
  for (const leaf of leaves) tree.append(leaf);
  const full = Sparse.of(leaves);
  assert.equal(tree.caps.count, Math.floor(N / C7_SUBTREE_LEAVES));
  assert.equal(hex(tree.root), hex(full.root));
  assert.deepEqual(tree.nextPath().map(hex), full.path(N).map(hex));
  assert.equal(hex(new C7AppendTree(tree.frontier, tree.caps).root), hex(full.root));
  const all = new C7Values(); for (const leaf of leaves) all.push(leaf);
  let asked = 0;
  const read = async (a, b) => { asked += b - a; return all.range(a, b).slice(); };
  // The path of a leaf in the tree as it was at any size, from at most two subtrees of leaves.
  for (const count of [1, 2, 1023, 1024, 1025, 2047, 2048, 2049, N]) {
    const past = Sparse.of(leaves.slice(0, count));
    for (const index of new Set([0, count - 1, Math.floor(count / 2), Math.max(0, count - 1025)])) {
      asked = 0;
      const { path, root } = await tree.pathAt(index, count, read);
      assert.deepEqual(path.map(hex), past.path(index).map(hex), `path of ${index} at ${count}`);
      assert.equal(hex(root), hex(past.root));
      assert.ok(asked <= 2 * C7_SUBTREE_LEAVES);
    }
  }
  // Resumed from a frontier, or rebuilt at a size from its subtree roots and the leaves of the last subtree.
  const half = new C7AppendTree(); for (const leaf of leaves.slice(0, 1500)) half.append(leaf);
  const resumed = new C7AppendTree(half.frontier, half.caps); for (const leaf of leaves.slice(1500)) resumed.append(leaf);
  assert.equal(hex(resumed.root), hex(full.root)); assert.equal(resumed.caps.count, tree.caps.count);
  for (const count of [0, 1, 1023, 1024, 1025, 2048, 2049, N]) assert.equal(hex((await C7AppendTree.at(count, tree.caps, read)).root), hex(Sparse.of(leaves.slice(0, count)).root));
  // Without the older subtree roots it appends and gives its root; a path needs them.
  const lazy = new C7AppendTree(half.frontier, new C7Values(), 1);
  for (const leaf of leaves.slice(1500)) lazy.append(leaf);
  assert.equal(hex(lazy.root), hex(full.root));
  await assert.rejects(lazy.pathAt(10, N, read), /subtree roots not loaded/);
  lazy.loadCaps(tree.caps);
  assert.deepEqual((await lazy.pathAt(10, N, read)).path.map(hex), full.path(10).map(hex));
  // A copy appends without changing the tree it was made from.
  const copy = tree.copy(); copy.append(field(5n));
  assert.equal(hex(tree.root), hex(full.root)); assert.equal(tree.count, N); assert.equal(copy.count, N + 1);
  assert.throws(() => new C7AppendTree({ count: 3, ommers: [field(1n)] }), /frontier/);
  assert.throws(() => tree.append(new Uint8Array(31)), /append/);
});

test('values in order are found by bisection', () => {
  const values = new Uint8Array(32 * 50);
  for (let i = 0; i < 50; i++) values.set(field(BigInt('0x' + createHash('sha256').update('v' + i).digest('hex')) % BN254_SCALAR_FIELD), 32 * i);
  const order = c7SortedOrder(values), at = i => hex(values.subarray(32 * order[i], 32 * order[i] + 32));
  for (let i = 1; i < 50; i++) assert.ok(at(i - 1) < at(i));
  for (let i = 0; i < 50; i++) assert.equal(order[c7LowerBound(values, order, values.subarray(32 * i, 32 * i + 32))], i);
  assert.equal(c7LowerBound(values, order, new Uint8Array(32)), 0);
  assert.equal(c7LowerBound(values, order, new Uint8Array(32).fill(0xff)), 50);
});

/** A pool state with the transitions of `events` (the thread above): chunks of `size` sealed and the rest as its
 * tail, as the scanner leaves it. */
async function poolOf(events, size) {
  const pool = new C7PoolState(), identity = { checkpointStoreId: () => 'test', sealCheckpoint: v => JSON.stringify(v), openCheckpoint: t => JSON.parse(t) };
  const store = new C7PoolStore({ store: pool.memoryStore, identity, deployment });
  pool.attach('test', store); pool.size = size;
  const world = new C7PublicWorld(), openings = [], rows = [];
  for (const e of events) {
    openings.push(world.opening());
    world.transition(step(e));
    rows.push({ form: e.form, rootIndex: e.rootIndex, nfs: e.nfs.map(unhex), cms: e.cms.map(unhex), noteRoot: e.cms.length ? world.notes.root.slice() : null });
  }
  const counts = { notes: 0, nfs: 1, seen: 1, history: 0, mode: 0 }, sealed = Math.floor(rows.length / size);
  let previous = '00'.repeat(32);
  for (let k = 0; k < sealed; k++) {
    const chunk = rows.slice(k * size, (k + 1) * size), columns = new C7RowColumns(size), nfs = [], cms = [], roots = [];
    chunk.forEach((r, i) => {
      columns.forms[i] = C7_POOL_FORMS.indexOf(r.form); columns.rootIndexes[i] = r.rootIndex ?? 0xffffffff;
      nfs.push(...r.nfs); cms.push(...r.cms); if (r.noteRoot) roots.push(r.noteRoot);
      columns.nfEnd[i] = nfs.length; columns.cmEnd[i] = cms.length; columns.rootEnd[i] = roots.length;
    });
    columns.nfs = Buffer.concat(nfs); columns.cms = Buffer.concat(cms); columns.roots = Buffer.concat(roots);
    const bytes = encodeC7StatePart({ poolId: '11'.repeat(32), index: k, previous, opening: openings[k * size], columns }), name = c7Sha256Hex(bytes);
    await store.writeState(name, bytes);
    pool.chunks.push({ index: k, state: name, records: null, first_height: k, last_height: k, last_block: '22'.repeat(32), start: { sequence: k * size, ...counts } });
    for (const r of chunk) { counts.notes += r.cms.length; counts.nfs += r.nfs.length; counts.seen += r.cms.length; counts.history += Number(!!r.noteRoot); counts.mode = Number(r.form !== 'W_full_no_change'); }
    pool.chunkCount++; previous = name;
  }
  pool.sealedCounts = { ...counts };
  for (const r of rows) { for (const cm of r.cms) pool.notes.append(cm); if (r.noteRoot) pool.history.append(r.noteRoot); pool.nfs += r.nfs.length; pool.seen += r.cms.length; pool.mode = Number(r.form !== 'W_full_no_change'); }
  pool.tailRows = []; pool.fresh = rows.slice(sealed * size).map((r, i) => ({ ...r, sequence: sealed * size + i + 1, height: 0, block: null, txid: null }));
  return { pool, world, store };
}

test('the world of a pool state kept by parts gives the transcripts of the world in memory', async () => {
  const { events, value } = thread(70);
  for (const size of [4, 16, 70, 100]) {
    const { pool, world, store } = await poolOf(events, size), opening = hex(world.opening());
    assert.equal(pool.sequence, events.length); assert.equal(pool.chunkCount, Math.floor(events.length / size));
    const parts = await pool.publicWorld(opening);
    assert.equal(hex(parts.opening()), opening);
    await assert.rejects(pool.publicWorld(hex(new C7PublicWorld().opening())), /state opening/);
    // Every root, newest first: the place a spend names.
    for (let i = 0; i < world.roots.length; i++) assert.equal(await parts.historyIndexOf(world.roots[i]), i);
    assert.equal(await parts.historyIndexOf(field(3n)), -1);
    // The same transitions on both, each on a layer that leaves the kept world as it was.
    const memory = world.fork(), layer = parts.fork();
    for (const next of [{ form: 'T3', cms: [value(), value(), value()], nfs: [value()], rootIndex: 5 }, { form: 'J2', cms: [value()], nfs: [value(), value()], rootIndex: world.roots.length - 1 },
      { form: 'W_full_no_change', cms: [], nfs: [value()], rootIndex: 0 }, { form: 'D0', cms: [value()], nfs: [], rootIndex: null }, { form: 'D1', cms: [value()], nfs: [], rootIndex: null },
      { form: 'T1', cms: [value()], nfs: [value()], rootIndex: world.roots.length + 1 }]) {
      assert.equal(hex(await layer.transition(step(next))), hex(memory.transition(step(next))), `${next.form} on chunks of ${size}`);
    }
    assert.equal(hex(parts.opening()), opening, 'the kept world stays at the state');
    // A value the pool has is refused on a layer.
    await assert.rejects(parts.fork().transition(step({ form: 'T1', cms: [events[3].cms[0]], nfs: [value()], rootIndex: 0 })), /indexed duplicate/);
    // Paths of notes in the note tree as it was, against the sparse tree of the same leaves.
    const cms = events.flatMap(e => e.cms.map(unhex));
    for (const [position, count] of [[0, 1], [3, 10], [cms.length - 1, cms.length], [7, cms.length]]) {
      const { path, root } = await pool.notePath(position, count), past = Sparse.of(cms.slice(0, count));
      assert.deepEqual(path.map(hex), past.path(position).map(hex)); assert.equal(hex(root), hex(past.root));
    }
    // Lookups by value, in the tail and in the parts.
    const spent = events.findIndex(e => e.nfs.length), created = events.findLastIndex(e => e.cms.length);
    assert.deepEqual(await pool.find('nfs', unhex(events[spent].nfs[0])), { sequence: spent + 1 });
    assert.deepEqual(await pool.find('notes', unhex(events[created].cms[0])), { sequence: created + 1 });
    assert.equal(await pool.find('nfs', unhex(events[spent].nfs[0]), { from: spent + 1 }), null);
    assert.equal(await pool.find('notes', field(3n)), null);
    const t = await pool.transition(spent + 1);
    assert.deepEqual([t.form, t.rootIndex, t.nfs.map(hex), t.cms.map(hex)], [events[spent].form, events[spent].rootIndex, events[spent].nfs, events[spent].cms]);
    // The parts are read from the store when they are not in memory.
    pool.parts.clear();
    assert.equal(await parts.historyIndexOf(world.roots[0]), 0);
    assert.ok(store.stats.reads >= pool.chunkCount);
  }
});
