/* C7 runtime end to end on an in-memory chain: the real C7 deployment of the
 * testnet of 2026-09-26 (test/fixtures/c7-deployment.json), real C7 notes,
 * publications, public trees, MAST paths and transactions, and a synthetic
 * prover. The chain does not verify scripts or proofs; the node does that.
 * The scanner of neurai-privacy 0.4.3 (test/helpers/c7-reference-scan.js) says
 * what a scan must find. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as sdk from '../src/index.js';
import { C7PrivateJournal } from '../src/c7-private-journal.js';
import { C7IndexedTree } from '../src/c7-pool-indexed.js';
import { poolTreeNode } from '../src/pool-state.js';
import { C7Chain, P2PKH, fakeProof, fakeProver, poolChunkParts } from './helpers/c7-chain.js';
import { scanC7Pool as referenceScan } from './helpers/c7-reference-scan.js';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/c7-deployment.json', import.meta.url)));
const vectors = JSON.parse(readFileSync(new URL('./fixtures/c7-vectors.json', import.meta.url)));
const { manifest, deployment } = fixture;
const unhex = s => new Uint8Array(Buffer.from(s, 'hex'));
const XNA = 100000000n, fee = 10000000n;
const identity = name => {
  const a = vectors.accounts.find(x => x.name === name);
  return sdk.C7WalletIdentity.fromRoot({ root: unhex(a.R), family: a.family, account: a.account,
    domain: fixture.domain, assetId: fixture.assetId, network: 'testnet' });
};
const wallet = sdk.createC7OperationWallet({ expectedGenesis: manifest.network, expectedCommitment: manifest.commitment });
const joiner = sdk.createC7JoinWallet({ expectedGenesis: manifest.network, expectedCommitment: manifest.commitment });
const outpoint = point => { const [txid, vout] = point.split(':'); const b = new Uint8Array(36); b.set(unhex(txid).reverse()); new DataView(b.buffer).setUint32(32, Number(vout), true); return b; };
const prove = async (w, plan) => (await w.prove(plan, { api: fakeProver(plan) })).packet;
const sum = notes => notes.reduce((n, row) => n + BigInt(row.amountAtomic), 0n);

const hex = b => Buffer.from(b).toString('hex');
// What every scan of one chain finds, whatever it read; the scanner of 0.4.3 counts transitions as events.
const shape = r => JSON.stringify({ opening: r.opening, statePoint: r.statePoint, reserve: r.reserveAtomic, sequence: r.sequence ?? r.events.length,
  notes: r.notes.map(n => [hex(n.cm), n.amountAtomic, n.spendable]) });
// All a scan says.
const outline = r => JSON.stringify({ opening: r.opening, statePoint: r.statePoint, tip: r.tip, root: r.root && hex(r.root), sequence: r.sequence,
  reserve: [r.reserveAtomic, r.reservePoint, r.reserveScript], balance: [r.balanceAtomic, r.spendableAtomic], status: r.status, spent: r.spent,
  notes: r.notes.map(n => [hex(n.cm), hex(n.nf), hex(n.note), n.amountAtomic, n.spendable, n.reserved, n.index, n.sequence, n.height, n.txid, n.address]) });
const memoryStore = () => { const values = new Map(); return { values, read: async key => values.get(key) ?? null,
  compareAndSwap: async (key, expected, next) => { if ((values.get(key) ?? null) !== expected) return false; values.set(key, next); return true; },
  remove: async key => { values.delete(key); } }; };
/** The notes, with their paths under the root they are spendable under. */
const withPaths = async (scan, ...notes) => { for (const n of notes) await scan.notePath(n); return notes; };
/** The transitions a scan keeps in its pool state. */
const eventsOf = async scan => { const out = []; for (let s = 1; s <= scan.sequence; s++) { const t = await scan.pool.transition(s); out.push({ form: t.form, cms: t.cms.map(hex), nfs: t.nfs.map(hex), rootIndex: t.rootIndex, txid: t.txid ?? null }); } return out; };
/** The RPC of `chain`, counting calls by method. */
const counted = chain => { const calls = []; return { calls, count: m => calls.filter(c => c === m).length, rpc: async (m, p) => { calls.push(m); return chain.rpc(m, p); } }; };

async function scanAll(chain, who) {
  const results = [];
  for (const strategy of ['blocks', 'spent-index', 'auto']) {
    results.push(await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: who, strategy }));
  }
  assert.equal(shape(results[1]), shape(results[0]), 'spent-index scan equals block replay');
  assert.equal(shape(results[2]), shape(results[0]), 'auto scan equals block replay');
  assert.equal(shape(await referenceScan({ rpc: chain.rpc, deployment, identity: who, strategy: 'blocks' })), shape(results[0]), 'the scanner of 0.4.3 finds the same');
  assert.deepEqual(results[0].status, { detectedFrom: deployment.anchor.height, detectionComplete: true, spendsVerified: true, readyToPay: true });
  return results[0];
}

test('C7 deployment pins derive from its birth', () => {
  assert.equal(Buffer.from(sdk.c7PoolDomain({ genesis: deployment.genesis, emission: deployment.emission, identity: manifest.identity })).toString('hex'), fixture.domain);
  assert.equal(Buffer.from(sdk.c7XnaAssetId()).toString('hex'), fixture.assetId);
  assert.equal(Buffer.from(sdk.c7Context(unhex(fixture.domain), unhex(fixture.assetId))).toString('hex'), manifest.context);
  assert.equal(sdk.validateC7Deployment(deployment), deployment);
  assert.throws(() => sdk.validateC7Deployment({ ...deployment, emission: undefined }), /Pinned C7 deployment/);
  assert.throws(() => sdk.validateC7Deployment({ ...deployment, kind: 'asset' }), /Pinned C7 deployment/);
});

/** The chain of the scenario below: D0, T2, D1, J2 and W_partial_change, each with a second confirmation. Returns
 * the chain, both identities with their scans and what the wallet of A kept of its operations. */
