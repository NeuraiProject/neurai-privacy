/* The C7 pool state that a wallet keeps between sessions: what it reads when it opens again, after a reorganization,
 * after a stop in the middle of a save, with two accounts on one device, in two tabs, with damaged entries and on
 * another chain. On a pool that grows on the in-memory chain, with real C7 transactions and a synthetic prover; the
 * chain does not verify scripts or proofs. Block replay and the scanner of neurai-privacy 0.4.3
 * (test/helpers/c7-reference-scan.js) say what a scan must find. */
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Worker } from 'node:worker_threads';
import * as sdk from '../src/index.js';
import { C7PoolStore } from '../src/c7-pool-store.js';
import { C7IndexedTree } from '../src/c7-pool-indexed.js';
import { c7Sha256Hex, c7FromBase64, decodeC7RecordsPart, decodeC7StatePart } from '../src/c7-pool-format.js';
import { C7Chain, fakeProver } from './helpers/c7-chain.js';
import { scanC7Pool as referenceScan } from './helpers/c7-reference-scan.js';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/c7-deployment.json', import.meta.url)));
const vectors = JSON.parse(readFileSync(new URL('./fixtures/c7-vectors.json', import.meta.url)));
const { manifest, deployment } = fixture;
const unhex = s => new Uint8Array(Buffer.from(s, 'hex'));
const hex = b => Buffer.from(b).toString('hex');
const XNA = 100000000n, fee = 10000000n;
const identity = name => {
  const a = vectors.accounts.find(x => x.name === name);
  return sdk.C7WalletIdentity.fromRoot({ root: unhex(a.R), family: a.family, account: a.account, domain: fixture.domain, assetId: fixture.assetId, network: 'testnet' });
};
const A = identity('A'), B = identity('B');
const wallet = sdk.createC7OperationWallet({ expectedGenesis: manifest.network, expectedCommitment: manifest.commitment });
const outpoint = point => { const [txid, vout] = point.split(':'); const b = new Uint8Array(36); b.set(unhex(txid).reverse()); new DataView(b.buffer).setUint32(32, Number(vout), true); return b; };
const prove = async plan => (await wallet.prove(plan, { api: fakeProver(plan) })).packet;

// All a scan says, and what the scanner of 0.4.3, which counts transitions as events, says too.
const outline = r => JSON.stringify({ opening: r.opening, statePoint: r.statePoint, tip: r.tip, root: r.root && hex(r.root), sequence: r.sequence,
  reserve: [r.reserveAtomic, r.reservePoint, r.reserveScript], balance: [r.balanceAtomic, r.spendableAtomic], status: r.status, spent: r.spent,
  notes: r.notes.map(n => [hex(n.cm), hex(n.nf), hex(n.note), n.amountAtomic, n.spendable, n.reserved, n.index, n.sequence, n.height, n.txid, n.address]) });
const shape = r => JSON.stringify({ opening: r.opening, statePoint: r.statePoint, reserve: r.reserveAtomic, sequence: r.sequence ?? r.events.length,
  notes: r.notes.map(n => [hex(n.cm), n.amountAtomic, n.spendable]) });

/** The application's store in memory, with what was read, written and removed, by key. `fail(kind, key)` makes a call
 * throw, as when the application stops there. */
function memoryStore({ remove = true } = {}) {
  const values = new Map(), store = { values, reads: [], writes: [], removed: [], fail: null };
  const stop = (kind, key) => { if (store.fail?.(kind, key)) throw new Error('the application stopped'); };
  store.read = async key => { stop('read', key); store.reads.push(key); return values.get(key) ?? null; };
  store.compareAndSwap = async (key, expected, next) => {
    stop('write', key);
    if ((values.get(key) ?? null) !== expected) return false;
    store.writes.push(key); values.set(key, next); return true;
  };
  if (remove) store.remove = async key => { stop('remove', key); store.removed.push(key); values.delete(key); };
  store.forget = () => { store.reads = []; store.writes = []; store.removed = []; };
  store.copy = () => new Map(values);
  store.restore = copy => { values.clear(); for (const [k, v] of copy) values.set(k, v); };
  return store;
}
/** Where an account keeps its pool state in `store`, and its head, opened. */
const placeOf = (store, who) => new C7PoolStore({ store, identity: who, deployment });
const headOf = (store, who) => { const cipher = store.values.get(placeOf(store, who).headKey); return cipher ? who.openCheckpoint(cipher) : null; };
/** The pages of an account in the store, and the ones its head names. */
const pagesOf = (store, who) => { const prefix = 'c7-pool-page-v1:' + placeOf(store, who).account + ':'; return [...store.values.keys()].filter(k => k.startsWith(prefix)).map(k => k.slice(prefix.length)).sort(); };
const namedBy = head => [head.index, head.caps, ...head.pieces.map(p => p.name), ...head.levels.flatMap(s => [...s.nfs, ...s.seen])].filter(Boolean).sort();
/** Every entry an account's head names is whole: its bytes have its name as hash. */
function whole(store, who) {
  const head = headOf(store, who), place = placeOf(store, who);
  for (const name of namedBy(head)) assert.equal(c7Sha256Hex(c7FromBase64(store.values.get(place.pageKey(name)))), name, 'page ' + name);
  return head;
}

