/* C7 proving worker and its main-thread client, wired through an in-memory
 * message channel, an in-memory CAS store and the in-memory chain. Artifacts are
 * pinned dummies and the prover is synthetic; everything else is the real code. */
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as sdk from '../src/index.js';
import { readC7RawTransaction } from '../src/c7-raw-transaction.js';
import { C7Chain, fakeProof } from './helpers/c7-chain.js';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/c7-deployment.json', import.meta.url)));
const nzk = JSON.parse(readFileSync(new URL('./fixtures/nzk-vectors.json', import.meta.url))).vectors[0].input;
const { manifest, deployment } = fixture;
const XNA = 100000000n, fee = 10000000n, transferFee = 20000000n;
const hex = b => Buffer.from(b).toString('hex');

// Dummy proving artifacts, pinned by size and SHA-256 like real ones.
const files = {}, forms = {}, blobs = new Map();
for (const op of ['D', 'T1', 'T2', 'T3', 'W', 'J2']) {
  forms[op] = { wasm: op + '.wasm', zkey: op + '.zkey', vk: op + '.vk.json' };
  for (const [path, body] of [[op + '.wasm', 'wasm ' + op], [op + '.zkey', 'zkey ' + op], [op + '.vk.json', JSON.stringify({ op })]]) {
    const bytes = new TextEncoder().encode(body);
    blobs.set(path, bytes); files[path] = { bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
  }
}
const artifacts = { files, forms };
const fetchArtifact = async path => ({ ok: blobs.has(path), arrayBuffer: async () => blobs.get(path).slice().buffer });
// The public signals of each circuit, in order, from its private input.
const publicsOf = i => 'nf_0' in i ? [i.ctx, i.R, i.nf_0, i.nf_1, i.data_hash, i.fee, i.cm]
  : 'dep' in i ? [i.ctx, i.dep, i.data_hash, i.amount, i.fee]
  : 'pay' in i ? [i.ctx, i.R, i.nf, i.amount, i.fee, i.pay, i.cm_change, i.data_hash]
  : [i.ctx, i.R, i.nf, i.data_hash, i.fee, ...i.cms];
const snarkjs = { wtns: { calculate: async (input, _wasm, witness) => { witness.publics = publicsOf(input).map(String); } },
  groth16: { prove: async (_zkey, witness) => ({ proof: structuredClone(fakeProof), publicSignals: witness.publics }), verify: async () => true } };

function memoryStore() {
  const values = new Map();
  return { values, read: async key => values.get(key) ?? null,
    compareAndSwap: async (key, expected, replacement) => { if ((values.get(key) ?? null) !== expected) return false; values.set(key, replacement); return true; } };
}
function connect(chain, store, overrides = {}) {
  const scope = { navigator: {}, onmessage: null, postMessage: m => queueMicrotask(() => worker.onmessage?.({ data: structuredClone(m) })) };
  const worker = { onmessage: null, terminate() {}, postMessage: m => queueMicrotask(() => scope.onmessage?.({ data: structuredClone(m) })) };
  const handle = sdk.startC7PoolWorker({ scope, snarkjs, manifest, deployment, domain: fixture.domain, assetId: fixture.assetId,
    network: 'testnet', expectedGenesis: manifest.network, expectedCommitment: manifest.commitment, artifacts, fetchArtifact,
    reservations: [], buildTransactions: true, durableJournal: true, ...overrides });
  const stages = [], scans = [], client = new sdk.C7WorkerClient({ worker, rpc: chain.rpc, store, onStage: m => stages.push(m), onScan: m => scans.push(m.result) });
  return { client, handle, stages, scans };
}
/** Fill the funding input with a Legacy SIGHASH_ALL signature shape, as the host signer would. */
function signFunding(raw, index, hashType = '01') {
  const tx = readC7RawTransaction(raw), le = (n, size) => Buffer.from(BigInt(n).toString(16).padStart(size * 2, '0'), 'hex').reverse().toString('hex');
  const compact = n => n < 253 ? le(n, 1) : 'fd' + le(n, 2), blob = h => compact(h.length / 2) + h;
  tx.inputs[index].scriptSig = '47' + '30'.repeat(70) + hashType + '21' + '02' + '11'.repeat(32);
  return le(3, 4) + '0001' + compact(tx.inputs.length) + tx.inputs.map(i => Buffer.from(i.txid, 'hex').reverse().toString('hex') + le(i.vout, 4) + blob(i.scriptSig) + le(i.sequence, 4)).join('')
    + compact(tx.outputs.length) + tx.outputs.map(o => le(o.valueAtomic, 8) + blob(o.script)).join('')
    + tx.inputs.map(i => compact(i.witness.length) + i.witness.map(blob).join('')).join('') + le(tx.locktime, 4);
}

test('C7 worker refuses foreign pins and non-derived wallets', async () => {
  const chain = new C7Chain({ deployment, manifest });
  assert.throws(() => connect(chain, memoryStore(), { manifest: { ...manifest, profile: 'C6-XNA-TEST-J2-v2' } }), /pinned instance mismatch/);
  assert.throws(() => connect(chain, memoryStore(), { domain: '00'.repeat(32) }), /does not derive/);
  assert.throws(() => connect(chain, memoryStore(), { network: 'mainnet' }), /TEST networks only/);
  assert.throws(() => connect(chain, memoryStore(), { deployment: { ...deployment, emission: undefined } }), /Pinned C7 deployment/);
  const { client } = connect(chain, memoryStore());
  await assert.rejects(client.request('create', { password: 'x' }), /derived from the wallet words/);
  await assert.rejects(client.scan(), /unlock first/);
  // NeuraiWallet and the web wallet create a history when they see this text.
  await client.derive({ family: 'legacy', mnemonic: nzk.mnemonic, passphrase: nzk.passphrase });
  await assert.rejects(client.openJournal(), /^Error: C6 private journal missing/);
  client.terminate();
});

test('C7 worker derives, keeps a durable journal, prepares, signs and reconciles a deposit and a transfer', async () => {
  const chain = new C7Chain({ deployment, manifest }), store = memoryStore();
  const { client, stages, scans } = connect(chain, store);
  const derived = await client.derive({ family: 'legacy', mnemonic: nzk.mnemonic, passphrase: nzk.passphrase });
  assert.equal(derived.identity.addresses.kind, 'derived'); assert.match(derived.identity.addresses.current.address, /^tnzk1/);
  await client.openJournal({ create: true });
  let scan = (await client.scan()).scan.result;
  assert.equal(scan.balanceAtomic, '0'); assert.ok(stages.some(m => m.startsWith('C7 synchronized through block')));

  const coin = chain.fund(500n * XNA + fee);
  const [txid, vout] = coin.point.split(':'), funding = hex(Buffer.from(txid, 'hex').reverse()) + Buffer.from(Uint32Array.of(Number(vout)).buffer).toString('hex');
  const prepared = await client.prepare({ action: 'deposit', amountAtomic: String(500n * XNA), fee: String(fee), funding, fundingValue: String(500n * XNA + fee), fundingPoint: coin.point });
  assert.equal(prepared.transaction.form, 'D0'); assert.equal(prepared.transaction.funding.point, coin.point);
  await assert.rejects(client.recordSigned(prepared.operationId, prepared.transaction.raw), /canonical hex/);
  await assert.rejects(client.recordSigned(prepared.operationId, signFunding(prepared.transaction.raw, prepared.transaction.funding.index, '81')), /SIGHASH_ALL/);
  const signed = signFunding(prepared.transaction.raw, prepared.transaction.funding.index);
  const recorded = await client.recordSigned(prepared.operationId, signed);
  assert.equal(recorded.txid, readC7RawTransaction(signed).txid); assert.notEqual(recorded.txid, prepared.transaction.txid);
  await client.broadcastAttempt(prepared.operationId);
  chain.mine({ raws: [signed] }); chain.mine();
  scans.length = 0;
  const reply = await client.scan();
  scan = reply.scan.result;
  assert.equal(scan.balanceAtomic, String(500n * XNA)); assert.equal(scan.spendableAtomic, String(500n * XNA));
  // The host gets the balance as read, with nothing offered for payment, and then the one with the spends verified.
  assert.deepEqual(scans.map(s => [s.balanceAtomic, s.spendableAtomic, s.status.spendsVerified, s.status.readyToPay]),
    [[String(500n * XNA), '0', false, false], [String(500n * XNA), String(500n * XNA), true, true]]);
  assert.deepEqual(scans[1], scan);
  assert.deepEqual(reply.journal.operations.map(o => [o.action, o.outcome]), [['deposit', 'confirmed']]);
  assert.equal(scan.notes[0].cm.length, 64); assert.equal('note' in scan.notes[0] || 'path' in scan.notes[0], false, 'no private data leaves the worker');

  // Transfer 200 XNA to account B of the C7 vectors; the change stays with the wallet.
  const vectors = JSON.parse(readFileSync(new URL('./fixtures/c7-vectors.json', import.meta.url)));
  const b = vectors.accounts.find(x => x.name === 'B');
  const B = sdk.C7WalletIdentity.fromRoot({ root: Buffer.from(b.R, 'hex'), family: b.family, account: b.account, domain: fixture.domain, assetId: fixture.assetId, network: 'testnet' });
  // With its Poseidon work (NIP-028) a T2 transaction needs 0.1402 XNA at the
  // minimum relay fee: 0.1 XNA is refused before anything is reserved or proven.
  const transfer = { action: 'transfer', note: scan.notes[0].cm, recipients: [{ recipient: B.addressAt(0, 0), amountAtomic: String(200n * XNA) }] };
  await assert.rejects(client.prepare({ ...transfer, fee: String(fee) }), /does not cover the network fee of this T2 transaction/);
  assert.equal((await client.scan()).journal.operations.length, 1);
  const sent = await client.prepare({ ...transfer, fee: String(transferFee) });
  assert.equal(sent.transaction.form, 'T2'); assert.equal(sent.transaction.funding, null);
  await assert.rejects(client.recordSigned(sent.operationId, signFunding(sent.transaction.raw, 0)), /changed private intent/);
  await client.recordSigned(sent.operationId, sent.transaction.raw);
  chain.mine({ raws: [sent.transaction.raw] }); chain.mine();
  const after = await client.scan();
  assert.equal(after.scan.result.balanceAtomic, String(300n * XNA - transferFee));
  assert.deepEqual(after.journal.operations.map(o => o.outcome), ['confirmed', 'confirmed']);
  const theirs = await sdk.scanC7Pool({ rpc: chain.rpc, deployment, identity: B, strategy: 'spent-index' });
  assert.equal(theirs.balanceAtomic, String(200n * XNA));

  // The encrypted journal reopens in a new worker from the same store.
  const backup = await client.backup();
  assert.equal(backup.type, 'neurai-c6-private-journal-v1');
  client.terminate();
  const again = connect(chain, store);
  await again.client.derive({ family: 'legacy', mnemonic: nzk.mnemonic, passphrase: nzk.passphrase });
  const reopened = await again.client.openJournal();
  assert.equal(reopened.journal.operations.length, 2);
  const next = (await again.client.newAddress()).addresses;
  assert.match(next.addresses.current.address, /^tnzk1/); assert.equal(next.addresses.issued, 1);
  again.client.terminate();

  // A worker that is told where the sealed chunks of the history are reads them from there: the node lists them.
  // The state parts come in order, and the records parts newest first.
  chain.history = 'current'; chain.chunks = { rows: 1, confirmations: 2 };
  const found = chain.sealed().found, file = name => name + '.bin';
  const chunkFiles = new Map(found.flatMap(c => [[file(c.stateHash), c.state], [file(c.recordsHash), c.records]]));
  const fetchChunk = names => async name => { names.push(name); return { ok: chunkFiles.has(name), arrayBuffer: async () => Uint8Array.from(chunkFiles.get(name)).buffer }; };
  const mirror = async (names, birthHeight) => {
    const mirrored = connect(chain, memoryStore(), { fetchChunk: fetchChunk(names) });
    await mirrored.client.derive({ family: 'legacy', mnemonic: nzk.mnemonic, passphrase: nzk.passphrase, birthHeight });
    chain.chunkCalls = [];
    try { return (await mirrored.client.scan()).scan.result; } finally { mirrored.client.terminate(); }
  };
  let names = [], mirrored = await mirror(names);
  assert.equal(mirrored.balanceAtomic, after.scan.result.balanceAtomic);
  assert.equal(found.length, 2); assert.deepEqual(names, [found[0].stateHash, found[1].stateHash, found[1].recordsHash, found[0].recordsHash].map(file));
  assert.deepEqual(chain.chunkCalls, [['getprivacypoolchunks', 0]]);
  assert.deepEqual([mirrored.status.detectionComplete, mirrored.status.detectedFrom], [true, deployment.anchor.height]);
  // A wallet made after the deposit does not look for its notes before: the chunk of the deposit is not read.
  const born = found[1].first.height;
  mirrored = await mirror(names = [], born);
  assert.equal(mirrored.balanceAtomic, after.scan.result.balanceAtomic);
  assert.deepEqual(names, [found[0].stateHash, found[1].stateHash, found[1].recordsHash].map(file));
  assert.deepEqual([mirrored.status.detectionComplete, mirrored.status.detectedFrom], [true, born]);
  await assert.rejects(mirror([], -1), /birth height/);

  // A history created for words the application made keeps their birth block: the same chunk is skipped, and so it is
  // after the history is restored from its encrypted backup. A birth block that is not the chain's is not trusted.
  const withBirth = async (names, open) => {
    const w = connect(chain, memoryStore(), { fetchChunk: fetchChunk(names) });
    await w.client.derive({ family: 'legacy', mnemonic: nzk.mnemonic, passphrase: nzk.passphrase });
    await w.client.openJournal(open);
    names.length = 0;
    try { return { scan: (await w.client.scan()).scan.result, backup: await w.client.backup() }; } finally { w.client.terminate(); }
  };
  const birth = await sdk.c7WalletBirth(chain.rpc, { margin: (await chain.rpc('getblockcount', [])) - born });
  assert.deepEqual(birth, { height: born, hash: await chain.rpc('getblockhash', [born]) });
  const skipped = [found[0].stateHash, found[1].stateHash, found[1].recordsHash].map(file), every = [...skipped, file(found[0].recordsHash)];
  const made = await withBirth(names = [], { create: true, birth });
  assert.deepEqual(names, skipped); assert.deepEqual([made.scan.status.detectedFrom, made.scan.balanceAtomic], [born, after.scan.result.balanceAtomic]);
  const restored = await withBirth(names = [], { backup: made.backup });
  assert.deepEqual(names, skipped); assert.equal(restored.scan.status.detectedFrom, born);
  const foreign = await withBirth(names = [], { create: true, birth: { height: born, hash: '00'.repeat(32) } });
  assert.deepEqual(names, every); assert.equal(foreign.scan.status.detectedFrom, deployment.anchor.height);
  const imported = await withBirth(names = [], { create: true });
  assert.deepEqual(names, every); assert.equal(imported.scan.status.detectedFrom, deployment.anchor.height);
  await assert.rejects(withBirth([], { create: true, birth: { height: -1, hash: birth.hash } }), /birth block/);
  assert.equal(sdk.C7_BIRTH_MARGIN, 10);
  // «Search from the start»: the history and the session forget the birth block, the next scan tests the older chunk,
  // only it, and the backup no longer carries the birth.
  const searched = connect(chain, memoryStore(), { fetchChunk: fetchChunk(names = []) });
  try {
    await searched.client.derive({ family: 'legacy', mnemonic: nzk.mnemonic, passphrase: nzk.passphrase, birthHeight: born });
    await searched.client.openJournal({ create: true, birth });
    assert.equal((await searched.client.scan()).scan.result.status.detectedFrom, born);
    names.length = 0;
    await searched.client.forgetBirth();
    const whole = (await searched.client.scan()).scan.result;
    assert.deepEqual(names, [file(found[0].recordsHash)]);
    assert.deepEqual([whole.status.detectionComplete, whole.status.detectedFrom, whole.balanceAtomic], [true, deployment.anchor.height, after.scan.result.balanceAtomic]);
    const plain = await withBirth(names = [], { backup: await searched.client.backup() });
    assert.deepEqual(names, every); assert.equal(plain.scan.status.detectedFrom, deployment.anchor.height);
  } finally { searched.client.terminate(); }
  // What a first synchronisation downloads, for a warning over mobile data: every state part, and the records parts
  // from the birth on. A node without sealed chunks gives no estimate.
  const [state, records] = [sdk.C7_CHUNK_STATE_BYTES, sdk.C7_CHUNK_RECORDS_BYTES];
  assert.deepEqual(await sdk.c7PoolDownloadEstimate(chain.rpc, deployment), { chunks: 2, bytes: 2 * state + 2 * records });
  assert.deepEqual(await sdk.c7PoolDownloadEstimate(chain.rpc, deployment, { birthHeight: born }), { chunks: 2, bytes: 2 * state + records });
  assert.equal(await sdk.c7PoolDownloadEstimate(new C7Chain({ deployment, manifest }).rpc, deployment), null);
  await assert.rejects(sdk.c7PoolDownloadEstimate(chain.rpc, deployment, { birthHeight: -1 }), /options/);

  // Restored words with little time for older notes: a scan tests the newest chunk and stops, its note can be paid
  // while the older chunk is still untested, the payment tests nothing, and the next scan finishes the search.
  mock.timers.enable({ apis: ['Date'], now: 1e12 });
  const sliced = connect(chain, memoryStore(), { fetchChunk: async name => { if (name === file(found[1].recordsHash)) mock.timers.tick(6000); return fetchChunk(names)(name); } });
  try {
    await sliced.client.derive({ family: 'legacy', mnemonic: nzk.mnemonic, passphrase: nzk.passphrase });
    await sliced.client.openJournal({ create: true });
    await assert.rejects(sliced.client.scan({ detectionBudgetMs: -1 }), /detection budget/);
    names = [];
    const partial = (await sliced.client.scan({ detectionBudgetMs: 5000 })).scan.result;
    assert.deepEqual(names, [found[0].stateHash, found[1].stateHash, found[1].recordsHash].map(file));
    assert.deepEqual([partial.status.detectionComplete, partial.status.readyToPay, partial.balanceAtomic], [false, true, after.scan.result.balanceAtomic]);
    names.length = 0;
    const paid = await sliced.client.prepare({ action: 'withdraw', note: partial.notes[0].cm, amountAtomic: String(100n * XNA), fee: String(transferFee), payoutScript: '76a914' + '44'.repeat(20) + '88ac' });
    assert.equal(paid.transaction.form, 'W_partial_change'); assert.deepEqual(names, []);
    const whole = (await sliced.client.scan()).scan.result;
    assert.deepEqual(names, [file(found[0].recordsHash)]);
    assert.deepEqual([whole.status.detectionComplete, whole.status.detectedFrom], [true, deployment.anchor.height]);
  } finally { sliced.client.terminate(); mock.timers.reset(); }
});