async function build() {
  const chain = new C7Chain({ deployment, manifest });
  const A = identity('A'), B = identity('B'), operations = [];

  // D0: 500 XNA into A's own address.
  const coin = chain.fund(500n * XNA + fee);
  const deposit = A.prepareC7Deposit(wallet, { manifest, fee, amountAtomic: 500n * XNA, funding: outpoint(coin.point), fundingValue: 500n * XNA + fee });
  const birth = { opening: deployment.anchor.opening, statePoint: deployment.anchor.outpoint, reserveAtomic: '0', reservePoint: null, reserveScript: null };
  const depositPacket = await prove(wallet, deposit);
  const d0 = await sdk.buildC7Transaction({ packet: depositPacket, scan: birth, manifest, deployment, funding: coin });
  assert.equal(d0.form, 'D0'); assert.equal(d0.reserveAtomic, String(500n * XNA)); assert.equal(d0.funding.index, 1); assert.equal(d0.poolSequence, null);
  assert.deepEqual(d0.intent, sdk.c7Intent(d0.raw, deployment));
  await assert.rejects(sdk.buildC7Transaction({ packet: depositPacket, scan: birth, manifest, deployment, funding: { ...coin, valueAtomic: String(500n * XNA) } }), /funding binding/);
  chain.mine({ raws: [d0.raw] });
  let scanA = await scanAll(chain, A);
  assert.equal(scanA.sequence, 1); assert.equal((await scanA.pool.transition(1)).txid, d0.txid);
  assert.equal(scanA.notes.length, 1); assert.equal(scanA.notes[0].spendable, false, 'one confirmation is not mature');
  await assert.rejects(scanA.notePath(scanA.notes[0]), /note is not mature/);
  chain.mine();
  scanA = await scanAll(chain, A);
  assert.equal(scanA.balanceAtomic, String(500n * XNA)); assert.equal(scanA.spendableAtomic, String(500n * XNA));
  assert.equal(scanA.reserveAtomic, String(500n * XNA)); assert.equal(scanA.profile, sdk.C7_PROFILE);
  const early = scanA;
  operations.push({ action: 'deposit', packet: depositPacket, transaction: d0, resources: [], funding: coin.point });

  // T2: 200 XNA to B, change back to the spent note's address.
  await withPaths(scanA, scanA.notes[0]);
  const transfer = A.prepareC7Transfer(wallet, { manifest, fee, consumed: scanA.notes[0], operation: 'T2',
    outputs: [{ recipient: B.recipient(), amountAtomic: 200n * XNA }, { isChange: true, amountAtomic: 300n * XNA - fee }] });
  const transferPacket = await prove(wallet, transfer);
  const t2 = await sdk.buildC7Transaction({ packet: transferPacket, scan: scanA, manifest, deployment });
  assert.equal(t2.form, 'T2'); assert.equal(t2.reserveAtomic, String(500n * XNA - fee)); assert.equal(t2.poolSequence, 1);
  operations.push({ action: 'transfer', packet: transferPacket, transaction: t2, resources: [{ cm: hex(scanA.notes[0].cm), nf: hex(scanA.notes[0].nf) }] });
  chain.mine({ raws: [t2.raw] }); chain.mine();
  scanA = await scanAll(chain, A);
  let scanB = await scanAll(chain, B);
  assert.equal(scanA.balanceAtomic, String(300n * XNA - fee)); assert.equal(scanB.balanceAtomic, String(200n * XNA));
  assert.equal((await scanA.pool.transition(2)).txid, t2.txid);
  assert.deepEqual(scanA.spent, [{ cm: operations[1].resources[0].cm, nf: operations[1].resources[0].nf, amountAtomic: String(500n * XNA), sequence: 2 }]);

  // D1: 100 XNA more for A, so that A holds two notes under one root.
  const coin2 = chain.fund(100n * XNA + fee);
  const deposit2 = A.prepareC7Deposit(wallet, { manifest, fee, amountAtomic: 100n * XNA, funding: outpoint(coin2.point), fundingValue: 100n * XNA + fee });
  const d1 = await sdk.buildC7Transaction({ packet: await prove(wallet, deposit2), scan: scanA, manifest, deployment, funding: coin2 });
  assert.equal(d1.form, 'D1'); assert.equal(d1.funding.index, 2, 'state, reserve, funding');
  chain.mine({ raws: [d1.raw] }); chain.mine();
  scanA = await scanAll(chain, A);
  assert.equal(scanA.notes.length, 2); assert.ok(scanA.notes.every(n => n.spendable));

  // J2: join both notes; the result goes to the address of note 0.
  await withPaths(scanA, ...scanA.notes);
  const join = A.prepareC7Join(joiner, { manifest, fee, consumed: scanA.notes });
  const j2 = await sdk.buildC7Transaction({ packet: (await joiner.prove(join, { api: fakeProver(join) })).packet, scan: scanA, manifest, deployment });
  assert.equal(j2.form, 'J2');
  chain.mine({ raws: [j2.raw] }); chain.mine();
  scanA = await scanAll(chain, A);
  assert.equal(scanA.notes.length, 1); assert.equal(scanA.balanceAtomic, String(400n * XNA - 2n * fee), 'deposit fees are paid by the funding coin');
  assert.deepEqual(scanA.notes[0].address, { chain: 1, index: 0 });

  // W_partial_change: 100 XNA out to a Legacy address.
  await withPaths(scanA, scanA.notes[0]);
  const withdrawal = A.prepareC7Withdrawal(wallet, { manifest, fee, consumed: scanA.notes[0], amountAtomic: 100n * XNA, payoutScript: unhex(P2PKH) });
  const w = await sdk.buildC7Transaction({ packet: await prove(wallet, withdrawal), scan: scanA, manifest, deployment });
  assert.equal(w.form, 'W_partial_change');
  assert.equal(sdk.c7Intent(w.raw, deployment).nullifiers.length, 1);
  chain.mine({ raws: [w.raw] }); chain.mine();
  scanA = await scanAll(chain, A); scanB = await scanAll(chain, B);
  assert.equal(scanA.balanceAtomic, String(300n * XNA - 3n * fee));
  // Every fee leaves the reserve together with the notes that paid it.
  assert.equal(BigInt(scanA.reserveAtomic), sum(scanA.notes) + sum(scanB.notes));
  assert.deepEqual((await eventsOf(scanA)).map(e => e.form), ['D0', 'T2', 'D1', 'J2', 'W_partial_change']);

  return { chain, A, B, scanA, scanB, early, operations };
}
let scenario;
const world = () => scenario ??= build();

test('C7 deposit, transfer, join and withdrawal relocate, scan and conserve the reserve', async () => {
  const { A, scanA } = await world();
  // A relocation built against an old scan no longer matches the state.
  await withPaths(scanA, scanA.notes[0]);
  const stale = A.prepareC7Withdrawal(wallet, { manifest, fee, consumed: scanA.notes[0], amountAtomic: 100n * XNA, payoutScript: unhex(P2PKH) });
  const old = { ...scanA, opening: deployment.anchor.opening }, stalePacket = await prove(wallet, stale);
  await assert.rejects(sdk.buildC7Transaction({ packet: stalePacket, scan: old, manifest, deployment }), /state opening/);
  await assert.rejects(sdk.buildC7Transaction({ packet: stalePacket, scan: scanA, manifest: { ...manifest, profile: 'C6-XNA-TEST-J2-v2' }, deployment }), /C7 manifest required/);
  // A scan without a pool state gives no trees; one at the birth is the empty world.
  await assert.rejects(sdk.buildC7Transaction({ packet: stalePacket, scan: { opening: scanA.opening }, manifest, deployment }), /state opening/);
});