/** Grows the pool by `steps` transitions, each in its own block with an empty block after it so that its notes
 * mature: deposits of 100 to 300 XNA into A and into B in turn, and every fourth transition A pays 100 XNA to B from
 * its largest note. The transactions are built on scans of A that keep the pool state in `builder`. */
async function grow(chain, steps, builder = new sdk.C7PoolState()) {
  for (let i = 0; i < steps; i++) {
    const scan = await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy: 'blocks', pool: builder });
    const n = scan.sequence, largest = scan.notes.filter(x => x.spendable && BigInt(x.amountAtomic) > 100n * XNA + fee)
      .sort((x, y) => Number(BigInt(y.amountAtomic) - BigInt(x.amountAtomic)))[0];
    let built;
    if (n % 4 === 3 && largest) {
      await scan.notePath(largest);
      const plan = A.prepareC7Transfer(wallet, { manifest, fee, consumed: largest, operation: 'T2',
        outputs: [{ recipient: B.recipient(), amountAtomic: 100n * XNA }, { isChange: true, amountAtomic: BigInt(largest.amountAtomic) - 100n * XNA - fee }] });
      built = await sdk.buildC7Transaction({ packet: await prove(plan), scan, manifest, deployment });
    } else {
      const amount = BigInt(100 * (1 + n % 3)) * XNA, coin = chain.fund(amount + fee);
      const plan = A.prepareC7Deposit(wallet, { manifest, fee, amountAtomic: amount, funding: outpoint(coin.point), fundingValue: amount + fee, ...(n % 2 ? { recipient: B.recipient() } : {}) });
      built = await sdk.buildC7Transaction({ packet: await prove(plan), scan, manifest, deployment, funding: coin });
    }
    chain.mine({ raws: [built.raw] }); chain.mine();
  }
}

/** The pool of these tests: 52 transitions. The node seals them in chunks of 4 with 3 confirmations: 12 chunks and
 * 4 transitions after them. */
let shared;
const ROWS = 4;
const pool = () => shared ??= (async () => {
  const chain = new C7Chain({ deployment, manifest });
  chain.history = 'current';
  await grow(chain, 52);
  chain.chunks = { rows: ROWS, confirmations: 3 };
  return { chain, all: chain.blocks.slice(), heights: chain.thread().map(t => t.height) };
})();
/** The chain as it was built, with the node's settings of these tests. */
function reset(chain, all) { chain.blocks = all.slice(); chain.history = 'current'; chain.chunks = { rows: ROWS, confirmations: 3 }; chain.chunkFault = null; chain.historyFault = null; }
/** A scan, with the chunk calls it made and, of each page of rows, the sequence and block it starts after. */
async function read(chain, who, options = {}) {
  chain.chunkCalls = []; chain.historyCalls = []; chain.historyPages = [];
  const scan = await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: who, strategy: 'pool-chunks', ...options });
  return { scan, chunks: chain.chunkCalls, pages: chain.historyCalls.map(p => [p[1].sequence, p[1].anchor.height]) };
}
const replay = (chain, who) => sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: who, strategy: 'blocks' });
const list = sequence => ['getprivacypoolchunks', sequence], part = (index, which = 'state') => ['getprivacypoolchunk', index, which];
const range = (from, to) => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);
const statesOf = chunks => chunks.filter(c => c[0] === 'getprivacypoolchunk' && c[2] === 'state').map(c => c[1]);
// A note that can pay a withdrawal of 100 XNA and its fee.
const payable = n => n.spendable && BigInt(n.amountAtomic) > 100n * XNA + fee;

test('C7 pool state: chunks, rows and blocks read the same pool, and so does the scanner of 0.4.3', async () => {
  const { chain, all } = await pool();
  try {
    for (const who of [A, B]) {
      const fresh = await replay(chain, who);
      const { scan, chunks } = await read(chain, who);
      assert.equal(outline(scan), outline(fresh));
      assert.deepEqual([scan.pool.chunkCount, scan.pool.tailCount], [12, 4]);
      assert.deepEqual(chunks, [list(0), ...range(0, 12).map(k => part(k)), ...range(0, 12).reverse().map(k => part(k, 'records'))]);
      assert.equal(outline((await read(chain, who, { strategy: 'pool-rows' })).scan), outline(fresh));
      assert.equal(shape(await referenceScan({ rpc: chain.rpc, deployment, identity: who, strategy: 'blocks' })), shape(fresh));
      assert.deepEqual(fresh.status, { detectedFrom: deployment.anchor.height, detectionComplete: true, spendsVerified: true, readyToPay: true });
    }
    // A transaction built on a scan of chunks is the one built on block replay, byte for byte.
    const byChunks = (await read(chain, A)).scan, byBlocks = await replay(chain, A);
    const note = byChunks.notes.find(payable), same = byBlocks.notes.find(n => hex(n.cm) === hex(note.cm));
    await byChunks.notePath(note); await byBlocks.notePath(same);
    const packet = await prove(A.prepareC7Withdrawal(wallet, { manifest, fee, consumed: note, amountAtomic: 100n * XNA, payoutScript: unhex('76a914' + '44'.repeat(20) + '88ac') }));
    assert.equal((await sdk.buildC7Transaction({ packet, scan: byChunks, manifest, deployment })).raw, (await sdk.buildC7Transaction({ packet, scan: byBlocks, manifest, deployment })).raw);
  } finally { reset(chain, all); }
});

test('C7 pool state: a wallet that opens again with nothing new reads its head and nothing else', async () => {
  const { chain, all } = await pool();
  try {
    const store = memoryStore(), fresh = await replay(chain, A), head = placeOf(store, A).headKey;
    assert.equal(outline((await read(chain, A, { checkpointStore: store })).scan), outline(fresh));
    // A new session: until the balance as read, only the head is read from the store, and only the rows after the
    // kept state from the node, none.
    store.forget();
    const session = new sdk.C7PoolState();
    let { scan, chunks, pages } = await read(chain, A, { checkpointStore: store, pool: session, until: 'provisional' });
    assert.deepEqual(store.reads, [head]); assert.deepEqual([store.writes, store.removed], [[], []]);
    assert.deepEqual(chunks, [list(48)]); assert.deepEqual(pages, [[52, chain.thread()[51].height]]);
    assert.deepEqual(chain.historyPages.map(p => p.updates.length), [0]);
    assert.equal(outline({ ...scan, status: fresh.status }), outline(fresh));
    assert.deepEqual(scan.status, { ...fresh.status, spendsVerified: false, readyToPay: false });
    // The spends verified: in this release the session reads the state parts and the tail once.
    store.forget();
    ({ scan } = await read(chain, A, { checkpointStore: store, pool: session }));
    assert.equal(outline(scan), outline(fresh));
    assert.equal(store.reads.filter(k => k.startsWith('c7-pool-state-v1:')).length, 12); assert.deepEqual(store.writes, []);
    // The same session again: the head.
    store.forget();
    assert.equal(outline((await read(chain, A, { checkpointStore: store, pool: session })).scan), outline(fresh));
    assert.deepEqual(store.reads, [head]); assert.deepEqual(store.writes, []);
    // A wallet that keeps nothing between sessions has the same pool state in memory.
    assert.equal(outline((await read(chain, A, { pool: session })).scan), outline(fresh));
  } finally { reset(chain, all); }
});

test('C7 pool state: a short reorganization drops only the rows after the last block still in the chain', async () => {
  const { chain, all, heights } = await pool();
  try {
    const store = memoryStore(), session = new sdk.C7PoolState(), full = await replay(chain, A);
    await read(chain, A, { checkpointStore: store, pool: session });
    const kept = store.copy();
    // The last transition and the block after it leave the chain; it comes back one block later.
    const raws = chain.reorg(2); chain.mine(); chain.mine({ raws }); chain.mine();
    const fresh = await replay(chain, A);
    // In the session that kept it and in a new one: the rows are read again from the 51st, the last one kept.
    for (const pool of [session, undefined]) {
      store.restore(kept);
      const { scan, chunks, pages } = await read(chain, A, { checkpointStore: store, pool });
      assert.equal(outline(scan), outline(fresh));
      assert.deepEqual(chunks, [list(48)]); assert.deepEqual(pages, [[51, heights[50]]]);
    }
    // A transition that does not come back: its notes go, and the spends it made.
    reset(chain, all); store.restore(kept);
    chain.reorg(2); chain.mine();
    const shorter = await replay(chain, A), { scan, pages } = await read(chain, A, { checkpointStore: store });
    assert.equal(scan.sequence, 51); assert.equal(outline(scan), outline(shorter)); assert.deepEqual(pages, [[51, heights[50]]]);
    // The 52nd was a payment of A: the note it spent is A's again, and its change is not.
    assert.notDeepEqual(scan.notes.map(n => hex(n.cm)), full.notes.map(n => hex(n.cm)));
    assert.deepEqual(scan.spent.map(n => n.sequence), full.spent.map(n => n.sequence).filter(s => s < 52));
  } finally { reset(chain, all); }
});