test('C7 scanner refuses other identities, other chains and a wrong birth', async () => {
  const chain = new C7Chain({ deployment, manifest });
  await assert.rejects(sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: { generation: 'c6', recipient() {} }, strategy: 'blocks' }), /C7 wallet identity/);
  const other = async (method, params) => method === 'getblockhash' && params[0] === 0 ? '00'.repeat(32) : chain.rpc(method, params);
  await assert.rejects(sdk.scanC7Pool({ rpc: other, deployment, identity: identity('A'), strategy: 'blocks' }), /wrong genesis/);
  const noBurn = async (method, params) => { const r = await chain.rpc(method, params); if (method === 'getblock' && r.height === deployment.anchor.height) r.tx[0].vout.pop(); return r; };
  await assert.rejects(sdk.scanC7Pool({ rpc: noBurn, deployment, identity: identity('A'), strategy: 'blocks' }), /must burn/);
  await assert.rejects(sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: identity('A'), pool: {} }), /pool state/);
  await assert.rejects(sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: identity('A'), birthHeight: -1 }), /birth height/);
  await assert.rejects(sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: identity('A'), until: 'later' }), /scan goal/);
});

test('testnet C7TEST1106A birth matches the application pins at height 1547', () => {
  const pin = JSON.parse(readFileSync(new URL('./fixtures/c7-testnet-1547.json', import.meta.url)));
  const d = sdk.validateC7Deployment(pin.deployment);
  assert.equal(pin.manifest.identity, 'C7TEST1106A#POOL');
  assert.equal(d.anchor.height, 1547);
  assert.equal(d.anchor.outpoint, 'a226e8ebc29d663fa25a0145d8d20743fdd5c38c348b531f516af29a6114457d:0');
  assert.equal(d.genesis, '000000c710413a4265a996d30c86043aedef6a563900f1bc43fea61d5b2dc77d');
  assert.equal(pin.manifest.network, pin.expectedGenesis);
  assert.equal(Buffer.from(d.genesis, 'hex').reverse().toString('hex'), pin.expectedGenesis);
  assert.equal(pin.manifest.commitment, pin.expectedCommitment);
  assert.equal(d.commitment, pin.expectedCommitment);
  assert.equal(Buffer.from(sdk.c7PoolDomain({ genesis: d.genesis, emission: d.emission, identity: pin.manifest.identity })).toString('hex'), pin.domain);
});

test('C7 scanner reads the pool history in pages of transactions', async () => {
  const { chain, A, scanA } = await world();
  // The scanner asks the node to leave the witness member out of every page.
  const lean = [{ witness: false }], pages = async history => {
    chain.history = history; chain.historyCalls = []; chain.historyPages = [];
    const paged = await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy: 'pool-history', historyPageLimit: 2 });
    assert.equal(outline(paged), outline(scanA), 'pool-history scan equals block replay');
    return chain.historyCalls.map(params => params.slice(3));
  };
  assert.deepEqual(await pages('current'), [lean, lean, lean], 'five transitions in pages of two');
  assert.ok(chain.historyPages.every(page => page.updates.every(update => !('witness' in update))));
  assert.deepEqual(await pages('witness'), [lean, lean, lean]);
  // A node from before the option rejects it: the first page is asked for again without it, and no later one carries it.
  assert.deepEqual(await pages('legacy'), [lean, [], [], []]);
  assert.ok(chain.historyPages.every(page => page.updates.every(update => 'witness' in update)));
  // A node without the method costs one more call before the scan moves on.
  chain.history = null; chain.historyCalls = [];
  await assert.rejects(sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy: 'pool-history' }), { code: 'C7_HISTORY_UNAVAILABLE' });
  assert.deepEqual(chain.historyCalls.map(params => params.slice(3)), [lean, []]);
});

test('C7 scanner reads the pool history as compact rows', async () => {
  const { chain, A, B, scanA, scanB } = await world();
  const rows = [{ format: 'compact' }], lean = [{ witness: false }];
  const read = async (who, options = {}) => {
    chain.historyCalls = []; chain.historyPages = [];
    const node = counted(chain), scan = await sdk.scanC7Pool({ rpc: node.rpc, deployment, identity: who, ...options });
    return { scan, calls: chain.historyCalls.map(params => params.slice(3)), node };
  };
  chain.history = 'current';
  let { scan, calls, node } = await read(A, { strategy: 'pool-rows', rowsPageLimit: 2 });
  assert.equal(outline(scan), outline(scanA), 'a scan of rows finds what block replay finds');
  assert.deepEqual(calls, [rows, rows, rows], 'five transitions in pages of two');
  assert.ok(chain.historyPages.every(page => page.format === 'c7-compact-v2' && page.updates.every(u => Object.keys(u).join() === 'sequence,txid,height,blockhash,row')));
  // Only the last transition is read from its transaction.
  assert.equal(node.count('getrawtransaction'), 1); assert.equal(node.count('getblock'), 1, 'the block of the birth');
  const bytes = pages => pages.reduce((n, page) => n + JSON.stringify(page).length, 0), compactBytes = bytes(chain.historyPages);
  assert.equal(outline((await read(B, { strategy: 'pool-rows' })).scan), outline(scanB));
  assert.deepEqual((await eventsOf(scan)).map(e => e.txid), (await eventsOf(scanA)).map(e => e.txid));

  // By default the scanner asks for rows first, a thousand per page.
  ({ scan, calls } = await read(A));
  assert.equal(outline(scan), outline(scanA)); assert.deepEqual(calls, [rows]);
  assert.equal(chain.historyCalls[0][2], 1000);
  await read(A, { strategy: 'pool-history', historyPageLimit: 1000 });
  assert.ok(compactBytes * 20 < bytes(chain.historyPages), 'rows take a small part of the bytes of the transactions');

  // A transaction built on a scan of rows is the one built on a scan of transactions.
  await withPaths(scan, scan.notes[0]); await withPaths(scanA, scanA.notes[0]);
  const packet = await prove(wallet, A.prepareC7Withdrawal(wallet, { manifest, fee, consumed: scan.notes[0], amountAtomic: 100n * XNA, payoutScript: unhex(P2PKH) }));
  assert.equal((await sdk.buildC7Transaction({ packet, scan, manifest, deployment })).raw, (await sdk.buildC7Transaction({ packet, scan: scanA, manifest, deployment })).raw);

  // A node from before 2026-12 serves rows without the note root and updates without their block.
  chain.rowsFormat = 'c7-compact-v1'; chain.rowsBlockhash = false;
  try {
    ({ scan, calls } = await read(A, { rowsPageLimit: 2 }));
    assert.equal(outline(scan), outline(scanA)); assert.deepEqual(calls, [rows, rows, rows]);
    assert.ok(chain.historyPages.every(page => page.format === 'c7-compact-v1'));
  } finally { chain.rowsFormat = 'c7-compact-v2'; chain.rowsBlockhash = true; }

  // Older nodes: one call finds out that there are no rows, and the scan reads transactions.
  chain.history = 'witness'; ({ scan, calls } = await read(A, { historyPageLimit: 2 }));
  assert.equal(outline(scan), outline(scanA)); assert.deepEqual(calls, [rows, lean, lean, lean]);
  chain.history = 'legacy'; ({ scan, calls } = await read(A, { historyPageLimit: 2 }));
  assert.equal(outline(scan), outline(scanA)); assert.deepEqual(calls, [rows, lean, [], [], []]);
  chain.history = null; ({ scan, calls } = await read(A));
  assert.equal(outline(scan), outline(scanA), 'auto continues with the spent index'); assert.deepEqual(calls, [rows, lean, []]);
  for (const history of [null, 'legacy', 'witness']) {
    chain.history = history;
    await assert.rejects(sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy: 'pool-rows' }), { code: 'C7_ROWS_UNAVAILABLE' });
  }
  await assert.rejects(sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy: 'pool-rows', rowsPageLimit: 1001 }), /rows page limit/);

  // The node stops serving rows after the first page. The scan reads the transaction of the last row it
  // applied, which gives it the state to go on from, and continues with pages of transactions.
  chain.history = 'current'; chain.historyFault = (params, call) => params[3]?.format === 'compact' && call > 1;
  try { ({ scan, calls } = await read(A, { rowsPageLimit: 2, historyPageLimit: 2 })); } finally { chain.historyFault = null; }
  assert.equal(outline(scan), outline(scanA)); assert.deepEqual(calls, [rows, rows, lean, lean]);
  assert.deepEqual(chain.historyCalls.map(params => params[1].sequence), [0, 2, 2, 4]);
});