test('C7 pool state: two accounts of one device keep their notes when the application stops at any step of a save', async () => {
  const { chain, all, heights } = await pool();
  const upTo = n => all.filter(b => b.height <= heights[n - 1] + 1);
  try {
    // Both accounts keep the pool with 9 chunks sealed, in one store. Then the node seals the tenth, whose rows
    // they have, and four more transitions come.
    const store = memoryStore();
    chain.blocks = upTo(40);
    for (const who of [A, B]) assert.equal((await read(chain, who, { checkpointStore: store })).scan.pool.chunkCount, 9);
    const before = store.copy();
    chain.blocks = upTo(44);
    const fresh = { A: await replay(chain, A), B: await replay(chain, B) };
    let steps = 0;
    for (let stopAt = 1; ; stopAt++) {
      store.restore(before);
      let calls = 0;
      store.fail = kind => kind !== 'read' && ++calls === stopAt;
      try { await read(chain, A, { checkpointStore: store }); store.fail = null; break; }
      catch (e) { assert.match(e.message, /the application stopped/); }
      store.fail = null; steps++;
      // Each account opens again: it finds what block replay finds, and A does not read again the chunks it had.
      assert.equal(outline((await read(chain, B, { checkpointStore: store })).scan), outline(fresh.B));
      const { scan, chunks } = await read(chain, A, { checkpointStore: store });
      assert.equal(outline(scan), outline(fresh.A), 'stopped at step ' + stopAt);
      assert.ok(statesOf(chunks).every(k => k >= 9), 'stopped at step ' + stopAt + ': ' + JSON.stringify(chunks));
      // What the stopped save wrote is what the next one writes: no page is left that a head does not name.
      for (const who of [A, B]) assert.deepEqual(pagesOf(store, who), namedBy(whole(store, who)));
    }
    assert.ok(steps >= 4, 'a save of a chunk is several steps: ' + steps);
  } finally { reset(chain, all); }
});

test('C7 pool state: a first reading stopped in the middle goes on from the last chunk it saved', async () => {
  const { chain, all } = await pool();
  mock.timers.enable({ apis: ['Date'], now: 1e12 });
  try {
    const store = memoryStore(), fresh = await replay(chain, A), stop = new AbortController();
    // Each state part takes six seconds to come; the application stops while the seventh comes.
    const slow = async (method, params) => {
      if (method === 'getprivacypoolchunk' && params[2] === 'state') { mock.timers.tick(6000); if (params[1] === 6) stop.abort(); }
      return chain.rpc(method, params);
    };
    await assert.rejects(read(chain, A, { rpc: slow, checkpointStore: store, signal: stop.signal }), /cancelled/);
    assert.equal(headOf(store, A).sealed.chunks, 6);
    const { scan, chunks, pages } = await read(chain, A, { checkpointStore: store });
    assert.equal(outline(scan), outline(fresh));
    assert.deepEqual(chunks, [list(24), ...range(6, 12).map(k => part(k)), ...range(0, 12).reverse().map(k => part(k, 'records'))]);
    assert.deepEqual(pages, [[48, chain.thread()[47].height]]);
  } finally { mock.timers.reset(); reset(chain, all); }
});

test('C7 pool state: a damaged entry is read again, and a damaged head is a wallet without pool state', async () => {
  const { chain, all } = await pool();
  try {
    const fresh = await replay(chain, A);
    for (const target of ['state', 'index', 'tail', 'head']) {
      const store = memoryStore();
      await read(chain, A, { checkpointStore: store });
      const head = headOf(store, A), place = placeOf(store, A);
      const key = { head: place.headKey, index: place.pageKey(head.index), tail: place.pageKey(head.pieces[0].name), state: place.stateKey(chain.sealed().found[3].stateHash) }[target];
      const text = store.values.get(key), at = text.length >> 1;
      store.values.set(key, text.slice(0, at) + (text[at] === 'A' ? 'B' : 'A') + text.slice(at + 1));
      const { scan } = await read(chain, A, { checkpointStore: store });
      assert.equal(outline(scan), outline(fresh), target);
      // Repaired: the entry has its bytes again, or a new head names others.
      whole(store, A);
      if (target === 'state') assert.equal(c7Sha256Hex(c7FromBase64(store.values.get(key))), chain.sealed().found[3].stateHash);
      if (target !== 'head') assert.deepEqual(pagesOf(store, A), namedBy(headOf(store, A)), target);
      // And the next opening reads only the head.
      store.forget();
      assert.equal(outline((await read(chain, A, { checkpointStore: store, until: 'provisional' })).scan), outline({ ...fresh, status: { ...fresh.status, spendsVerified: false, readyToPay: false } }));
      assert.deepEqual(store.reads, [place.headKey], target);
    }
  } finally { reset(chain, all); }
});

test('C7 pool state: two tabs scan at once, one publishes and the other reads again', async () => {
  const { chain, all, heights } = await pool();
  try {
    const store = memoryStore(), head = placeOf(store, A).headKey;
    chain.blocks = all.filter(b => b.height <= heights[39] + 1);
    await read(chain, A, { checkpointStore: store });
    reset(chain, all);
    const fresh = await replay(chain, A);
    let lost = 0;
    const swap = store.compareAndSwap;
    store.compareAndSwap = async (key, expected, next) => { const done = await swap(key, expected, next); if (key === head && !done) lost++; return done; };
    const tabs = await Promise.all([0, 1].map(() => sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, checkpointStore: store })));
    for (const scan of tabs) assert.equal(outline(scan), outline(fresh));
    assert.ok(lost >= 1, 'one tab lost the swap of the head');
    whole(store, A); assert.deepEqual(pagesOf(store, A), namedBy(headOf(store, A)));
  } finally { reset(chain, all); }
});

test('C7 pool state: another chain is read again from the first chunk that is not in it', async () => {
  const { chain, all, heights } = await pool();
  try {
    const store = memoryStore();
    await read(chain, A, { checkpointStore: store });
    const kept = store.copy();
    // The transitions after the 20th leave the chain and come back one block later: the chunks after the fifth have
    // their state parts and other records parts.
    const raws = chain.reorg(chain.blocks.length - chain.blocks.findIndex(b => b.height === heights[19] + 2));
    chain.mine();
    for (const raw of raws) { chain.mine({ raws: [raw] }); chain.mine(); }
    let fresh = await replay(chain, A), { scan, chunks } = await read(chain, A, { checkpointStore: store });
    assert.equal(outline(scan), outline(fresh));
    assert.deepEqual(chunks, [list(20), ...range(5, 12).reverse().map(k => part(k, 'records'))], 'the state parts are kept');
    // The transitions after the 20th are others: their chunks are new.
    reset(chain, all); store.restore(kept);
    chain.reorg(chain.blocks.length - chain.blocks.findIndex(b => b.height === heights[19] + 2));
    chain.mine(); await grow(chain, 10);
    fresh = await replay(chain, A);
    ({ scan, chunks } = await read(chain, A, { checkpointStore: store }));
    assert.equal(outline(scan), outline(fresh));
    assert.deepEqual(chunks, [list(20), part(5), part(6), part(6, 'records'), part(5, 'records')]);
    whole(store, A); assert.deepEqual(pagesOf(store, A), namedBy(headOf(store, A)));
  } finally { reset(chain, all); }
});

test('C7 pool state: after a hundred chunks taken the store keeps no page that the head does not name', async () => {
  const { chain, all, heights } = await pool();
  try {
    // Chunks of one transition, sealed with two confirmations: the wallet takes one each time a block comes.
    chain.chunks = { rows: 1, confirmations: 2 };
    for (const store of [memoryStore(), memoryStore({ remove: false })]) {
      const session = new sdk.C7PoolState();
      let taken = 0;
      for (let n = 1; n <= 52; n++) {
        chain.blocks = all.filter(b => b.height <= heights[n - 1] + 1);
        const { scan, chunks } = await read(chain, A, { checkpointStore: store, pool: session });
        assert.equal(scan.pool.chunkCount, n); assert.deepEqual(statesOf(chunks), [n - 1]);
        taken++;
      }
      // Then all of them again, after a reorganization that moves every transition one block later: the chunks are
      // taken again from the first, with the state parts kept.
      const raws = chain.reorg(chain.blocks.length - 1);
      chain.mine();
      for (const raw of raws) { chain.mine({ raws: [raw] }); chain.mine(); }
      const { scan, chunks } = await read(chain, A, { checkpointStore: store, pool: session });
      assert.equal(outline(scan), outline(await replay(chain, A)));
      assert.deepEqual(chunks, [list(0), ...range(0, 52).reverse().map(k => part(k, 'records'))]);
      taken += scan.pool.chunkCount;
      assert.ok(taken >= 100, 'chunks taken: ' + taken);
      const head = whole(store, A);
      if (store.remove) assert.deepEqual(pagesOf(store, A), namedBy(head));
      // A store that keeps its entries leaves the pages there, and its head does not list them.
      else assert.ok(pagesOf(store, A).length > namedBy(head).length);
      assert.deepEqual(head.garbage, []);
      reset(chain, all); chain.chunks = { rows: 1, confirmations: 2 };
    }
  } finally { reset(chain, all); }
});

test('C7 pool state: a wallet whose node seals no chunks seals the same ones itself', async () => {
  const { chain, all } = await pool();
  try {
    const store = memoryStore(), fresh = await replay(chain, A), node = chain.sealed().found;
    chain.chunks = null;
    const { scan } = await read(chain, A, { strategy: 'pool-rows', checkpointStore: store, sealRows: ROWS, sealConfirmations: 3 });
    assert.equal(outline(scan), outline(fresh)); assert.deepEqual([scan.pool.chunkCount, scan.pool.tailCount], [12, 4]);
    // The parts it made are the node's, byte for byte.
    assert.deepEqual([...store.values.keys()].filter(k => k.startsWith('c7-pool-state-v1:')).sort(), node.map(c => 'c7-pool-state-v1:' + c.stateHash).sort());
    // Opening again with nothing new does not read the tail to see whether it can seal.
    store.forget();
    assert.equal(outline((await read(chain, A, { strategy: 'pool-rows', checkpointStore: store, sealRows: ROWS, sealConfirmations: 3, until: 'provisional' })).scan),
      outline({ ...fresh, status: { ...fresh.status, spendsVerified: false, readyToPay: false } }));
    assert.deepEqual(store.reads, [placeOf(store, A).headKey]);
    // A node that seals them later: the wallet lists them and takes none.
    chain.chunks = { rows: ROWS, confirmations: 3 };
    const listed = await read(chain, A, { checkpointStore: store });
    assert.equal(outline(listed.scan), outline(fresh)); assert.deepEqual(listed.chunks, [list(48)]);
  } finally { reset(chain, all); }
});