test('C7 scanner binds compact rows to the confirmed state', async () => {
  const { chain, A, B, scanA, scanB } = await world();
  chain.history = 'current';
  // Scans with pages of rows that `change` altered on their way from the node.
  const altered = async (change, { who = A, limit = 1000, ...options } = {}) => {
    chain.historyTamper = (page, params) => { if (params[3]?.format === 'compact') change(page); };
    try { return await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: who, strategy: 'pool-rows', rowsPageLimit: limit, ...options }); }
    finally { chain.historyTamper = null; }
  };
  const row = (page, sequence, edit) => {
    const update = page.updates.find(u => u.sequence === sequence);
    if (!update) return;
    const bytes = Buffer.from(update.row, 'hex'), replaced = edit(bytes);
    update.row = (replaced ?? bytes).toString('hex');
  };
  const flip = at => bytes => { bytes[at] ^= 1; };
  // Rows: 1 D0, 2 T2, 3 D1, 4 J2, 5 W_partial_change. After the form come four bytes of root index in a spend, then
  // the nullifiers, the commitments, the root of the note tree after the transition and the records.
  const at = { 2: { nf: 5, cm: 37, root: 101, record: 133 }, 4: { nf: 5, cm: 69, root: 101, record: 133 }, 5: { nf: 5, cm: 37, root: 69, record: 101 } };
  assert.equal(outline(await altered(() => {})), outline(scanA));

  // The last row is compared with its transaction.
  await assert.rejects(altered(page => row(page, 5, flip(at[5].nf + 31))), /pool row disagrees with its transaction/);
  await assert.rejects(altered(page => row(page, 5, flip(at[5].cm + 31))), /pool row disagrees with its transaction/);
  await assert.rejects(altered(page => row(page, 5, flip(at[5].root + 31))), /pool row disagrees with its transaction/);
  await assert.rejects(altered(page => row(page, 5, flip(at[5].record + 40))), /pool row disagrees with its transaction/);
  await assert.rejects(altered(page => row(page, 5, flip(1))), /pool row disagrees with its transaction|historical root binding/);
  // The state commits to the tree of every commitment, to the root after each publication and to the number of
  // nullifiers, commitments and roots, and the last transaction names one of the roots that the commitments gave.
  const unbound = /public tree counters\/root|historical root binding/;
  await assert.rejects(altered(page => row(page, 2, flip(at[2].cm + 31))), unbound);
  await assert.rejects(altered(page => row(page, 2, flip(at[2].root + 31))), unbound);
  await assert.rejects(altered(page => row(page, 1, flip(1 + 31))), unbound);
  await assert.rejects(altered(page => row(page, 4, flip(at[4].cm + 31))), unbound);
  await assert.rejects(altered(page => { page.updates.splice(3, 1); page.updates[3].sequence = 4; page.next_cursor.sequence = 4; }), unbound);
  // Another commitment that the pool already has.
  await assert.rejects(altered(page => row(page, 3, bytes => { Buffer.from(page.updates[0].row, 'hex').copy(bytes, 1, 1, 33); })), unbound);
  // Shape of a row and of a page.
  await assert.rejects(altered(page => row(page, 2, flip(3))), /historical root binding/);
  await assert.rejects(altered(page => row(page, 3, bytes => { bytes[0] = 9; })), /compact row form/);
  await assert.rejects(altered(page => row(page, 3, bytes => bytes.subarray(0, bytes.length - 1))), /compact row length/);
  await assert.rejects(altered(page => row(page, 4, bytes => { bytes.copy(bytes, at[4].nf + 32, at[4].nf, at[4].nf + 32); })), /compact row nullifiers/);
  await assert.rejects(altered(page => row(page, 2, bytes => { bytes.fill(0, at[2].cm, at[2].cm + 32); })), /compact row values/);
  await assert.rejects(altered(page => { page.updates.splice(1, 1); }), /pool rows update/);
  await assert.rejects(altered(page => { page.updates[2].height = page.updates[1].height - 1; }), /pool rows update/);
  await assert.rejects(altered(page => { page.updates[2].blockhash = 'zz'; }), /pool rows update/);
  await assert.rejects(altered(page => { page.updates[4].blockhash = page.updates[3].blockhash; }), /pool rows block/);
  await assert.rejects(altered(page => { page.updates[4].txid = page.updates[3].txid; }), /pool rows cursor/);
  await assert.rejects(altered(page => { page.next_cursor.anchor.height += 1; }), /pool rows cursor/);
  await assert.rejects(altered(page => { if (page.updates[0]?.sequence === 3) delete page.format; }, { limit: 2 }), /pool rows page/);
  await assert.rejects(altered(page => { page.current_state.script = scanA.reserveScript; }), /pool history end/);
  await assert.rejects(altered(page => { page.history_complete = false; }), /pool history end/);
  // A node that names another transaction as the last one of the thread.
  await assert.rejects(altered(page => { const other = page.updates[3].txid; page.updates[4].txid = page.next_cursor.position.txid = page.current_state.txid = other; }),
    /pool row disagrees with its transaction/);

  // What the state does not bind at scan time, with rows as with transactions, whose witness the txid does not
  // cover. A record that was altered is a note that its wallet does not find.
  const hidden = await altered(page => row(page, 2, flip(at[2].record + 40)), { who: B });
  assert.equal(scanB.balanceAtomic, String(200n * XNA)); assert.equal(hidden.balanceAtomic, '0');
  // A nullifier that was altered passes the reading and fails the verification of the spends: the nullifier tree
  // does not have the root that the opening of the state carries. A provisional scan stops before it, and no
  // transaction is built on what it read.
  const flipped = page => row(page, 2, flip(at[2].nf + 31));
  await assert.rejects(altered(flipped), { code: 'C7_STATE_DROPPED' });
  const provisional = await altered(flipped, { until: 'provisional' });
  assert.equal(provisional.opening, scanA.opening); assert.deepEqual(provisional.status, { ...scanA.status, spendsVerified: false, readyToPay: false });
  await withPaths(scanA, scanA.notes[0]);
  const packet = await prove(wallet, A.prepareC7Withdrawal(wallet, { manifest, fee, consumed: scanA.notes[0], amountAtomic: 100n * XNA, payoutScript: unhex(P2PKH) }));
  await assert.rejects(sdk.buildC7Transaction({ packet, scan: provisional, manifest, deployment }), /state opening/);
  // A wallet that keeps its state drops it, and the next scan reads the pool again.
  const store = memoryStore();
  await assert.rejects(altered(flipped, { checkpointStore: store }), { code: 'C7_STATE_DROPPED' });
  const again = await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy: 'pool-rows', checkpointStore: store });
  assert.equal(outline(again), outline(scanA));
  assert.equal((await sdk.buildC7Transaction({ packet, scan: again, manifest, deployment })).raw, (await sdk.buildC7Transaction({ packet, scan: scanA, manifest, deployment })).raw);
});