test('C7 pool state: a wallet born after the first chunks does not read their records, and one in a hurry reads them later', async () => {
  const { chain, all, heights } = await pool();
  mock.timers.enable({ apis: ['Date'], now: 1e12 });
  try {
    const fresh = await replay(chain, A);
    // Born in the sixth chunk: it is read whole, and the ones before it are not read for notes.
    const born = heights[21];
    let { scan, chunks } = await read(chain, A, { birthHeight: born });
    assert.deepEqual(chunks, [list(0), ...range(0, 12).map(k => part(k)), ...range(5, 12).reverse().map(k => part(k, 'records'))]);
    assert.deepEqual(scan.status, { detectedFrom: born, detectionComplete: true, spendsVerified: true, readyToPay: true });
    assert.deepEqual(scan.notes.map(n => hex(n.cm)), fresh.notes.filter(n => n.sequence > 20).map(n => hex(n.cm)));

    // No time for older notes: the newest are found and can be paid, and later scans find the others, three chunks
    // at a time when each takes six seconds.
    const store = memoryStore(), slow = async (method, params) => { if (method === 'getprivacypoolchunk' && params[2] === 'records') mock.timers.tick(6000); return chain.rpc(method, params); };
    ({ scan, chunks } = await read(chain, A, { checkpointStore: store, detectionBudgetMs: 0 }));
    assert.deepEqual(chunks, [list(0), ...range(0, 12).map(k => part(k))]);
    assert.deepEqual(scan.status, { detectedFrom: heights[47], detectionComplete: false, spendsVerified: true, readyToPay: true });
    assert.deepEqual(scan.notes.map(n => hex(n.cm)), fresh.notes.filter(n => n.sequence > 48).map(n => hex(n.cm)));
    const note = scan.notes.find(payable), same = fresh.notes.find(n => hex(n.cm) === hex(note.cm));
    await scan.notePath(note); await fresh.notePath(same);
    const packet = await prove(A.prepareC7Withdrawal(wallet, { manifest, fee, consumed: note, amountAtomic: 100n * XNA, payoutScript: unhex('76a914' + '44'.repeat(20) + '88ac') }));
    assert.equal((await sdk.buildC7Transaction({ packet, scan, manifest, deployment })).raw, (await sdk.buildC7Transaction({ packet, scan: fresh, manifest, deployment })).raw);
    for (const read3 of [[11, 10, 9], [8, 7, 6], [5, 4, 3], [2, 1, 0]]) {
      ({ scan, chunks } = await read(chain, A, { rpc: slow, checkpointStore: store, detectionBudgetMs: 15000 }));
      assert.deepEqual(chunks, [list(48), ...read3.map(k => part(k, 'records'))]);
      assert.equal(scan.status.detectionComplete, read3.at(-1) === 0);
    }
    assert.equal(outline(scan), outline(fresh));

    // The scan caches of 0.4.x go once the pool state is kept.
    const old = memoryStore(), legacy = placeOf(old, A).legacyKeys;
    for (const key of legacy) old.values.set(key, 'cached');
    await read(chain, A, { checkpointStore: old, until: 'provisional' });
    assert.deepEqual(legacy.filter(key => old.values.has(key)), []);
  } finally { mock.timers.reset(); reset(chain, all); }
});

/** Counts the indexed trees built in `run`: 'values' when hashed from the values, 'pages' when read from levels. */
async function counting(run) {
  const builds = [], of = C7IndexedTree.fromValues;
  C7IndexedTree.fromValues = function (kind, bytes, count, options) { builds.push(options?.pages ? 'pages' : 'values'); return of.apply(this, arguments); };
  try { return await run(builds); } finally { C7IndexedTree.fromValues = of; }
}
/** A withdrawal of 100 XNA built on `scan` and on block replay: the same transaction, byte for byte. */
async function sameWithdrawal(chain, scan) {
  const byBlocks = await replay(chain, A), note = scan.notes.find(payable), same = byBlocks.notes.find(n => hex(n.cm) === hex(note.cm));
  await scan.notePath(note); await byBlocks.notePath(same);
  const packet = await prove(A.prepareC7Withdrawal(wallet, { manifest, fee, consumed: note, amountAtomic: 100n * XNA, payoutScript: unhex('76a914' + '55'.repeat(20) + '88ac') }));
  assert.equal((await sdk.buildC7Transaction({ packet, scan, manifest, deployment })).raw, (await sdk.buildC7Transaction({ packet, scan: byBlocks, manifest, deployment })).raw);
}
const sequences = head => head.levels.map(s => s.sequence);
/** The last transition with ten confirmations at the tip, or the sealed point when it is later: where the base of the
 * indexed trees goes. */