test('C7 scanner reads the buried history from sealed chunks', async () => {
  const { chain, A, B, scanA, scanB } = await world();
  const thread = chain.thread(), all = chain.blocks, confirmations = n => chain.tip.height - thread[n - 1].height + 1;
  const rows = { format: 'compact' }, lean = { witness: false }, list = have => ['getprivacypoolchunks', have], part = (index, which = 'state') => ['getprivacypoolchunk', index, which];
  // What a scan asked the node for: the chunk calls, and of each page the sequence and block it starts after.
  const read = async (who, options = {}) => {
    chain.chunkCalls = []; chain.historyCalls = [];
    const scan = await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: who, ...options });
    return { scan, chunks: chain.chunkCalls, pages: chain.historyCalls.map(params => [params[1].sequence, params[1].anchor.height, ...params.slice(3)]) };
  };
  chain.history = 'current';
  try {
    // Chunks of two transitions that are sealed with the confirmations of the fourth: two chunks and one more row.
    // The state parts come in order; the records parts are read after, newest first, to find the wallet's notes.
    chain.chunks = { rows: 2, confirmations: confirmations(4) };
    const fresh = [list(0), part(0), part(1), part(1, 'records'), part(0, 'records')];
    let { scan, chunks, pages } = await read(A, { strategy: 'pool-chunks' });
    assert.equal(outline(scan), outline(scanA), 'a scan of chunks finds what block replay finds');
    assert.deepEqual(chunks, fresh);
    assert.deepEqual(pages, [[4, thread[3].height, rows]], 'the rows after the last chunk come as a page');
    assert.deepEqual([scan.pool.chunkCount, scan.pool.tailCount], [2, 1]);
    assert.equal(outline((await read(B, { strategy: 'pool-chunks' })).scan), outline(scanB));
    // By default the scanner asks for chunks first.
    ({ scan, chunks, pages } = await read(A));
    assert.equal(outline(scan), outline(scanA)); assert.deepEqual(chunks, fresh); assert.deepEqual(pages, [[4, thread[3].height, rows]]);

    // Chunks that the application has as files: the node lists them and serves none.
    const { id, found } = chain.sealed(), files = new Map(found.flatMap(c => [[c.stateHash, new Uint8Array(c.state)], [c.recordsHash, new Uint8Array(c.records)]])), asked = [];
    ({ scan, chunks } = await read(A, { chunkSource: async ask => { asked.push(ask); return files.get(ask.hash); } }));
    assert.equal(outline(scan), outline(scanA)); assert.deepEqual(chunks, [list(0)]);
    assert.deepEqual(asked, [{ index: 0, hash: found[0].stateHash, poolId: id, part: 'state' }, { index: 1, hash: found[1].stateHash, poolId: id, part: 'state' },
      { index: 1, hash: found[1].recordsHash, poolId: id, part: 'records' }, { index: 0, hash: found[0].recordsHash, poolId: id, part: 'records' }]);
    const served = async name => ({ ok: files.has(name.slice(0, -4)), arrayBuffer: async () => files.get(name.slice(0, -4)).slice().buffer });
    ({ scan, chunks } = await read(A, { chunkSource: sdk.c7PoolChunkFiles({ fetchChunk: served }) }));
    assert.equal(outline(scan), outline(scanA)); assert.deepEqual(chunks, [list(0)]);
    // A place that lacks a part, fails, or gives other bytes costs one call to the node for that part. The last one
    // reads files up to a length that only the parts shorter than the first state part fit.
    const longest = found[0].state.length, over = [part(0), part(1), part(1, 'records'), part(0, 'records')].filter(([, k, which]) => found[k][which].length > longest - 1);
    for (const [source, calls] of [[async () => null, fresh.slice(1)], [async () => { throw new Error('offline'); }, fresh.slice(1)], [async () => 'text', fresh.slice(1)],
      [async ask => ask.index === 0 ? files.get(ask.hash) : null, [part(1), part(1, 'records')]], [sdk.c7PoolChunkFiles({ fetchChunk: served, maxBytes: longest - 1 }), over]]) {
      ({ scan, chunks } = await read(A, { chunkSource: source }));
      assert.equal(outline(scan), outline(scanA)); assert.deepEqual(chunks, [list(0), ...calls]);
    }
    await assert.rejects(read(A, { chunkSource: 'https://example.invalid/' }), /chunk source/);
    assert.throws(() => sdk.c7PoolChunkFiles({}), /chunk files location/);

    // What the node answers is checked against what it listed, and the list against the pinned pool.
    const altered = async (change, options = {}) => {
      chain.chunkTamper = change;
      try { return await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy: 'pool-chunks', ...options }); } finally { chain.chunkTamper = null; }
    };
    const listed = edit => (reply, method) => { if (method === 'getprivacypoolchunks') edit(reply); };
    assert.equal(outline(await altered(() => {})), outline(scanA));
    await assert.rejects(altered((reply, method) => { if (method === 'getprivacypoolchunk') reply.data = reply.data.slice(0, -1) + (reply.data.at(-1) === '0' ? '1' : '0'); }), /pool chunk hash/);
    // Here the part named is one the wallet already has, of another chunk.
    await assert.rejects(altered(listed(reply => { reply.chunks[1].state = found[0].stateHash; })), /C7 scan: pool chunk header$/);
    await assert.rejects(altered(listed(reply => { reply.chunks[1].state = '33'.repeat(32); })), /C7 scan: pool chunk$/);
    await assert.rejects(altered(listed(reply => { reply.pool_id = '00'.repeat(32); })), /pool chunks list/);
    await assert.rejects(altered(listed(reply => { reply.chunks.pop(); })), /pool chunks list/);
    await assert.rejects(altered(listed(reply => { reply.first = 1; })), /pool chunks list/);
    await assert.rejects(altered(listed(reply => { reply.chunks[1].index = 3; })), /pool chunks list|descriptor/);
    await assert.rejects(altered(listed(reply => { reply.chunks[1].last_height = chain.tip.height; })), /pool chunks heights/);
    await assert.rejects(altered(listed(reply => { reply.chunks[1].first_height = reply.chunks[0].last_height - 1; })), /pool chunks heights/);
    await assert.rejects(altered(listed(reply => { reply.chunks[1].last_block = chain.tip.hash; })), /pool chunks cursor/);
    await assert.rejects(altered(listed(reply => { reply.tail_cursor.sequence = 5; })), /pool chunks cursor/);
    await assert.rejects(altered(listed(reply => { reply.tail_cursor.anchor.hash = chain.tip.hash; })), /pool chunks cursor/);
    await assert.rejects(altered(listed(reply => { reply.tail_cursor = null; })), /pool chunks cursor/);
    // A node that lists chunks of a layout this wallet does not read: the history comes as pages.
    await assert.rejects(altered(listed(reply => { reply.format = 'c7-compact-v1'; })), { code: 'C7_CHUNKS_UNAVAILABLE' });
    chain.chunks.format = 'c7-compact-v1';
    ({ scan, chunks, pages } = await read(A));
    delete chain.chunks.format;
    assert.equal(outline(scan), outline(scanA)); assert.deepEqual(chunks, [list(0)]); assert.deepEqual(pages, [[0, deployment.anchor.height, rows]]);
    // A node whose list moved on to another tip during the scan: the scan reads again from the new tip.
    let moved = 0;
    ({ scan } = await read(A, { strategy: 'pool-chunks', rpc: async (m, p) => { const r = await chain.rpc(m, p); if (m === 'getprivacypoolchunks' && !moved++) r.snapshot.height += 1; return r; } }));
    assert.equal(outline(scan), outline(scanA)); assert.equal(moved, 2);

    // A node that lists the chunks it made up. `edit` changes the transitions before they are packed.
    const forged = (edit, { pool = id, index, previous, short = 0, more = false, opening } = {}) => {
      const rowsOf = chain.thread(), made = []; edit(rowsOf);
      for (let i = 0; i < 2; i++) {
        const covered = rowsOf.slice(2 * i, 2 * i + 2 - short);
        const parts = poolChunkParts(pool, index ?? i, i ? previous ?? made[i - 1].stateHash : '00'.repeat(32), opening ?? covered[0].opening, covered);
        if (more) { parts.state = Buffer.concat([parts.state, Buffer.alloc(1)]); parts.stateHash = createHash('sha256').update(parts.state).digest('hex'); }
        made.push(parts);
      }
      return (reply, method, params) => {
        if (method === 'getprivacypoolchunks') for (const c of reply.chunks) Object.assign(c, { state: made[c.index].stateHash, records: made[c.index].recordsHash });
        else { const m = made[params[1]], state = params[2] === 'state'; Object.assign(reply, { hash: state ? m.stateHash : m.recordsHash, data: (state ? m.state : m.records).toString('hex') }); }
      };
    };
    const flip = (n, at) => rowsOf => { const bytes = Buffer.from(rowsOf[n - 1].row, 'hex'); bytes[at] ^= 1; rowsOf[n - 1].row = bytes.toString('hex'); };
    assert.equal(outline(await altered(forged(() => {}))), outline(scanA));
    // The rows of a chunk are bound to the state as the rows of a page are: here a commitment of the rows 1, 2 and 4,
    // and the root of the note tree after row 2. The next chunk, or the transaction of the last transition, has the
    // opening that they do not give.
    const unbound = /pool chunk opening|public tree counters\/root|historical root binding/;
    await assert.rejects(altered(forged(flip(1, 1 + 31))), unbound);
    await assert.rejects(altered(forged(flip(2, 5 + 32 + 31))), unbound);
    await assert.rejects(altered(forged(flip(2, 101 + 31))), unbound);
    await assert.rejects(altered(forged(flip(4, 5 + 32 + 32 + 31))), unbound);
    // A nullifier is bound when the spends are verified.
    await assert.rejects(altered(forged(flip(2, 5 + 31))), { code: 'C7_STATE_DROPPED' });
    await assert.rejects(altered(forged(rowsOf => { rowsOf[1].height = rowsOf[0].height - 1; })), /pool chunk records row/);
    await assert.rejects(altered(forged(rowsOf => { rowsOf[3].height = chain.tip.height + 1; })), /pool chunk records row/);
    await assert.rejects(altered(forged(() => {}, { pool: '11'.repeat(32) })), /pool chunk header/);
    await assert.rejects(altered(forged(() => {}, { index: 0 })), /pool chunk header/);
    await assert.rejects(altered(forged(() => {}, { previous: '22'.repeat(32) })), /pool chunk header/);
    await assert.rejects(altered(forged(() => {}, { short: 1 })), /pool chunk header/);
    await assert.rejects(altered(forged(() => {}, { opening: deployment.anchor.opening })), /pool chunk opening/);
    await assert.rejects(altered(forged(() => {}, { more: true })), /state part length/);

    // A wallet that kept its state inside a chunk takes from that chunk the rows it lacks, and checks the ones it has.
    const store = memoryStore();
    chain.blocks = all.filter(b => b.height <= thread[2].height + 1);
    try { assert.equal((await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy: 'pool-rows', checkpointStore: store })).sequence, 3); } finally { chain.blocks = all; }
    const kept = new Map(store.values);
    // A chunk that disagrees with a kept row: the wallet drops what it kept and reads the pool again, here from the
    // same chunks, which do not bind.
    await assert.rejects(altered(forged(rowsOf => { rowsOf[2].row = rowsOf[4].row; }), { checkpointStore: store }), unbound);
    // Nothing of the account was kept. The state part of the first chunk, the same in both, is shared and stays.
    ({ scan, chunks, pages } = await read(A, { strategy: 'pool-chunks', checkpointStore: store }));
    assert.equal(outline(scan), outline(scanA)); assert.deepEqual(chunks, [list(0), part(1), part(1, 'records'), part(0, 'records')]); assert.deepEqual(pages, [[4, thread[3].height, rows]]);
    store.values.clear(); for (const [k, v] of kept) store.values.set(k, v);
    ({ scan, chunks, pages } = await read(A, { strategy: 'pool-chunks', checkpointStore: store }));
    assert.equal(outline(scan), outline(scanA)); assert.deepEqual(chunks, [list(0), part(0), part(1), part(1, 'records')]); assert.deepEqual(pages, [[4, thread[3].height, rows]]);
    // A wallet that follows the tip reads no chunk, and reads its notes from what it kept.
    ({ scan, chunks, pages } = await read(A, { strategy: 'pool-chunks', checkpointStore: store }));
    assert.equal(outline(scan), outline(scanA)); assert.deepEqual(chunks, [list(4)]); assert.deepEqual(pages, [[5, thread[4].height, rows]]);

    // The node stops serving chunks after the first: the scan goes on with pages of rows from there.
    chain.chunkFault = (method, params) => method === 'getprivacypoolchunk' && params[1] === 1;
    try { ({ scan, chunks, pages } = await read(A, { strategy: 'pool-chunks' })); } finally { chain.chunkFault = null; }
    // The last transition of the chunk taken is named in its records part, which is read once.
    assert.equal(outline(scan), outline(scanA)); assert.deepEqual(chunks, [list(0), part(0), part(1), part(0, 'records')]); assert.deepEqual(pages, [[2, thread[1].height, rows]]);
    // The node serves chunks and no rows: the transaction of the last transition of the chunks gives the state to go
    // on from with pages of transactions.
    chain.history = 'witness'; ({ scan, chunks, pages } = await read(A)); chain.history = 'current';
    assert.equal(outline(scan), outline(scanA)); assert.deepEqual(pages, [[4, thread[3].height, rows], [4, thread[3].height, lean]]);
    await assert.rejects((chain.history = 'witness', read(A, { strategy: 'pool-chunks' })), { code: 'C7_ROWS_UNAVAILABLE' }); chain.history = 'current';
    // The same when the node answers the request for rows with a page that is not one.
    chain.historyTamper = (page, params) => { if (params[3]?.format === 'compact') delete page.format; };
    try { ({ scan, pages } = await read(A)); } finally { chain.historyTamper = null; }
    assert.equal(outline(scan), outline(scanA)); assert.deepEqual(pages, [[4, thread[3].height, rows], [4, thread[3].height, lean]]);

    // Every transition in a chunk: the page after it is empty.
    chain.chunks = { rows: 5, confirmations: confirmations(5) };
    ({ scan, chunks, pages } = await read(A, { strategy: 'pool-chunks' }));
    assert.equal(outline(scan), outline(scanA)); assert.deepEqual(chunks, [list(0), part(0), part(0, 'records')]); assert.deepEqual(pages, [[5, thread[4].height, rows]]);
    // No chunk is sealed yet: the history is all pages.
    chain.chunks = { rows: 2, confirmations: confirmations(2) + 1 };
    ({ scan, chunks, pages } = await read(A, { strategy: 'pool-chunks' }));
    assert.equal(outline(scan), outline(scanA)); assert.deepEqual(chunks, [list(0)]); assert.deepEqual(pages, [[0, deployment.anchor.height, rows]]);
    // A node without chunks: a scan that demands them stops, and the default one reads pages of rows.
    chain.chunks = null;
    await assert.rejects(sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy: 'pool-chunks' }), { code: 'C7_CHUNKS_UNAVAILABLE' });
    ({ scan, chunks, pages } = await read(A));
    assert.equal(outline(scan), outline(scanA)); assert.deepEqual(chunks, []); assert.deepEqual(pages, [[0, deployment.anchor.height, rows]]);
  } finally { chain.chunks = null; chain.blocks = all; chain.history = 'current'; }
});