async function settledOf(chain, sealed) {
  const tip = await chain.rpc('getblockcount');
  return chain.thread().reduce((at, t, i) => tip - t.height + 1 >= 10 ? Math.max(at, i + 1) : at, sealed);
}

test('C7 pool state: the indexed trees are kept by levels, read by a new session, and moved on every so many transitions', async () => {
  const { chain, all } = await pool();
  try {
    await counting(async builds => {
      const store = memoryStore(), every = { levelsEvery: 8 }, place = placeOf(store, A);
      // The first reading hashes the trees from the values up to the last settled transition, the last one with ten
      // confirmations, and keeps their levels.
      let fresh = await replay(chain, A);
      const first = await settledOf(chain, 48);
      builds.splice(0);
      let { scan } = await read(chain, A, { checkpointStore: store, ...every });
      assert.equal(outline(scan), outline(fresh));
      assert.deepEqual(builds.splice(0), ['values', 'values']);
      let head = whole(store, A);
      assert.deepEqual(sequences(head), [first]); assert.deepEqual(pagesOf(store, A), namedBy(head));
      // A new session reads the levels, with the values from the state parts, and hashes only the transitions after.
      store.forget();
      ({ scan } = await read(chain, A, { checkpointStore: store, pool: new sdk.C7PoolState(), ...every }));
      assert.deepEqual(builds.splice(0), ['pages', 'pages']);
      assert.ok(namedBy({ ...head, index: null, caps: null, pieces: [] }).every(name => store.reads.includes(place.pageKey(name))));
      assert.deepEqual(store.writes, []);
      await sameWithdrawal(chain, scan);
      // Ten transitions later the base moves to the new settled transition, and the set before it stays: it is at
      // or below the sealed point.
      const session = new sdk.C7PoolState();
      await read(chain, A, { checkpointStore: store, pool: session, ...every });
      await grow(chain, 10);
      fresh = await replay(chain, A);
      const second = await settledOf(chain, 60);
      assert.ok(second - first >= 8);
      builds.splice(0);
      ({ scan } = await read(chain, A, { checkpointStore: store, pool: session, ...every }));
      assert.equal(outline(scan), outline(fresh));
      assert.deepEqual(builds.splice(0), []);
      head = whole(store, A);
      assert.deepEqual(sequences(head), [second, first]); assert.deepEqual(pagesOf(store, A), namedBy(head));
      await sameWithdrawal(chain, scan);
      // A set with a page missing is not used: the older one is, and the base moves on from it again.
      store.values.delete(place.pageKey(head.levels[0].nfs[0]));
      builds.splice(0);
      ({ scan } = await read(chain, A, { checkpointStore: store, pool: new sdk.C7PoolState(), ...every }));
      assert.equal(outline(scan), outline(fresh));
      assert.deepEqual(builds.splice(0), ['pages', 'pages']);
      head = whole(store, A);
      assert.deepEqual(sequences(head), [second, first]); assert.deepEqual(pagesOf(store, A), namedBy(head));
      // With the default, a set every 1,024 transitions, the trees of this pool have one set: where they were built.
      const other = memoryStore();
      await read(chain, A, { checkpointStore: other });
      assert.deepEqual(sequences(headOf(other, A)), [second]);
    });
  } finally { reset(chain, all); }
});

test('C7 pool state: a reorganization that reaches the recent level set starts from the older one and builds the same transactions', async () => {
  const { chain, all } = await pool();
  try {
    await counting(async builds => {
      const store = memoryStore(), every = { levelsEvery: 8 }, session = new sdk.C7PoolState();
      const first = await settledOf(chain, 48);
      await read(chain, A, { checkpointStore: store, pool: session, ...every });
      await grow(chain, 10);
      const second = await settledOf(chain, 60);
      await read(chain, A, { checkpointStore: store, pool: session, ...every });
      assert.deepEqual(sequences(headOf(store, A)), [second, first]);
      const kept = store.copy();
      // Transitions 57 to 62 leave the chain and six others take their place: chunk 14 (transitions 57 to 60) is
      // another one. The set at transition 60 is tried, does not give the opening of the state and goes; the older one
      // is used.
      chain.reorg(await chain.rpc('getblockcount') - chain.thread()[56].height + 1);
      assert.equal(chain.thread().length, 56);
      await grow(chain, 6);
      const fresh = await replay(chain, A), third = await settledOf(chain, 60);
      for (const pool of [session, new sdk.C7PoolState()]) {
        store.restore(kept); builds.splice(0);
        const { scan, chunks } = await read(chain, A, { checkpointStore: store, pool, ...every });
        assert.equal(outline(scan), outline(fresh));
        assert.ok(statesOf(chunks).includes(14) && !statesOf(chunks).includes(11), JSON.stringify(chunks));
        assert.deepEqual(builds, ['pages', 'pages', 'pages', 'pages']);
        const head = whole(store, A);
        assert.deepEqual(sequences(head), [third, first]); assert.deepEqual(pagesOf(store, A), namedBy(head));
        await sameWithdrawal(chain, scan);
      }
      // A short reorganization, of fewer than ten blocks, keeps the base in memory: no tree is built again.
      const before = store.copy();
      const raws = chain.reorg(2); chain.mine(); chain.mine({ raws }); chain.mine();
      const after = await replay(chain, A);
      builds.splice(0); store.restore(before);
      const { scan } = await read(chain, A, { checkpointStore: store, pool: session, ...every });
      assert.equal(outline(scan), outline(after));
      assert.deepEqual(builds, []);
      await sameWithdrawal(chain, scan);
    });
  } finally { reset(chain, all); }
});