test('C7 journal recognises its operations in the transitions of a scan', async () => {
  const { chain, A, scanA, early, operations } = await world();
  // A withdrawal of the first note, prepared before the transfer spent it.
  await withPaths(early, early.notes[0]);
  const lost = await prove(wallet, A.prepareC7Withdrawal(wallet, { manifest, fee, consumed: early.notes[0], amountAtomic: 100n * XNA, payoutScript: unhex(P2PKH) }));
  const all = [...operations, { action: 'withdraw', packet: lost, transaction: await sdk.buildC7Transaction({ packet: lost, scan: early, manifest, deployment }),
    resources: operations[1].resources }];
  const journal = new C7PrivateJournal({ identity: A, genesis: manifest.network, commitment: manifest.commitment, ...memoryStore(), packetOptions: { manifest } });
  await journal.open({ create: true });
  for (const [i, op] of all.entries()) {
    // The transfer and the withdrawal want the same note: the journal holds one of them at a time.
    if (i === 2) await journal.reconcile(scanA);
    const id = await journal.reserve({ action: op.action, resources: op.resources, funding: op.funding });
    await journal.prepared(id, { packet: op.packet, packetId: op.transaction.packetId, proof: fakeProof, publicSignals: [], transaction: op.transaction });
  }
  assert.deepEqual(journal.value.operations.map(o => o.since ?? null), [null, 1, 1]);
  const outcomes = () => journal.summaries().map(o => [o.action, o.outcome, o.confirmedBy]);
  await journal.reconcile(scanA);
  const [first, second] = await eventsOf(scanA);
  const expected = [['deposit', 'confirmed', first.txid], ['transfer', 'confirmed', second.txid], ['withdraw', 'conflicted', null]];
  assert.deepEqual(outcomes(), expected);
  // Before any transition everything is pending.
  await journal.reconcile({ transitionWith: async () => null, spentNullifier: async () => false });
  assert.deepEqual(outcomes().map(o => o[1]), [null, null, null]);
  chain.history = 'current';
  await journal.reconcile(await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy: 'pool-rows' }));
  assert.deepEqual(outcomes(), expected);
  // Transitions sealed in chunks have no txid; the wallet's notes know those of its own, and the one found before stays.
  chain.chunks = { rows: 2, confirmations: 1 };
  try {
    const sealed = await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy: 'pool-chunks' });
    assert.equal((await sealed.pool.transition(2)).txid, undefined);
    assert.deepEqual(await sealed.transitionWith({ nfs: [operations[1].resources[0].nf], cms: [] }), null, 'a transfer has commitments too');
    await journal.reconcile(sealed);
    assert.deepEqual(outcomes(), expected);
  } finally { chain.chunks = null; }
});

test('C7 scans resume a kept state that came from rows or from transactions', async () => {
  const { chain, A, B, scanA } = await build();
  const store = memoryStore(), fresh = () => sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy: 'blocks' });
  const resume = async (strategy, from, raws) => {
    chain.historyCalls = [];
    const node = counted(chain), scan = await sdk.scanC7Pool({ rpc: node.rpc, deployment, identity: A, strategy, checkpointStore: store });
    assert.equal(chain.historyCalls[0][1].sequence, from, 'the scan starts at the kept state');
    assert.equal(outline(scan), outline(await fresh()));
    if (raws !== undefined) assert.equal(node.count('getrawtransaction'), raws);
    return scan;
  };
  chain.history = 'current';
  let scan = await resume('pool-history', 0);
  assert.equal(shape(scan), shape(scanA));

  // One more transition, read as a row on top of the state kept from transactions: its transaction is read.
  await withPaths(scan, scan.notes[0]);
  const transfer = A.prepareC7Transfer(wallet, { manifest, fee, consumed: scan.notes[0], operation: 'T2',
    outputs: [{ recipient: B.recipient(), amountAtomic: 100n * XNA }, { isChange: true, amountAtomic: BigInt(scan.notes[0].amountAtomic) - 100n * XNA - fee }] });
  chain.mine({ raws: [(await sdk.buildC7Transaction({ packet: await prove(wallet, transfer), scan, manifest, deployment })).raw] }); chain.mine();
  scan = await resume('pool-rows', 5, 1);
  assert.equal(scan.sequence, 6);
  // Nothing new: nothing is read but the end of the thread.
  assert.equal((await resume('pool-rows', 6, 0)).opening, scan.opening);

  // Two more, read as rows; then one read as a transaction on top of the state kept from rows.
  for (const strategy of ['pool-rows', 'pool-history']) {
    for (let i = 0; i < (strategy === 'pool-rows' ? 2 : 1); i++) {
      const coin = chain.fund(100n * XNA + fee);
      const deposit = A.prepareC7Deposit(wallet, { manifest, fee, amountAtomic: 100n * XNA, funding: outpoint(coin.point), fundingValue: 100n * XNA + fee });
      const base = await fresh();
      chain.mine({ raws: [(await sdk.buildC7Transaction({ packet: await prove(wallet, deposit), scan: base, manifest, deployment, funding: coin })).raw] });
    }
    chain.mine();
    scan = await resume(strategy, strategy === 'pool-rows' ? 6 : 8);
  }
  // The mixed history still builds a transaction.
  await withPaths(scan, scan.notes[0]);
  const out = await prove(wallet, A.prepareC7Withdrawal(wallet, { manifest, fee, consumed: scan.notes[0], amountAtomic: 100n * XNA, payoutScript: unhex(P2PKH) }));
  const other = await fresh();
  assert.equal((await sdk.buildC7Transaction({ packet: out, scan, manifest, deployment })).raw, (await sdk.buildC7Transaction({ packet: out, scan: other, manifest, deployment })).raw);
});