test('C7 pool state: a short reorganization that cuts the tail below the recent level set keeps that set', async () => {
  const { chain, all } = await pool();
  try {
    await counting(async builds => {
      // Chunks sealed at 30 confirmations: a tail of about fifteen transitions, and the recent level set inside it. The
      // node does not say the block of each row, as one of the format c7-compact-v1 did not.
      chain.chunks = { rows: ROWS, confirmations: 30 }; chain.rowsBlockhash = false;
      const store = memoryStore(), session = new sdk.C7PoolState();
      await read(chain, A, { checkpointStore: store, pool: session });
      const head = headOf(store, A), sealed = head.sealed.chunks * ROWS;
      assert.ok(sequences(head).length === 1 && sequences(head)[0] > sealed, JSON.stringify({ levels: sequences(head), sealed }));
      // The last two blocks mined again with the same transitions. The tail knows the block of the last row of each
      // page only, so the scan reads it again from the sealed point, below the level set. That set holds values, not
      // blocks: it still gives the opening of the state, and no tree is hashed from the values.
      const raws = chain.reorg(2); chain.mine(); chain.mine({ raws }); chain.mine();
      const fresh = await replay(chain, A), kept = store.copy();
      for (const pool of [session, new sdk.C7PoolState()]) {
        store.restore(kept); builds.splice(0);
        const { scan, pages } = await read(chain, A, { checkpointStore: store, pool });
        assert.equal(outline(scan), outline(fresh));
        assert.equal(pages[0][0], sealed);
        assert.deepEqual(builds, pool === session ? [] : ['pages', 'pages']);
        assert.deepEqual(sequences(whole(store, A)), sequences(head));
        await sameWithdrawal(chain, scan);
      }
    });
  } finally { chain.rowsBlockhash = true; reset(chain, all); }
});

test('C7 pool state: view tags matched in four threads find the notes that one thread finds', async () => {
  const { chain, all } = await pool();
  try {
    for (const who of [A, B]) {
      const workers = Array.from({ length: 4 }, () => new Worker(new URL('./helpers/c7-view-tag-node.js', import.meta.url)));
      const viewTags = sdk.createC7ViewTagPool({ viewKey: who.incomingViewKey(), workers });
      try {
        const one = await read(chain, who), four = await read(chain, who, { viewTags });
        assert.equal(outline(four.scan), outline(one.scan));
        assert.ok(one.scan.notes.length > 0);
        // Threads that fail leave the scan to test every record itself.
        const broken = await read(chain, who, { viewTags: { matches: async () => { throw Error('no thread'); } } });
        assert.equal(outline(broken.scan), outline(one.scan));
        // The matches of a chunk hold every record of it that is this wallet's, and a few others with the same tag.
        let owned = 0, matched = 0, total = 0;
        for (const c of chain.sealed().found) {
          const rp = decodeC7RecordsPart(c.records), cms = decodeC7StatePart(c.state).columns.cms, count = rp.count ? rp.recordEnd[rp.count - 1] : 0;
          const matches = new Set(sdk.c7ViewTagMatches(who.incomingViewKey(), rp.records, count));
          for (let i = 0; i < count; i++) if (who.openRecord(rp.records.subarray(148 * i, 148 * i + 148), cms.subarray(32 * i, 32 * i + 32))) { owned++; assert.ok(matches.has(i), 'record ' + i); }
          matched += matches.size; total += count;
        }
        assert.ok(owned > 0 && matched >= owned && matched < total, JSON.stringify({ owned, matched, total }));
      } finally { viewTags.close(); }
      await assert.rejects(viewTags.matches(new Uint8Array(148), 1), /closed/);
    }
    assert.throws(() => sdk.createC7ViewTagPool({ viewKey: new Uint8Array(31), workers: [] }), /options/);
    assert.throws(() => sdk.c7ViewTagMatches(new Uint8Array(32), new Uint8Array(148), 1), /incoming view key/);
    // A thread that cannot start fails the request it was given, and every later one at once: none waits forever.
    const lame = sdk.createC7ViewTagPool({ viewKey: A.incomingViewKey(), workers: [new Worker('throw new Error("no view tags here")', { eval: true })] });
    await assert.rejects(lame.matches(new Uint8Array(148), 1), /a thread failed: no view tags here/);
    await assert.rejects(lame.matches(new Uint8Array(148), 1), /a thread failed/);
    lame.close();
  } finally { reset(chain, all); }
});