test('C7 notes are spendable under the last root with two confirmations', async () => {
  const { chain, A } = await build();
  const coin = chain.fund(100n * XNA + fee), before = await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy: 'blocks' });
  const deposit = A.prepareC7Deposit(wallet, { manifest, fee, amountAtomic: 100n * XNA, funding: outpoint(coin.point), fundingValue: 100n * XNA + fee });
  chain.mine({ raws: [(await sdk.buildC7Transaction({ packet: await prove(wallet, deposit), scan: before, manifest, deployment, funding: coin })).raw] });
  chain.history = 'current';
  // The roots after each publication, as the pool keeps them.
  const roots = async scan => { const all = await scan.pool.leaves('history', 0, scan.pool.history.count); return Array.from({ length: all.length / 32 }, (_, i) => hex(all.subarray(32 * i, 32 * i + 32))); };
  const climbs = note => { let node = note.cm, at = note.index; for (const sibling of note.path) { node = at % 2 ? poolTreeNode(sibling, node) : poolTreeNode(node, sibling); at = Math.floor(at / 2); } return hex(node); };
  const strategies = ['blocks', 'spent-index', 'pool-history', 'pool-rows'];
  for (const strategy of strategies) {
    // The deposit has one confirmation: its note waits, and the older note keeps the root from before it.
    const scan = await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy }), [old, young] = scan.notes, root = (await roots(scan)).at(-2);
    assert.equal(scan.notes.length, 2, strategy);
    await withPaths(scan, old);
    assert.deepEqual([old.spendable, young.spendable, young.root, young.path], [true, false, null, null], strategy);
    await assert.rejects(scan.notePath(young), /note is not mature/);
    assert.deepEqual([hex(scan.root), hex(old.root), climbs(old)], [root, root, root], strategy);
    assert.equal(scan.spendableAtomic, old.amountAtomic);
  }
  chain.mine();
  for (const strategy of strategies) {
    const scan = await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy }), root = (await roots(scan)).at(-1);
    await withPaths(scan, ...scan.notes);
    assert.deepEqual(scan.notes.map(n => [n.spendable, hex(n.root), climbs(n)]), [[true, root, root], [true, root, root]], strategy);
  }
});

test('C7 transactions built on a pool state kept between scans are the ones built on a new one', async () => {
  const { chain, A } = await build();
  chain.history = 'current';
  const pool = new sdk.C7PoolState(), of = C7IndexedTree.fromValues, rounds = [];
  let built = 0;
  C7IndexedTree.fromValues = function (...args) { built++; return of.apply(this, args); };
  try {
    for (let round = 0; round < 14; round++) {
      built = 0;
      const scan = await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy: round % 3 ? 'pool-rows' : 'spent-index', pool });
      const atScan = built;
      let plan, funding;
      if (round % 2) {
        const consumed = scan.notes.filter(n => n.spendable).sort((a, b) => Number(BigInt(b.amountAtomic) - BigInt(a.amountAtomic)))[0];
        await withPaths(scan, consumed);
        plan = A.prepareC7Withdrawal(wallet, { manifest, fee, consumed, amountAtomic: 100n * XNA, payoutScript: unhex(P2PKH) });
      } else {
        funding = chain.fund(500n * XNA + fee);
        plan = A.prepareC7Deposit(wallet, { manifest, fee, amountAtomic: 500n * XNA, funding: outpoint(funding.point), fundingValue: 500n * XNA + fee });
      }
      const packet = await prove(wallet, plan), options = { packet, manifest, deployment, funding };
      built = 0;
      const kept = await sdk.buildC7Transaction({ ...options, scan });
      rounds.push([scan.sequence, atScan, built]);
      // A copy of the scan is the same state.
      assert.deepEqual(await sdk.buildC7Transaction({ ...options, scan: { ...scan } }), kept);
      assert.deepEqual(await sdk.buildC7Transaction({ ...options, scan: await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: A, strategy: 'blocks' }) }), kept);
      chain.mine({ raws: [kept.raw] }); chain.mine();
    }
  } finally { C7IndexedTree.fromValues = of; }
  // The two indexed trees are built once, by the first scan; every later scan applies the transitions since.
  assert.deepEqual(rounds.map(([, scan, transaction]) => [scan, transaction]), rounds.map((_, i) => [i ? 0 : 2, 0]));
  assert.ok(rounds.at(-1)[0] >= 18);
});
