/** C7 XNA TEST scanning from an application-pinned birth and a trusted fully validating archival RPC. This is not SPV
 * or a replacement for consensus.
 *
 * The state of the pool is kept by parts (c7-pool-state.js) in the application's store (c7-pool-store.js): a wallet
 * reads the history of the pool once and, after that, only what happened since its last scan. The history comes,
 * from the most to the least preferred, from:
 *   - sealed chunks (getprivacypoolchunks, c7-compact-v2): state parts, checked against the hashes the node lists,
 *     from any server or from the node;
 *   - compact rows (getprivacypoolupdates with {"format": "compact"}) for the rest;
 *   - the transactions themselves, in pages (getprivacypoolupdates), by the spent index or by block replay.
 * A wallet whose node serves no chunks seals the same state parts itself.
 *
 * What a scan binds to the chain: the transaction of the last transition opens the state, its output must be unspent,
 * and the roots and counts computed from the parts must be those of that opening. The values of the nullifiers are
 * bound when the nullifier tree is built and its root is the one of that opening ("spends verified"). Never publish a
 * balance on failure.
 */
import { sha256 } from '@noble/hashes/sha2.js';
import { decodeField, poseidonBytes } from './poseidon.js';
import { decodeC7Publication } from './c7-publication.js';
import { C7_PROFILE, c7CompactRecord } from './c7.js';
import { readC7RawTransaction } from './c7-raw-transaction.js';
import { validateC7Deployment, c7Intent } from './c7-deployment.js';
import { C7_COMPACT_FORMAT, C7_COMPACT_FORMAT_V1, C7_POOL_FORMS, C7_MAX_ROW_BYTES, C7RowColumns, decodeC7CompactRow, decodeC7RecordsPart,
  encodeC7StatePart, encodeC7ChunkIndex, encodeC7Caps, encodeC7TailPiece, c7CheckDescriptor, c7Sha256Hex, c7HexOf, c7BytesOf, popcount } from './c7-pool-format.js';
import { C7AppendTree, C7Values, C7_SUBTREE_LEAVES } from './c7-pool-tree.js';
import { C7PoolState, C7StatePart, c7OpeningCounts, C7_SETTLED_CONFIRMATIONS, C7_LEVELS_EVERY } from './c7-pool-state.js';
import { C7PoolStore } from './c7-pool-store.js';

export { C7_COMPACT_FORMAT, decodeC7CompactRow } from './c7-pool-format.js';

const hex = c7HexOf;
function demand(ok, why) { if (!ok) throw Error('C7 scan: ' + why); }
/** What was kept of the pool and what the node gives now disagree, and only one of them is wrong. */
function agree(ok, why) { if (!ok) throw Object.assign(Error('C7 scan: ' + why), { code: 'C7_KEPT_MISMATCH' }); }
/** The chain moved on or changed while it was read: scanC7Pool reads it again from the new tip. */
const moved = () => Object.assign(Error('C7 scan: chain changed during scan; retry'), { code: 'C7_CHAIN_MOVED' });
function unhex(s) { demand(typeof s === 'string' && /^(?:[0-9a-f]{2})*$/.test(s), 'canonical hex'); return c7BytesOf(s); }
function concat(...parts) { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; }
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const isHash = v => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);
const ZERO_HASH = '00'.repeat(32);
function compactSize(n) { if (n < 253) return Uint8Array.of(n); return Uint8Array.of(253, n & 255, n >> 8); }
function tagged(tag, value) { const t = sha256(new TextEncoder().encode(tag)); return sha256(concat(t, t, value)); }
function control(script, raw, C) {
  const path = unhex(raw); demand(path[0] === 1 && path.length >= 1 && (path.length - 1) % 32 === 0 && path.length <= 1 + 32 * 128, 'MAST control shape');
  const bytes = unhex(script); let root = tagged('NeuraiAuthLeaf', concat(Uint8Array.of(1), compactSize(bytes.length), bytes));
  for (let at = 1; at < path.length; at += 32) { const other = path.slice(at, at + 32); root = tagged('NeuraiAuthBranch', hex(root) < hex(other) ? concat(root, other) : concat(other, root)); }
  demand(hex(tagged('NeuraiAuthScript', concat(Uint8Array.of(4, 0), root))) === C, 'MAST commitment');
}
/** The node's pool_id for a birth outpoint (getprivacypoolupdates cursors): double SHA-256 of the transport tag, the
 * genesis and the birth outpoint. */
export function c7PoolTransportId(genesis, outpoint) {
  demand(/^[0-9a-f]{64}$/.test(genesis) && /^[0-9a-f]{64}:\d{1,10}$/.test(outpoint), 'pool transport id inputs');
  const [txid, vout] = outpoint.split(':'), tag = new TextEncoder().encode('Neurai/privacy-pool/transport/v1'), n = Number(vout);
  demand(n <= 0xffffffff, 'pool transport id inputs');
  const body = concat(Uint8Array.of(tag.length), tag, unhex(genesis).reverse(), unhex(txid).reverse(), Uint8Array.of(n & 255, (n >>> 8) & 255, (n >>> 16) & 255, n >>> 24));
  return hex(sha256(sha256(body)).reverse());
}

/** Largest chunk part that c7PoolChunkFiles reads: a records part of 1024 rows of the longest form takes 500 kB. */
export const MAX_C7_POOL_CHUNK_BYTES = 1048576;
/** A `chunkSource` for scanC7Pool that reads the files contrib/privacypool/export_chunks.py writes: `<hash>.bin`
 * under `baseUrl`, or whatever `fetchChunk(name)` answers. A file that is missing or too long is no part, and the
 * scanner asks the node for it. */
export function c7PoolChunkFiles({ baseUrl, fetchChunk, maxBytes = MAX_C7_POOL_CHUNK_BYTES } = {}) {
  demand(typeof fetchChunk === 'function' || typeof baseUrl === 'string', 'chunk files location');
  demand(Number.isSafeInteger(maxBytes) && maxBytes > 0, 'chunk files limit');
  const get = fetchChunk ?? (name => fetch(new URL(name, baseUrl)));
  return async ({ hash: name }) => {
    const response = await get(name + '.bin');
    if (!response?.ok) return null;
    if (!response.body?.getReader) { const whole = new Uint8Array(await response.arrayBuffer()); return whole.length <= maxBytes ? whole : null; }
    const reader = response.body.getReader(), parts = [];
    let size = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if ((size += value.length) > maxBytes) { await reader.cancel(); return null; }
      parts.push(value);
    }
    return concat(...parts);
  };
}

const BURN = { mainnet: 'NbURNXXXXXXXXXXXXXXXXXXXXXXXT65Gdr', testnet: 'tBURNXXXXXXXXXXXXXXXXXXXXXXXVZLroy', regtest: 'tBURNXXXXXXXXXXXXXXXXXXXXXXXVZLroy' };
/** C7 verifiable birth: the birth spends the UNIQUE emission and sends the owner token NAME! to the network's global
 * burn address. */
function checkC7Birth(tx, d, network) {
  demand(/^[0-9a-f]{64}:\d{1,10}$/.test(d.emission), 'C7 emission');
  const [txid, vout] = d.emission.split(':');
  demand(tx.vin?.some(i => i.txid === txid && i.vout === Number(vout)), 'C7 birth must spend the emission');
  const identity = tx.vout?.[0]?.scriptPubKey?.asset?.name;
  demand(typeof identity === 'string' && identity.includes('#'), 'C7 birth state carries the identity');
  const owner = identity.slice(0, identity.indexOf('#')) + '!';
  demand(tx.vout.some(o => o.scriptPubKey?.asset?.name === owner && JSON.stringify(o.scriptPubKey?.addresses) === JSON.stringify([BURN[network]])), 'C7 birth must burn ' + owner);
}
/** What the transaction of a transition says: form, openings before and after, values, records and root index. */
function statement(tx, d) {
  const w = tx.inputs[0]?.witness; demand(w?.[0] === '10', 'NoAuth MAST witness');
  const leaf = d.leaves.find(l => l.script === w.at(-2)); demand(leaf && w.length === leaf.args.length + 3, 'leaf/witness layout');
  control(leaf.script, w.at(-1), d.commitment);
  const args = Object.fromEntries(leaf.args.map((name, i) => [name, w[i + 1]]));
  const raw = unhex([0, 1, 2, 3, 4].map(i => args['tree' + i]).join(''));
  const form = leaf.form, join = form === 'J2', deposit = form.startsWith('D');
  const count = deposit || join || form === 'W_partial_change' ? 1 : /^T[1-3]$/.test(form) ? Number(form[1]) : 0;
  const length = join ? 9824 : 324 + 32 * count + 3144 * count + 1024 * Number(count > 0) + (deposit ? 0 : 3148);
  demand(raw.length === length && raw[0] === (join ? 3 : 2) && raw[1] === C7_POOL_FORMS.indexOf(form), 'transcript profile/form/length');
  const old = hex(raw.slice(2, 147)), next = hex(raw.slice(147, 292));
  const nfs = deposit ? [] : [raw.slice(292, 324), ...(join ? [raw.slice(324, 356)] : [])];
  demand(nfs.every(v => decodeField(v) !== 0n) && new Set(nfs.map(hex)).size === nfs.length, 'distinct nonzero nullifiers');
  let cms = [], records = [];
  if (count) {
    const blob = unhex(args.chunk1 + args.chunk2);
    if (join) {
      // 03 01 || nf0 || nf1 || cm || one 230-byte record || zero padding
      demand(blob.length === 4096 && blob[0] === 3 && blob[1] === 1 && blob[98] === 2 && blob.slice(328).every(v => v === 0), 'J2 publication');
      demand(nfs.every((nf, i) => same(nf, blob.slice(2 + 32 * i, 34 + 32 * i))), 'J2 publication nullifiers');
      cms = [blob.slice(66, 98)]; records = [blob.slice(98, 328)];
    } else {
      const parsed = decodeC7Publication(deposit ? 'D0' : form === 'W_partial_change' ? 'T1' : form, blob);
      cms = parsed.cms; records = parsed.records; demand(deposit || same(parsed.nf, nfs[0]), 'publication nullifier');
    }
    const offset = join ? 356 : 324;
    demand(cms.every((cm, i) => decodeField(cm) !== 0n && same(cm, raw.slice(offset + 32 * i, offset + 32 * (i + 1)))), 'publication commitment');
  }
  const rootIndex = deposit ? null : new DataView(raw.buffer, raw.byteOffset, raw.byteLength).getUint32(join ? 388 : 324 + 32 * count, true);
  return { form, old, next, cms, records, nfs, rootIndex, transcript: hex(raw), root: deposit ? null : unhex(args.R) };
}

/* --- The head: what a wallet keeps of a pool besides the immutable parts and pages. --- */
const SEAL = 150, SIZE = 1024, MAX_PIECES = 8, MAX_GARBAGE = 256, SUB = C7_SUBTREE_LEAVES;
const frontierOut = f => ({ count: f.count, ommers: f.ommers.map(hex) });
function frontierIn(j) {
  demand(j && Number.isSafeInteger(j.count) && j.count >= 0 && j.count < 2 ** 32 && Array.isArray(j.ommers) && j.ommers.length === popcount(j.count) && j.ommers.every(isHash), 'saved frontier');
  return { count: j.count, ommers: j.ommers.map(o => c7BytesOf(o, 32)) };
}
const countsOk = c => !!c && ['notes', 'nfs', 'seen', 'history'].every(k => Number.isSafeInteger(c[k]) && c[k] >= 0 && c[k] < 2 ** 32) && (c.mode === 0 || c.mode === 1);
const blockOk = b => !!b && Number.isSafeInteger(b.height) && b.height >= 0 && isHash(b.hash);
const pointOk = p => typeof p === 'string' && /^[0-9a-f]{64}:\d{1,10}$/.test(p);
const noteOut = n => ({ position: n.position, sequence: n.sequence, height: n.height, txid: n.txid, block: n.block, cm: hex(n.cm), note: hex(n.note), nf: hex(n.nf),
  amountAtomic: n.amountAtomic, address: n.address, spent: n.spent });
function noteIn(j) {
  demand(j && Number.isSafeInteger(j.position) && j.position >= 0 && Number.isSafeInteger(j.sequence) && j.sequence >= 1 && (j.height === null || Number.isSafeInteger(j.height)) &&
    (j.txid === null || isHash(j.txid)) && (j.block === null || isHash(j.block)) && isHash(j.cm) && isHash(j.nf) && typeof j.note === 'string' && /^(?:[0-9a-f]{2})+$/.test(j.note) &&
    /^[1-9][0-9]*$/.test(j.amountAtomic) && j.address && Number.isSafeInteger(j.address.chain) && Number.isSafeInteger(j.address.index) &&
    (j.spent === null || (Number.isSafeInteger(j.spent.sequence) && j.spent.sequence > j.sequence && (j.spent.txid === null || isHash(j.spent.txid)))), 'saved note');
  return { ...j, cm: c7BytesOf(j.cm, 32), nf: c7BytesOf(j.nf, 32), note: c7BytesOf(j.note), address: { chain: j.address.chain, index: j.address.index } };
}
function readHead(h, poolId) {
  demand(h.version === 1 && h.pool === poolId && (h.size === null || (Number.isSafeInteger(h.size) && h.size >= 1 && h.size <= 65536)), 'saved pool');
  const s = h.sealed, e = h.end;
  demand(s && Number.isSafeInteger(s.chunks) && s.chunks >= 0 && (s.chunks === 0 || h.size !== null) && countsOk(s.counts) && (s.chunks === 0) === (h.index === null) && (h.index === null || isHash(h.index)) && (h.caps === null || isHash(h.caps)), 'saved sealed point');
  demand(s.point === null || (blockOk(s.point.block) && (s.point.point === null || pointOk(s.point.point))), 'saved sealed block');
  demand(Array.isArray(h.pieces) && h.pieces.length <= 64 && h.pieces.every(p => isHash(p.name) && Number.isSafeInteger(p.count) && p.count >= 1), 'saved tail');
  demand(e && countsOk(e.counts) && (e.point === null || pointOk(e.point)) && (e.block === null || blockOk(e.block)) && Array.isArray(e.publications) && e.publications.length <= 3 &&
    (e.sealAt === null || Number.isSafeInteger(e.sealAt)), 'saved end');
  for (const p of e.publications) demand(Number.isSafeInteger(p.height) && Number.isSafeInteger(p.notes) && Number.isSafeInteger(p.history) && isHash(p.root), 'saved publication');
  demand(h.bound === null || (typeof h.bound.opening === 'string' && h.bound.opening.length === 290 && typeof h.bound.stateScript === 'string' &&
    (h.bound.reserve === null || (/^[0-9]+$/.test(h.bound.reserve.atomic) && typeof h.bound.reserve.script === 'string' && pointOk(h.bound.reserve.point)))), 'saved state');
  demand(h.detection && Array.isArray(h.detection.chunks) && h.detection.chunks.every(r => Array.isArray(r) && r.length === 2 && Number.isSafeInteger(r[0]) && r[1] >= r[0]), 'saved detection');
  demand(Array.isArray(h.notes) && Array.isArray(h.garbage) && h.garbage.every(isHash), 'saved notes');
  demand(h.capsCounts && Number.isSafeInteger(h.capsCounts.notes) && Number.isSafeInteger(h.capsCounts.history), 'saved subtree roots');
  demand(Array.isArray(h.levels) && h.levels.length <= 2 && h.levels.every(s => s && Number.isSafeInteger(s.sequence) && s.sequence >= 0 &&
    [s.nfs, s.seen].every(names => Array.isArray(names) && names.length >= 1 && names.length <= 32768 && names.every(isHash))), 'saved levels');
  const st = h.detection.status;
  demand(st == null || (typeof st.complete === 'boolean' && Number.isSafeInteger(st.from) && (st.birth === null || Number.isSafeInteger(st.birth)) && Number.isSafeInteger(st.chunks)), 'saved detection status');
  return { ...h, detection: { chunks: h.detection.chunks, status: st ?? null }, notes: h.notes.map(noteIn), sealedFrontiers: { notes: frontierIn(s.notes), history: frontierIn(s.history) }, endFrontiers: { notes: frontierIn(e.notes), history: frontierIn(e.history) } };
}

/** Sets of chunk indexes as sorted, disjoint ranges [first, last]. */
const ranges = {
  has: (list, k) => list.some(([a, b]) => k >= a && k <= b),
  add(list, k) { if (ranges.has(list, k)) return list; const out = [...list, [k, k]].sort((x, y) => x[0] - y[0]), merged = [];
    for (const r of out) { const last = merged.at(-1); if (last && r[0] <= last[1] + 1) last[1] = Math.max(last[1], r[1]); else merged.push([...r]); } return merged; },
  below: (list, k) => list.flatMap(([a, b]) => a >= k ? [] : [[a, Math.min(b, k - 1)]]),
};

/** One scan. Retried by scanC7Pool when another tab publishes first. */
async function syncPool(o) {
  const { rpc, deployment, identity, reserved = [], signal, onProgress, onState, strategy, checkpointStore, chunkSource, historyPageLimit = 20, rowsPageLimit = 1000,
    fallback = false, birthHeight = null, detectionBudgetMs = Infinity, until = 'ready', viewTags } = o;
  const d = validateC7Deployment(deployment);
  demand(Number.isSafeInteger(historyPageLimit) && historyPageLimit >= 1 && historyPageLimit <= 1000, 'history page limit');
  demand(Number.isSafeInteger(rowsPageLimit) && rowsPageLimit >= 1 && rowsPageLimit <= 1000, 'rows page limit');
  demand(chunkSource === undefined || typeof chunkSource === 'function', 'chunk source');
  demand(birthHeight === null || (Number.isSafeInteger(birthHeight) && birthHeight >= 0), 'birth height');
  demand(detectionBudgetMs === Infinity || (Number.isFinite(detectionBudgetMs) && detectionBudgetMs >= 0), 'detection budget');
  demand(until === 'ready' || until === 'provisional', 'scan goal');
  demand(viewTags === undefined || viewTags === null || typeof viewTags.matches === 'function', 'view tags');
  demand(o.pool === undefined || o.pool instanceof C7PoolState, 'pool state');
  // The size and confirmations of the chunks a wallet seals itself, as the node does; other values are for tests.
  const { sealRows = SIZE, sealConfirmations = SEAL, levelsEvery = C7_LEVELS_EVERY } = o;
  demand(Number.isSafeInteger(sealRows) && sealRows >= 1 && sealRows <= 65536 && Number.isSafeInteger(sealConfirmations) && sealConfirmations >= 1, 'sealing');
  demand(Number.isSafeInteger(levelsEvery) && levelsEvery >= 1, 'level sets');
  const check = () => { demand(!signal?.aborted, 'cancelled'); }; check(); identity.recipient();
  demand(identity.generation === 'c7', 'C7 pool needs a C7 wallet identity');
  const progress = p => onProgress?.(p);
  const capability = await rpc('getblockchaininfo'); demand(capability?.zk_portable_tree?.active_for_next_block === true, 'portable public-tree rules inactive');
  demand(await rpc('getblockhash', [0]) === d.genesis, 'wrong genesis');
  const height = await rpc('getblockcount'), tip = await rpc('getblockhash', [height]);
  demand(Number.isSafeInteger(height) && height >= d.anchor.height && isHash(tip), 'tip');
  const poolId = c7PoolTransportId(d.genesis, d.anchor.outpoint), [birthTxid, birthVout] = d.anchor.outpoint.split(':'), pool = { txid: birthTxid, vout: Number(birthVout) };
  // Blocks the result relies on, checked again at the end so that a chain that changed during the scan is not used.
  const anchors = new Map([[height, tip]]);
  const remember = (h, hash) => { if (anchors.has(h) && anchors.get(h) !== hash) throw moved(); anchors.set(h, hash); };
  const S = o.pool ?? new C7PoolState();
  const store = new C7PoolStore({ store: checkpointStore ?? S.memoryStore, identity, deployment: d, assertLive: check });
  S.attach(store.account + '|' + poolId, store); S.levelsEvery = levelsEvery;
  const initial = c7OpeningCounts(d.anchor.opening);
  demand(initial.notes === 0 && initial.history === 0 && same(initial.notesRoot, new C7AppendTree().root) && same(initial.historyRoot, new C7AppendTree().root), 'zero-note birth required');

  /* --- 1. What was kept. --- */
  let head = await store.readHead();
  if (head) { try { head = readHead(head, poolId); } catch { head = null; } }
  // The wallet's notes by position, the chunks whose records were tested, and pages to remove.
  const own = new Map(), ownByNf = new Map();
  let tested = [], garbage = [], indexChanged = false;
  // A kept state with a page missing or damaged is read again, and its pages go.
  let dropped = [];
  if (head && o.ignoreKept) { dropped = [...head.garbage, head.index, head.caps, ...head.pieces.map(p => p.name), ...head.levels.flatMap(s => [...s.nfs, ...s.seen])].filter(Boolean); head = null; }
  // Parts of sealed chunks read in this scan and not kept: a records part read early for detection.
  const fetched = new Map();
  // How far detection went in the last scan that published, for the next one to say before it runs.
  let detectionStatus = head?.detection?.status ?? null;
  const addOwn = n => { own.set(n.position, n); ownByNf.set(hex(n.nf), n); };
  function startFresh() {
    S.clear(); S.attach(store.account + '|' + poolId, store); S.cipher = store.cipher;
    S.sealedCounts = { notes: 0, nfs: initial.nfs, seen: initial.seen, history: 0, mode: initial.mode };
    S.nfs = initial.nfs; S.seen = initial.seen; S.mode = initial.mode;
    S.point = d.anchor.outpoint; S.pointBlock = { height: d.anchor.height, hash: d.anchor.hash };
    S.bound = { opening: d.anchor.opening, stateScript: d.anchor.script, reserve: null };
    S.capsCounts = { notes: 0, history: 0 };
  }
  if (!head) {
    demand(await rpc('getblockhash', [d.anchor.height]) === d.anchor.hash, 'birth reorganized');
    const birth = await rpc('getblock', [d.anchor.hash, 2]);
    demand(birth.hash === d.anchor.hash && birth.height === d.anchor.height && birth.tx?.find(tx => tx.txid === birthTxid)?.vout?.[0]?.scriptPubKey?.hex === d.anchor.script, 'birth UTXO');
    checkC7Birth(birth.tx.find(tx => tx.txid === birthTxid), d, identity.network);
    garbage = dropped;
    startFresh();
  } else {
    for (const n of head.notes) addOwn(n);
    tested = head.detection.chunks; garbage = head.garbage;
    if (S.cipher !== store.cipher) {
      // The store holds another version than this object: take the stored one. Indexed trees built in this session
      // are tried first all the same: the opening of the state says whether they still hold.
      const kept = { world: S.world, levelsPending: S.levelsPending };
      S.clear(); S.attach(store.account + '|' + poolId, store);
      S.world = kept.world; S.levelsPending = kept.levelsPending;
      S.levels = head.levels.map(s => ({ sequence: s.sequence, nfs: [...s.nfs], seen: [...s.seen] }));
      S.size = head.size; S.chunkCount = head.sealed.chunks; S.chunks = head.sealed.chunks ? null : []; S.indexName = head.index; S.capsName = head.caps;
      S.sealedCounts = head.sealed.counts; S.sealedFrontiers = head.sealedFrontiers; S.sealedPoint = head.sealed.point;
      S.pieces = head.pieces.map((p, i, all) => ({ name: p.name, count: p.count, first: S.sealedSequence + all.slice(0, i).reduce((n, q) => n + q.count, 0) }));
      S.tailRows = S.pieces.length ? null : []; S.fresh = [];
      const capsFrom = f => Math.floor(f.count / SUB);
      S.notes = new C7AppendTree(head.endFrontiers.notes, new C7Values(), capsFrom(head.endFrontiers.notes));
      S.history = new C7AppendTree(head.endFrontiers.history, new C7Values(), capsFrom(head.endFrontiers.history));
      const c = head.end.counts; S.nfs = c.nfs; S.seen = c.seen; S.mode = c.mode;
      demand(S.notes.count === c.notes && S.history.count === c.history, 'saved end counts');
      S.point = head.end.point; S.pointBlock = head.end.block;
      S.bound = head.bound; S.publications = head.end.publications.map(p => ({ ...p, root: c7BytesOf(p.root, 32) }));
      S.capsCounts = head.capsCounts; S.sealAt = head.end.sealAt;
      S.cipher = store.cipher;
    }
    // The pages a head lists as no longer named: removed after the head was written, or not yet.
    if (garbage.length && await store.removePages(garbage)) garbage = [];
  }
  S.capsCounts ??= { notes: 0, history: 0 };
  // A state part that the store lost is read again from where the scan reads them.
  S.fetchState = (k, name) => fetchPart(k, name, 'state');

  /* --- Private bookkeeping of the rows applied in this scan. --- */
  // Rows applied since the state last read from its transaction, and the last of them.
  let unsettled = 0, lastRow = null, lastRecords = null, needsBinding = !S.bound, changed = false;
  function forgetAfter(sequence) {
    for (const [position, n] of [...own]) if (n.sequence > sequence) { own.delete(position); ownByNf.delete(hex(n.nf)); }
    for (const n of own.values()) if (n.spent && n.spent.sequence > sequence) n.spent = null;
  }
  function notePublication(row, notes, index, root) {
    const list = S.publications, last = list.at(-1), entry = { height: row.height, notes, history: index, root };
    if (last && last.height === row.height) list[list.length - 1] = entry; else { list.push(entry); if (list.length > 3) list.shift(); }
  }
  /** Tests the records of a row against this wallet; found notes join the wallet's notes. */
  function detectRow(kept, records, firstPosition) {
    if (!records?.length) return;
    const entries = records.map((record, i) => ({ record, cm: kept.cms[i] }));
    const found = typeof identity.scanRecords === 'function' ? identity.scanRecords(entries) :
      entries.flatMap((e, position) => { const owned = identity.openRecord(e.record, e.cm); return owned ? [{ position, owned, address: owned.address }] : []; });
    for (const f of found) {
      const position = firstPosition + f.position;
      if (own.has(position)) continue;
      addOwn({ position, sequence: kept.sequence, height: kept.height, txid: kept.txid, block: kept.block, cm: f.owned.cm.slice(), note: f.owned.note.slice(), nf: f.owned.nf.slice(),
        amountAtomic: String(f.owned.amountAtomic), address: f.address ?? f.owned.address, spent: null });
      changed = true;
    }
  }
  function spendRow(kept) {
    for (const nf of kept.nfs) { const n = ownByNf.get(hex(nf)); if (n && !n.spent) { n.spent = { sequence: kept.sequence, txid: kept.txid ?? null }; changed = true; } }
  }
  /** Applies one row to the trees and the tail. `row` has form, rootIndex, nfs, cms, noteRoot (null in a v1 row or a
   * transaction: computed here), height, block and txid, and the records when they are to be tested. */
  function applyRow(row) {
    const f = C7_POOL_FORMS.indexOf(row.form);
    demand(f >= 0 && S.mode === Number(f !== 0), 'pool row mode');
    if (f >= 2) demand(row.rootIndex < S.history.count, 'historical root binding');
    const firstPosition = S.notes.count;
    for (const cm of row.cms) S.notes.append(cm);
    S.nfs += row.nfs.length; S.seen += row.cms.length;
    let root = null;
    if (row.cms.length) { root = row.noteRoot ?? S.notes.root; S.history.append(root); }
    S.mode = Number(f !== 7);
    const kept = { sequence: S.sequence + 1, height: row.height, block: row.block ?? null, txid: row.txid, form: row.form, rootIndex: row.rootIndex, nfs: row.nfs, cms: row.cms, noteRoot: root };
    S.fresh.push(kept);
    if (root) notePublication(kept, S.notes.count, S.history.count - 1, root);
    spendRow(kept);
    detectRow(kept, row.records, firstPosition);
    S.point = kept.txid + ':0'; S.pointBlock = { height: kept.height, hash: kept.block };
    lastRow = kept; lastRecords = row.records ?? null; changed = true;
    return kept;
  }
  /** Applies row `i` of a state part: values only, the records are tested from the records part. */
  function applyPartRow(columns, i, sequence) {
    const f = columns.forms[i];
    demand(S.mode === Number(f !== 0), 'pool row mode');
    if (f >= 2) demand(columns.rootIndexes[i] < S.history.count, 'historical root binding');
    const [c0, c1] = columns.cmsOf(i), [n0, n1] = columns.nfsOf(i);
    for (let c = c0; c < c1; c++) S.notes.append(columns.cms.subarray(32 * c, 32 * c + 32));
    S.nfs += n1 - n0; S.seen += c1 - c0;
    if (c1 > c0) { const r = columns.rootEnd[i] - 1; S.history.append(columns.roots.subarray(32 * r, 32 * r + 32)); }
    S.mode = Number(f !== 7);
    if (ownByNf.size) for (let n = n0; n < n1; n++) { const note = ownByNf.get(hex(columns.nfs.subarray(32 * n, 32 * n + 32))); if (note && !note.spent) note.spent = { sequence, txid: null }; }
  }

  /* --- 2. Is what was kept still in the chain? --- */
  async function cutTail(keep) {
    const tail = await S.loadTail();
    // The trees are taken from the end of the last piece that stays whole, and the rows after it are applied again.
    let at = 0, base = null;
    const pieces = [];
    for (const piece of S.pieces) { if (at + piece.count > keep) break; pieces.push(piece); at += piece.count; base = piece.end; }
    for (const piece of S.pieces.slice(pieces.length)) garbage.push(piece.name);
    const sc = S.sealedCounts, frontier = base ?? { notes: S.sealedFrontiers.notes, history: S.sealedFrontiers.history, nfs: sc.nfs, seen: sc.seen, mode: sc.mode };
    S.notes = new C7AppendTree(frontier.notes, new C7Values(), Math.floor(frontier.notes.count / SUB));
    S.history = new C7AppendTree(frontier.history, new C7Values(), Math.floor(frontier.history.count / SUB));
    S.nfs = frontier.nfs; S.seen = frontier.seen; S.mode = frontier.mode;
    S.pieces = pieces; S.tailRows = tail.slice(0, at); S.fresh = [];
    S.publications = [];
    let notes = S.sealedCounts.notes, history = S.sealedCounts.history;
    for (const row of S.tailRows) { notes += row.cms.length; if (row.noteRoot) notePublication(row, notes, history++, row.noteRoot); }
    for (const row of tail.slice(at, keep)) {
      for (const cm of row.cms) S.notes.append(cm);
      S.nfs += row.nfs.length; S.seen += row.cms.length;
      if (row.noteRoot) { S.history.append(row.noteRoot); notePublication(row, S.notes.count, S.history.count - 1, row.noteRoot); }
      S.mode = Number(row.form !== 'W_full_no_change');
      S.fresh.push(row);
    }
    const last = keep ? tail[keep - 1] : null;
    S.point = last ? last.txid + ':0' : S.sealedPoint?.point ?? (S.chunkCount ? null : d.anchor.outpoint);
    S.pointBlock = last ? { height: last.height, hash: last.block } : S.sealedPoint?.block ?? { height: d.anchor.height, hash: d.anchor.hash };
    S.bound = !last && !S.chunkCount ? { opening: d.anchor.opening, stateScript: d.anchor.script, reserve: null } : null;
    needsBinding = !!(last || S.chunkCount); lastRow = last; lastRecords = null;
    S.cutIndexed(S.sequence); S.capsCounts = { notes: -1, history: -1 }; S.sealAt = null;
    forgetAfter(S.sequence);
    changed = true;
  }
  async function cutChunks(k) {
    if (k === 0) { const keep = { garbage: [...garbage, ...S.pieces.map(p => p.name), ...(S.indexName ? [S.indexName] : []), ...(S.capsName ? [S.capsName] : []), ...S.dropIndexed(), ...S.dropped] };
      startFresh(); own.clear(); ownByNf.clear(); tested = []; detectionStatus = null; garbage = keep.garbage; indexChanged = true; changed = true; return; }
    detectionStatus = null;
    const chunks = await S.loadIndex(), start = chunks[k].start;
    await S.loadCaps();
    const caps = { notes: S.notes.subtreeRoots, history: S.history.subtreeRoots };
    for (const piece of S.pieces) garbage.push(piece.name);
    S.chunks = chunks.slice(0, k); S.chunkCount = k;
    for (const key of [...S.parts.keys()]) if (key >= k) S.parts.delete(key);
    S.sealedCounts = { notes: start.notes, nfs: start.nfs, seen: start.seen, history: start.history, mode: start.mode };
    S.pieces = []; S.tailRows = []; S.fresh = [];
    S.notes = await C7AppendTree.at(start.notes, caps.notes, (a, b) => S.leaves('notes', a, b));
    S.history = await C7AppendTree.at(start.history, caps.history, (a, b) => S.leaves('history', a, b));
    S.sealedFrontiers = { notes: S.notes.frontier, history: S.history.frontier };
    S.nfs = start.nfs; S.seen = start.seen; S.mode = start.mode;
    S.sealedPoint = { point: null, block: { height: chunks[k - 1].last_height, hash: chunks[k - 1].last_block } };
    S.point = null; S.pointBlock = S.sealedPoint.block; S.bound = null; S.publications = [];
    S.cutIndexed(k * S.size); needsBinding = true; lastRow = null; lastRecords = null; S.capsCounts = { notes: -1, history: -1 }; S.sealAt = null;
    tested = ranges.below(tested, k);
    forgetAfter(k * S.size);
    indexChanged = true; changed = true;
  }
  async function rewind() {
    demand(await rpc('getblockhash', [d.anchor.height]) === d.anchor.hash, 'birth reorganized');
    const sb = S.sealedPoint?.block;
    if (!S.chunkCount || (sb && sb.height <= height && await rpc('getblockhash', [sb.height]) === sb.hash)) {
      // A short reorganization: the tail is cut after the last kept block that is still in the chain.
      const tail = await S.loadTail(), known = [];
      tail.forEach((r, i) => { if (r.block && r.height <= height) known.push(i); });
      let lo = 0, hi = known.length;
      while (lo < hi) { const mid = (lo + hi) >>> 1, r = tail[known[mid]]; if (await rpc('getblockhash', [r.height]) === r.block) lo = mid + 1; else hi = mid; }
      let keep = 0;
      if (lo) { const last = tail[known[lo - 1]]; keep = known[lo - 1] + 1; while (keep < tail.length && tail[keep].height === last.height) tail[keep++].block = last.block; }
      progress({ phase: 'reorganized', kept: S.sealedSequence + keep, dropped: tail.length - keep });
      await cutTail(keep);
      return;
    }
    // A deep reorganization or another chain: the chunks are cut at the first whose last block left the chain.
    const chunks = await S.loadIndex();
    let lo = 0, hi = chunks.length;
    while (lo < hi) { const mid = (lo + hi) >>> 1, c = chunks[mid]; if (c.last_height <= height && await rpc('getblockhash', [c.last_height]) === c.last_block) lo = mid + 1; else hi = mid; }
    progress({ phase: 'reorganized', kept: lo * S.size, dropped: S.sequence - lo * S.size });
    await cutChunks(lo);
  }
  if (head) {
    const b = S.pointBlock ?? S.sealedPoint?.block;
    if (b && (b.height > height || await rpc('getblockhash', [b.height]) !== b.hash)) await rewind();
    else if (b) remember(b.height, b.hash);
  }

  /* --- 3. What happened since. --- */
  const cursorHere = () => ({ version: 1, pool_id: poolId, position: { txid: S.point.split(':')[0], vout: Number(S.point.split(':')[1]) }, sequence: S.sequence,
    anchor: { ...S.pointBlock }, snapshot: { height, hash: tip }, complete: false });
  const pageOf = (page, limit) => page && page.pool_id === poolId && page.genesis === d.genesis && page.commitment === d.commitment && page.snapshot?.height === height &&
    page.snapshot?.hash === tip && typeof page.has_more === 'boolean' && Array.isArray(page.updates) && page.updates.length <= limit;
  async function confirmLive(coin) {
    demand(Number.isSafeInteger(coin.confirmations) && coin.confirmations >= 1 && coin.scriptPubKey?.hex === S.bound.stateScript, 'indexed live state mismatch');
    const r = S.bound.reserve;
    if (r) {
      const [id, index] = r.point.split(':'), reserve = await rpc('gettxout', [id, Number(index), false]);
      demand(reserve && reserve.confirmations >= 1 && reserve.scriptPubKey?.hex === r.script, 'indexed live reserve mismatch');
    }
  }
  /** The end of the history the node gave: the state is unspent, or its spender confirmed after the captured tip. */
  async function confirmEnd(page) {
    demand(page.history_complete === true && page.continuation === 'matching_state' && page.current_state?.txid + ':' + page.current_state?.vout === S.point && page.current_state.script === S.bound.stateScript, 'pool history end');
    const [txid, index] = S.point.split(':'), coin = await rpc('gettxout', [txid, Number(index), false]);
    if (coin) await confirmLive(coin);
    else { const spent = await rpc('getspentinfo', [{ txid, index: Number(index) }]); demand(Number.isSafeInteger(spent?.height) && spent.height > height, 'pool history omitted a confirmed state spend'); }
  }
  /** The last transition read without its transaction: `last` from a row (tail) or a part, `txid` of its transaction. */
  async function lastTransition() {
    if (lastRow) return lastRow;
    return S.transition(S.sequence);
  }
  /** Binds the rows applied since the state last read from a transaction. The transaction of the current state is read
   * and checked: it must say what its row said, and the opening it commits to must have the counts and the roots of
   * the note tree and of the history tree that the rows built. The end of the scan then requires that state to be
   * the live one. The nullifiers are bound when the nullifier tree is built (spends verified). */
  async function settle() {
    const txid = S.point.split(':')[0], last = await lastTransition();
    const hexRaw = await rpc('getrawtransaction', [txid, false]), raw = readC7RawTransaction(hexRaw);
    demand(raw.txid === txid && raw.version === 3 && raw.locktime === 0 && raw.refs.length === 0 && raw.inputs.every(i => i.sequence === 0xffffffff), 'transaction binding/fixed fields');
    const parsed = statement(raw, d), after = c7OpeningCounts(parsed.next), out = raw.outputs[0]?.script;
    demand(out?.slice(0, -66) === d.anchor.script.slice(0, -66) && out.slice(-66, -2) === hex(poseidonBytes(unhex(parsed.next))), 'state chain binding');
    demand(parsed.form === last.form && parsed.rootIndex === last.rootIndex && parsed.nfs.map(hex).join() === last.nfs.map(hex).join() && parsed.cms.map(hex).join() === last.cms.map(hex).join() &&
      (!last.noteRoot || same(last.noteRoot, after.notesRoot)) && (last !== lastRow || !lastRecords || parsed.records.every((r, i) => same(c7CompactRecord(r), lastRecords[i]))), 'pool row disagrees with its transaction');
    demand(after.notes === S.notes.count && same(after.notesRoot, S.notes.root) && after.nfs === S.nfs && after.seen === S.seen && after.history === S.history.count &&
      same(after.historyRoot, S.history.root) && after.mode === S.mode, 'public tree counters/root');
    S.bound = { opening: parsed.next, stateScript: out, reserve: after.mode ? { atomic: raw.outputs[1].valueAtomic, script: raw.outputs[1].script, point: txid + ':1' } : null };
    unsettled = 0; needsBinding = false;
  }

  /** The chunks the node has sealed after the ones kept, or null when it serves none in this format. */
  async function listChunks() {
    let list;
    try { list = await rpc('getprivacypoolchunks', [pool, S.sealedSequence]); } catch { check(); return null; }
    if (list?.format !== C7_COMPACT_FORMAT) return null;
    const size = list.rows_per_chunk;
    // The list is made at the node's tip, which may be past the one this scan reads at.
    if (list.snapshot?.height !== height || list.snapshot?.hash !== tip) throw moved();
    demand(list.pool_id === poolId && Number.isSafeInteger(size) && size >= 1 && size <= 65536 && Number.isSafeInteger(list.sealed) && list.sealed >= 0 && Number.isSafeInteger(list.first) &&
      list.first >= 0 && Array.isArray(list.chunks) && list.chunks.length === Math.max(0, list.sealed - list.first) && Number.isSafeInteger(list.confirmations) && list.confirmations >= 1, 'pool chunks list');
    const descriptors = list.chunks.map((c, i) => c7CheckDescriptor(c, list.first + i));
    for (let i = 0; i < descriptors.length; i++) {
      const c = descriptors[i];
      demand(c.last_height <= height - list.confirmations + 1 && (i === 0 || c.first_height >= descriptors[i - 1].last_height), 'pool chunks heights');
    }
    return { size, sealed: list.sealed, first: list.first, descriptors, tail: list.tail_cursor ?? null };
  }
  /** One part of a sealed chunk, from the application's source or from the node, checked against its hash. Null
   * when neither serves it now; a part that comes is the one named, or the scan stops. */
  async function fetchPart(index, name, part) {
    let bytes = fetched.get(name) ?? null;
    if (bytes) return bytes;
    if (chunkSource) { try { bytes = await chunkSource({ index, hash: name, poolId, part }); } catch { bytes = null; } check(); if (!(bytes instanceof Uint8Array) || c7Sha256Hex(bytes) !== name) bytes = null; }
    if (!bytes) {
      let reply;
      try { reply = await rpc('getprivacypoolchunk', [pool, index, part]); } catch { check(); return null; }
      demand(reply && reply.index === index && reply.part === part && reply.hash === name && typeof reply.data === 'string' && reply.data.length <= 2 * MAX_C7_POOL_CHUNK_BYTES, 'pool chunk');
      bytes = unhex(reply.data); demand(c7Sha256Hex(bytes) === name, 'pool chunk hash');
    }
    return bytes;
  }
  /** The roots of the note tree and the history tree at the sealed point. */
  const sealedRoots = () => S.tailCount ? { notes: new C7AppendTree(S.sealedFrontiers.notes, new C7Values(), Math.floor(S.sealedFrontiers.notes.count / SUB)).root,
    history: new C7AppendTree(S.sealedFrontiers.history, new C7Values(), Math.floor(S.sealedFrontiers.history.count / SUB)).root } : { notes: S.notes.root, history: S.history.root };
  /** Takes chunk `desc.index`, the next one, with its state part: its rows already in the tail must be the same,
   * and the others are applied. The sealed point moves to its end. */
  async function incorporate(desc, bytes) {
    const k = desc.index, size = S.size, part = new C7StatePart(bytes), previous = k ? (await S.loadIndex())[k - 1].state : ZERO_HASH;
    demand(part.poolId === poolId && part.index === k && part.columns.count === size && (k > 0 || part.previous === previous), 'pool chunk header');
    // A chunk that follows another one than the one kept: what was kept or what the node serves is not this pool.
    agree(part.previous === previous, 'pool chunk header');
    // The opening of the chunk is the state before its first transition: ours there is the sealed point.
    const o = c7OpeningCounts(part.opening), sc = S.sealedCounts, roots = sealedRoots();
    agree(o.notes === sc.notes && o.nfs === sc.nfs && o.seen === sc.seen && o.history === sc.history && o.mode === sc.mode && same(o.notesRoot, roots.notes) && same(o.historyRoot, roots.history), 'pool chunk opening');
    const have = Math.min(S.tailCount, size), columns = part.columns;
    if (have) {
      const tail = await S.loadTail();
      for (let i = 0; i < have; i++) {
        const a = tail[i], b = columns.row(i);
        agree(a.form === b.form && a.rootIndex === b.rootIndex && a.nfs.map(hex).join() === b.nfs.map(hex).join() && a.cms.map(hex).join() === b.cms.map(hex).join() &&
          (!b.noteRoot || same(a.noteRoot, b.noteRoot)), 'pool chunk disagrees with the rows read before');
      }
    }
    for (let i = have; i < size; i++) applyPartRow(columns, i, k * size + i + 1);
    const start = { sequence: k * size, notes: sc.notes, nfs: sc.nfs, seen: sc.seen, history: sc.history, mode: sc.mode };
    const end = { notes: sc.notes + columns.cmCount, nfs: sc.nfs + columns.nfCount, seen: sc.seen + columns.cmCount, history: sc.history + columns.rootCount, mode: Number(columns.forms[size - 1] !== 7) };
    if (have === size) {
      // The tail goes on after the chunk: the sealed frontiers move by the values of the chunk.
      const notes = new C7AppendTree(S.sealedFrontiers.notes, new C7Values(), Math.floor(S.sealedFrontiers.notes.count / SUB));
      const history = new C7AppendTree(S.sealedFrontiers.history, new C7Values(), Math.floor(S.sealedFrontiers.history.count / SUB));
      for (let c = 0; c < columns.cmCount; c++) notes.append(columns.cms.subarray(32 * c, 32 * c + 32));
      for (let r = 0; r < columns.rootCount; r++) history.append(columns.roots.subarray(32 * r, 32 * r + 32));
      S.sealedFrontiers = { notes: notes.frontier, history: history.frontier };
      const tail = S.tail, last = tail[size - 1];
      S.sealedPoint = { point: last.txid + ':0', block: { height: last.height, hash: last.block ?? desc.last_block } };
      // The pieces go, and the rows after the chunk are written again as one piece: once per chunk.
      for (const piece of S.pieces) garbage.push(piece.name);
      S.pieces = []; S.tailRows = []; S.fresh = tail.slice(size);
      // Every row of the tail was tested when it was read.
      tested = ranges.add(tested, k);
    } else {
      S.sealedFrontiers = { notes: S.notes.frontier, history: S.history.frontier };
      for (const piece of S.pieces) garbage.push(piece.name);
      S.pieces = []; S.tailRows = []; S.fresh = [];
      S.sealedPoint = { point: null, block: { height: desc.last_height, hash: desc.last_block } };
      S.point = null; S.pointBlock = S.sealedPoint.block; lastRow = null; lastRecords = null; needsBinding = true; S.publications = [];
    }
    S.sealedCounts = end; S.sealAt = null;
    (await S.loadIndex()).push({ ...desc, start });
    S.chunkCount++;
    S.parts.set(k, part);
    await S.keepPart(desc.state, bytes);
    indexChanged = true; changed = true;
  }
  let listed = null;
  async function takeChunks(list) {
    // Chunks of another size are other chunks. Without any, the size is the node's.
    if (S.chunkCount && S.size !== list.size) await cutChunks(0);
    if (list.sealed < S.chunkCount) await cutChunks(list.sealed);
    if (!S.chunkCount) S.size = list.size;
    const fresh = list.descriptors.filter(c => c.index >= S.chunkCount), total = list.sealed;
    let lastPublish = Date.now(), taken = null;
    for (const desc of fresh) {
      check();
      demand(desc.index === S.chunkCount, 'pool chunks order');
      // State parts are shared by the accounts of the device: one that another account kept is not read again.
      const bytes = await S.readPart(desc.state) ?? await fetchPart(desc.index, desc.state, 'state');
      // A part that the node does not serve now: what follows comes as pages of rows.
      if (!bytes) break;
      try { await incorporate(desc, bytes); } catch (e) { if (e.code === 'C7_KEPT_MISMATCH') await drop(e); throw e; }
      taken = desc;
      progress({ phase: 'state', chunk: desc.index + 1, chunks: total, height: desc.last_height, target: height });
      // A long first reading publishes what it has, so that an interruption does not read it again.
      if (!S.tailCount && Date.now() - lastPublish > 5000 && checkpointStore) { await publish({ partial: true }); lastPublish = Date.now(); }
    }
    if (taken) remember(taken.last_height, taken.last_block);
    if (S.point === null && S.chunkCount) {
      const last = (await S.loadIndex())[S.chunkCount - 1];
      if (S.chunkCount === list.sealed) {
        // The node's cursor for the tail names the last sealed transition and its block.
        const t = list.tail;
        demand(t && t.sequence === S.sealedSequence && /^[0-9a-f]{64}$/.test(t.position?.txid) && t.position.vout === 0 && t.anchor?.height === last.last_height && t.anchor.hash === last.last_block, 'pool chunks cursor');
        S.point = t.position.txid + ':0';
      } else if (last.records) {
        // The chunks stopped before the last sealed one: the records part of the last taken names its last transition.
        // Without it the point is unknown, and the pool is read again from rows.
        const bytes = await fetchPart(last.index, last.records, 'records');
        if (bytes) {
          const rp = decodeC7RecordsPart(bytes);
          demand(rp.poolId === poolId && rp.index === last.index && rp.state === last.state && rp.count === S.size && rp.heights[rp.count - 1] === last.last_height, 'pool chunk records header');
          S.point = rp.txids[rp.count - 1] + ':0';
          fetched.set(last.records, bytes);
        }
      }
      if (S.point !== null) { S.pointBlock = { height: last.last_height, hash: last.last_block }; S.sealedPoint = { ...S.sealedPoint, point: S.point }; }
    }
    listed = list;
  }

  /** Compact rows after the current state, pinned to the captured tip: what a wallet reads of each transition, in 37
   * to 609 bytes where the transaction takes about 16.5 kB. Returns false when the node cannot serve them. */
  async function* compactRows() {
    let cursor = cursorHere(), served = false, last = S.pointBlock.height;
    for (;;) {
      check(); let page;
      try { page = await rpc('getprivacypoolupdates', [pool, cursor, rowsPageLimit, { format: 'compact' }]); }
      catch { check(); if (unsettled || needsBinding) await settle(); return false; }
      const format = page?.format;
      // A node from before the option rejects it. One that ignored it would answer with transactions.
      if (!served && format !== C7_COMPACT_FORMAT && format !== C7_COMPACT_FORMAT_V1) { if (unsettled || needsBinding) await settle(); return false; }
      served = true;
      demand(pageOf(page, rowsPageLimit) && (format === C7_COMPACT_FORMAT || format === C7_COMPACT_FORMAT_V1), 'pool rows page');
      for (const u of page.updates) {
        check();
        demand(u && u.sequence === S.sequence + 1 && isHash(u.txid) && Number.isSafeInteger(u.height) && u.height >= last && u.height <= height && typeof u.row === 'string' &&
          u.row.length <= 2 * C7_MAX_ROW_BYTES && (u.blockhash === undefined || isHash(u.blockhash)), 'pool rows update');
        last = u.height;
        const row = decodeC7CompactRow(unhex(u.row), format);
        yield { row: { ...row, height: u.height, txid: u.txid, block: u.blockhash ?? null } };
      }
      const next = page.next_cursor;
      if (page.updates.length) {
        // The cursor after a page names the state that its last row created and the block of that row.
        demand(next && next.sequence === S.sequence && next.position?.txid + ':' + next.position?.vout === S.point && next.anchor?.height === last && isHash(next.anchor.hash), 'pool rows cursor');
        if (lastRow.block) demand(lastRow.block === next.anchor.hash, 'pool rows block');
        lastRow.block = next.anchor.hash; S.pointBlock = { height: last, hash: next.anchor.hash };
        remember(last, next.anchor.hash);
        progress({ phase: 'rows', height: last, target: height, strategy: 'pool-rows' });
      }
      if (page.has_more) { demand(page.updates.length > 0, 'pool rows progress'); cursor = next; continue; }
      if (unsettled || needsBinding) await settle();
      await confirmEnd(page);
      return true;
    }
  }
  /** Pages of transactions of the state thread, pinned to the captured tip. Returns false when the node cannot serve
   * them; the spent-index walk then continues from the current state. Contradictory pages fail closed. */
  async function* historyPages() {
    let cursor = cursorHere(), options = [{ witness: false }], served = false;
    for (;;) {
      check(); let page;
      try { page = await rpc('getprivacypoolupdates', [pool, cursor, historyPageLimit, ...options]); }
      catch { check(); if (!served && options.length) { options = []; continue; } return false; }
      served = true;
      demand(pageOf(page, historyPageLimit), 'pool history page');
      for (const u of page.updates) {
        check();
        demand(u && u.sequence === S.sequence + 1 && u.input_index === 0 && u.spent?.txid + ':' + u.spent?.vout === S.point && u.state?.txid === u.txid && u.state?.vout === 0 &&
          isHash(u.txid) && isHash(u.blockhash) && Number.isSafeInteger(u.height) && u.height >= S.pointBlock.height && u.height <= height && typeof u.raw === 'string', 'pool history update');
        progress({ phase: 'rows', height: u.height, target: height, strategy: 'pool-history' });
        yield { tx: { txid: u.txid, vin: [{ txid: u.spent.txid, vout: u.spent.vout }] }, h: u.height, rawHex: u.raw, blockHash: u.blockhash };
      }
      if (page.has_more) { demand(page.updates.length > 0 && page.next_cursor, 'pool history progress'); cursor = page.next_cursor; continue; }
      if (needsBinding) await settle();
      await confirmEnd(page);
      return true;
    }
  }
  async function* blockReplay() {
    // The block of the current state may hold the transitions that follow it.
    const start = S.pointBlock.height;
    let previous = start > d.anchor.height ? await rpc('getblockhash', [start - 1]) : null;
    for (let h = start; h <= height; h++) {
      check(); const hash = await rpc('getblockhash', [h]), block = await rpc('getblock', [hash, 2]);
      demand(block.hash === hash && block.height === h && (previous === null || block.previousblockhash === previous) && Array.isArray(block.tx), 'active-chain continuity');
      for (const tx of block.tx) if (tx.vin?.some(i => i.txid + ':' + i.vout === S.point)) yield { tx, h, blockHash: hash };
      previous = hash; progress({ phase: 'rows', height: h, target: height, strategy: 'blocks' });
    }
    if (needsBinding) await settle();
    const [txid, index] = S.point.split(':'), coin = await rpc('gettxout', [txid, Number(index), false]);
    demand(coin, 'block replay ended at a spent state');
    await confirmLive(coin);
    return true;
  }
  async function* spentWalk() {
    const blocks = new Map();
    let last = S.pointBlock.height;
    for (;;) {
      check(); const [txid, index] = S.point.split(':'); let spent = null, failed = false;
      try { spent = await rpc('getspentinfo', [{ txid, index: Number(index) }]); } catch { check(); failed = true; }
      if (failed || spent === null || spent?.height === -1) {
        // Unspent outputs and a disabled spent index both produce RPC errors. Only an independently confirmed live
        // state permits ending the walk.
        let coin;
        try { coin = await rpc('gettxout', [txid, Number(index), false]); } catch { check(); throw Object.assign(Error('C7 scan: spent index unavailable; use block replay'), { code: 'C7_INDEX_UNAVAILABLE' }); }
        if (coin) { if (needsBinding) await settle(); await confirmLive(coin); return true; }
        throw Object.assign(Error('C7 scan: spent index unavailable for consumed state; use block replay'), { code: 'C7_INDEX_UNAVAILABLE' });
      }
      demand(spent && Number.isSafeInteger(spent.height) && spent.height >= last && spent.index === 0 && isHash(spent.txid), 'invalid spent index entry');
      // A coherent snapshot at the captured height: a later block is ordinary chain growth.
      if (spent.height > height) { demand(spent.height <= await rpc('getblockcount'), 'spent index height exceeds active tip'); if (needsBinding) await settle(); return true; }
      const h = spent.height, hash = await rpc('getblockhash', [h]);
      let block = blocks.get(hash);
      if (!block) { block = await rpc('getblock', [hash, 2]); blocks.set(hash, block); }
      demand(block.hash === hash && block.height === h && Array.isArray(block.tx), 'indexed block mismatch');
      const tx = block.tx.find(t => t.txid === spent.txid);
      demand(tx && tx.vin?.[0]?.txid + ':' + tx.vin?.[0]?.vout === S.point, 'spent index disagrees with confirmed transaction');
      progress({ phase: 'rows', height: h, target: height, strategy: 'spent-index' }); yield { tx, h, blockHash: hash }; last = h;
    }
  }
  /** Applies what a source yields: compact rows, bound together by settle(), or transactions, each checked with its
   * opening. Returns what the source returns. */
  async function consume(source) {
    for (;;) {
      const { value: step, done } = await source.next();
      if (done) return step;
      check();
      if (step.row) { applyRow(step.row); unsettled++; continue; }
      if (unsettled || needsBinding) await settle();
      const { tx, h, rawHex, blockHash } = step;
      demand(tx.vin[0].txid + ':' + tx.vin[0].vout === S.point, 'state must be input zero');
      const hexRaw = rawHex ?? await rpc('getrawtransaction', [tx.txid, false]), raw = readC7RawTransaction(hexRaw);
      demand(raw.txid === tx.txid && raw.inputs[0].txid + ':' + raw.inputs[0].vout === S.point && raw.version === 3 && raw.locktime === 0 && raw.refs.length === 0 && raw.inputs.every(i => i.sequence === 0xffffffff), 'transaction binding/fixed fields');
      const parsed = statement(raw, d), out = raw.outputs[0]?.script;
      demand(parsed.old === S.bound.opening && out?.slice(0, -66) === d.anchor.script.slice(0, -66) && out.slice(-66, -2) === hex(poseidonBytes(unhex(parsed.next))), 'state chain binding');
      if (parsed.rootIndex !== null) { demand(parsed.rootIndex < S.history.count, 'historical root binding'); demand(same(parsed.root, await S.leaves('history', parsed.rootIndex, parsed.rootIndex + 1)), 'historical root binding'); }
      const after = c7OpeningCounts(parsed.next);
      applyRow({ form: parsed.form, rootIndex: parsed.rootIndex, nfs: parsed.nfs, cms: parsed.cms, noteRoot: null, records: parsed.records, height: h, block: blockHash, txid: tx.txid });
      demand(after.notes === S.notes.count && same(after.notesRoot, S.notes.root) && after.nfs === S.nfs && after.seen === S.seen && after.history === S.history.count &&
        same(after.historyRoot, S.history.root) && after.mode === S.mode, 'public tree counters/root');
      S.bound = { opening: parsed.next, stateScript: out, reserve: after.mode ? { atomic: raw.outputs[1].valueAtomic, script: raw.outputs[1].script, point: tx.txid + ':1' } : null };
      S.point = tx.txid + ':0'; S.pointBlock = { height: h, hash: blockHash };
    }
  }

  /** Seals the chunks of the tail that a node without chunks would have sealed: the same state parts, with the
   * opening read from the transaction of the first transition of each. */
  async function sealTail() {
    const size = S.size ?? sealRows;
    // The tip from which the first rows of the tail have the confirmations of a chunk, when it was known.
    if (S.sealAt !== null && height < S.sealAt) return;
    while (S.tailCount >= size) {
      const tail = await S.loadTail(), rows = tail.slice(0, size), last = rows.at(-1);
      if (height - last.height + 1 < sealConfirmations) { if (S.sealAt !== last.height + sealConfirmations - 1) { S.sealAt = last.height + sealConfirmations - 1; changed = true; } break; }
      check();
      const first = rows[0], raw = readC7RawTransaction(await rpc('getrawtransaction', [first.txid, false])), parsed = statement(raw, d);
      demand(raw.txid === first.txid && parsed.form === first.form && parsed.nfs.map(hex).join() === first.nfs.map(hex).join() && parsed.cms.map(hex).join() === first.cms.map(hex).join(), 'pool row disagrees with its transaction');
      const columns = new C7RowColumns(rows.length), nfs = [], cms = [], roots = [];
      rows.forEach((r, i) => {
        columns.forms[i] = C7_POOL_FORMS.indexOf(r.form); columns.rootIndexes[i] = r.rootIndex ?? 0xffffffff;
        nfs.push(...r.nfs); cms.push(...r.cms); if (r.noteRoot) roots.push(r.noteRoot);
        columns.nfEnd[i] = nfs.length; columns.cmEnd[i] = cms.length; columns.rootEnd[i] = roots.length;
      });
      columns.nfs = concat(...nfs); columns.cms = concat(...cms); columns.roots = concat(...roots);
      const k = S.chunkCount, previous = k ? (await S.loadIndex())[k - 1].state : ZERO_HASH;
      const bytes = encodeC7StatePart({ poolId, index: k, previous, opening: unhex(parsed.old), columns });
      const blockHash = last.block ?? await rpc('getblockhash', [last.height]);
      const desc = { index: k, state: c7Sha256Hex(bytes), records: null, first_height: first.height, last_height: last.height, last_block: blockHash };
      S.size = size;
      await incorporate(desc, bytes);
      progress({ phase: 'sealed', chunk: k + 1 });
    }
  }

  // Sealed chunks first, then what follows them.
  const rowsFirst = strategy === 'pool-chunks' || strategy === 'pool-rows', pages = rowsFirst || strategy === 'pool-history';
  if (strategy === 'pool-chunks') {
    const list = await listChunks();
    if (list) await takeChunks(list);
    else if (!fallback) throw Object.assign(Error('C7 scan: pool chunks unavailable; read the pool rows'), { code: 'C7_CHUNKS_UNAVAILABLE' });
  }
  if (S.point === null) await cutChunks(0);
  let finished = false;
  if (rowsFirst) {
    finished = await consume(compactRows());
    if (!finished && !fallback) throw Object.assign(Error('C7 scan: pool rows unavailable; read the pool history'), { code: 'C7_ROWS_UNAVAILABLE' });
  }
  if (!finished && pages) {
    finished = await consume(historyPages());
    if (!finished && !fallback) throw Object.assign(Error('C7 scan: pool history unavailable; use the spent index'), { code: 'C7_HISTORY_UNAVAILABLE' });
  }
  if (!finished && strategy === 'blocks') finished = await consume(blockReplay());
  if (!finished) finished = await consume(spentWalk());
  demand(finished && S.bound && !unsettled && !needsBinding, 'pool state not bound');
  remember(S.pointBlock.height, S.pointBlock.hash);
  // A node that serves no chunks: the wallet seals the same ones.
  if (!listed) await sealTail();

  /** What was kept cannot be told apart from what is wrong: it is dropped, so that the pool is read again. */
  async function drop(e) {
    check();
    await cutChunks(0); await publish();
    // A state kept from before is read again at once; one made in this scan disagrees with what the node served.
    throw Object.assign(Error(e.message + (head ? '; the kept pool state was dropped and is read again' : '; the pool state read was dropped')), { code: 'C7_STATE_DROPPED', retry: !!head });
  }

  /* --- 4. Publish. --- */
  async function publish({ partial = false } = {}) {
    const pages = [];
    if (S.fresh.length && !partial) {
      // This session's rows become a piece; too many pieces are merged into one.
      const merge = S.pieces.length + 1 > MAX_PIECES, rows = merge ? await S.loadTail() : S.fresh, first = merge ? S.sealedSequence : S.sequence - S.fresh.length;
      const end = { notes: S.notes.frontier, history: S.history.frontier, nfs: S.nfs, seen: S.seen, mode: S.mode };
      const bytes = encodeC7TailPiece({ poolId, first, rows, end }), name = c7Sha256Hex(bytes);
      pages.push([name, bytes]);
      if (merge) { for (const p of S.pieces) garbage.push(p.name); S.pieces = []; S.tailRows = rows; }
      else if (S.tailRows) S.tailRows = [...S.tailRows, ...S.fresh];
      S.pieces.push({ name, first, count: rows.length, end });
      S.fresh = [];
    }
    if (indexChanged) {
      const chunks = await S.loadIndex(), old = S.indexName;
      if (chunks.length) { const bytes = encodeC7ChunkIndex({ poolId, size: S.size, chunks }), name = c7Sha256Hex(bytes); pages.push([name, bytes]); S.indexName = name; } else S.indexName = null;
      if (old && old !== S.indexName) garbage.push(old);
    }
    const capsCounts = { notes: Math.floor(S.notes.count / SUB), history: Math.floor(S.history.count / SUB) };
    if (capsCounts.notes !== S.capsCounts.notes || capsCounts.history !== S.capsCounts.history || (!S.capsName && (capsCounts.notes || capsCounts.history))) {
      await S.loadCaps();
      const old = S.capsName, bytes = encodeC7Caps({ notes: S.notes.subtreeRoots.used, history: S.history.subtreeRoots.used }), name = c7Sha256Hex(bytes);
      pages.push([name, bytes]); S.capsName = name; S.capsCounts = capsCounts;
      if (old && old !== name) garbage.push(old);
    }
    // The levels of the indexed trees, when their base moved or was built from the values.
    const levels = partial ? null : S.levelPages();
    if (levels) { pages.push(...levels.pages); garbage.push(...levels.dropped); }
    garbage.push(...S.dropped.splice(0));
    for (const [name, bytes] of pages) await store.writePage(name, bytes);
    const referenced = new Set([S.indexName, S.capsName, ...S.pieces.map(p => p.name), ...S.levels.flatMap(s => [...s.nfs, ...s.seen])]);
    const unreferenced = [...new Set(garbage)].filter(n => !referenced.has(n));
    const head = {
      version: 1, pool: poolId, size: S.size, index: S.indexName, caps: S.capsName, capsCounts: S.capsCounts,
      sealed: { chunks: S.chunkCount, counts: S.sealedCounts, notes: frontierOut(S.sealedFrontiers.notes), history: frontierOut(S.sealedFrontiers.history), point: S.sealedPoint },
      pieces: S.pieces.map(p => ({ name: p.name, count: p.count })),
      end: partial ? { counts: S.sealedCounts, notes: frontierOut(S.sealedFrontiers.notes), history: frontierOut(S.sealedFrontiers.history), point: S.sealedPoint?.point ?? null, block: S.sealedPoint?.block ?? null, publications: [], sealAt: null }
        : { counts: S.counts, notes: frontierOut(S.notes.frontier), history: frontierOut(S.history.frontier), point: S.point, block: S.pointBlock,
          publications: S.publications.map(p => ({ ...p, root: hex(p.root) })), sealAt: S.sealAt },
      bound: partial ? null : S.bound,
      detection: { chunks: tested, status: detectionStatus },
      notes: [...own.values()].sort((a, b) => a.position - b.position).map(noteOut),
      levels: S.levels,
      garbage: unreferenced,
    };
    if (!await store.publish(head)) throw Object.assign(Error('C7 scan: the pool state changed in another tab; retry'), { code: 'C7_HEAD_RACE' });
    S.cipher = store.cipher; indexChanged = false; changed = false;
    if (levels) S.levelsPending = false;
    // Names whose removal failed are tried again; a store that keeps failing keeps the newest of them.
    if (unreferenced.length && await store.removePages(unreferenced)) garbage = [];
    else garbage = unreferenced.slice(-MAX_GARBAGE);
  }
  if (changed || indexChanged || garbage.length || S.levelsPending || S.dropped.length) await publish();
  // The scan caches of the versions before 0.5.0 go once the pool state is kept.
  if (!head && checkpointStore) await store.removeLegacy();

  /* --- 5. The wallet's notes at the tip. --- */
  // Notes are spendable under the root of the last publication with two confirmations.
  const eligible = (() => {
    for (let i = S.publications.length - 1; i >= 0; i--) if (height - S.publications[i].height + 1 >= 2) return S.publications[i];
    const sc = S.sealedCounts;
    return sc.history ? { notes: sc.notes, history: sc.history - 1, root: sealedRoots().notes, height: S.sealedPoint?.block?.height ?? null } : null;
  })();
  const reservedCms = new Set(), reservedNfs = new Set();
  demand(Array.isArray(reserved), 'reservations');
  for (const row of reserved) { demand(isHash(row.cm) && isHash(row.nf), 'reservation identifiers'); reservedCms.add(row.cm); reservedNfs.add(row.nf); }
  if (typeof identity.scanRecords === 'function') identity.scanRecords([], [...own.values()].map(n => n.address));

  /* --- 6. Detection of the chunks not tested yet, newest first. --- */
  const started = Date.now();
  async function detectChunks() {
    if (!S.chunkCount) return true;
    const chunks = await S.loadIndex();
    let lastPublish = Date.now(), complete = true;
    for (let k = chunks.length - 1; k >= 0; k--) {
      const c = chunks[k];
      if (ranges.has(tested, k) || (birthHeight !== null && c.last_height < birthHeight)) continue;
      if (Date.now() - started >= detectionBudgetMs) return false;
      check();
      demand(c.records, 'chunk without records part');
      const bytes = await fetchPart(k, c.records, 'records');
      // A part that does not come now is read in a later scan; the older ones are read now.
      if (!bytes) { complete = false; continue; }
      fetched.delete(c.records);
      const rp = decodeC7RecordsPart(bytes), part = await S.part(k), columns = part.columns;
      demand(rp.poolId === poolId && rp.index === k && rp.state === c.state && rp.count === columns.count, 'pool chunk records header');
      const entries = [], places = [];
      for (let i = 0; i < rp.count; i++) {
        const [c0, c1] = columns.cmsOf(i), r0 = i ? rp.recordEnd[i - 1] : 0;
        demand(rp.recordEnd[i] - r0 === c1 - c0 && rp.heights[i] >= c.first_height && rp.heights[i] <= c.last_height, 'pool chunk records row');
        for (let j = 0; j < c1 - c0; j++) {
          entries.push({ record: rp.records.subarray(148 * (r0 + j), 148 * (r0 + j + 1)), cm: columns.cms.subarray(32 * (c0 + j), 32 * (c0 + j + 1)) });
          places.push({ position: c.start.notes + c0 + j, sequence: k * S.size + i + 1, height: rp.heights[i], txid: rp.txids[i] });
        }
      }
      // With threads for the view tags, only the records whose tag matches are scanned here; without them, or when
      // they fail, every record is.
      let matching = null;
      if (viewTags && entries.length) { try { matching = await viewTags.matches(rp.records, entries.length); } catch { check(); matching = null; } }
      const candidates = matching ? matching.map(i => entries[i]) : entries;
      const found = typeof identity.scanRecords === 'function' ? identity.scanRecords(candidates, [...own.values()].map(n => n.address)) :
        candidates.flatMap((e, position) => { const owned = identity.openRecord(e.record, e.cm); return owned ? [{ position, owned, address: owned.address }] : []; });
      for (const f of found) {
        const p = places[matching ? matching[f.position] : f.position];
        if (own.has(p.position)) continue;
        const note = { ...p, block: null, cm: f.owned.cm.slice(), note: f.owned.note.slice(), nf: f.owned.nf.slice(), amountAtomic: String(f.owned.amountAtomic), address: f.address ?? f.owned.address, spent: null };
        const spend = await S.find('nfs', note.nf, { from: note.sequence });
        if (spend) note.spent = { sequence: spend.sequence, txid: spend.sequence > S.sealedSequence ? (await S.transition(spend.sequence)).txid : null };
        addOwn(note); changed = true;
      }
      tested = ranges.add(tested, k); changed = true;
      progress({ phase: 'detecting', chunk: chunks.length - k, chunks: chunks.length, height: c.first_height });
      if (Date.now() - lastPublish > 5000) { await publish(); lastPublish = Date.now(); }
    }
    return complete;
  }
  // Detection that was complete for these chunks and this birth height is still complete: the index is not read.
  const unchanged = !!detectionStatus?.complete && detectionStatus.birth === birthHeight && detectionStatus.chunks === S.chunkCount;
  const detectionComplete = unchanged || await detectChunks();
  const status = unchanged ? detectionStatus : { complete: detectionComplete, from: detectedFrom(), birth: birthHeight, chunks: S.chunkCount };
  if (JSON.stringify(status) !== JSON.stringify(detectionStatus)) { detectionStatus = status; changed = true; }
  if (changed) await publish();

  /* --- 7. The result. --- */
  function detectedFrom() {
    // Every row of the tail is tested when it is read; chunks are tested newest first.
    let from = S.chunkCount ? S.sealedPoint?.block?.height ?? d.anchor.height : d.anchor.height;
    for (let k = (S.chunks?.length ?? 0) - 1; k >= 0; k--) {
      const c = S.chunks[k];
      if (ranges.has(tested, k)) from = c.first_height;
      else if (birthHeight !== null && c.last_height < birthHeight) return Math.max(birthHeight, d.anchor.height);
      else return from;
    }
    return birthHeight !== null ? Math.max(birthHeight, d.anchor.height) : d.anchor.height;
  }
  const result = {
    profile: C7_PROFILE, genesis: d.genesis, commitment: d.commitment, tip: { height, hash: tip }, statePoint: S.point, opening: S.bound.opening,
    reserveAtomic: S.bound.reserve?.atomic ?? '0', reserveScript: S.bound.reserve?.script ?? null, reservePoint: S.bound.reserve?.point ?? null,
    root: eligible ? eligible.root.slice() : null, sequence: S.sequence,
    status: { detectedFrom: status.from, detectionComplete, spendsVerified: false, readyToPay: false },
    pool: S,
  };
  const notes = [...own.values()].filter(n => !n.spent).sort((a, b) => a.position - b.position).map(n => {
    const isReserved = reservedCms.has(hex(n.cm)) || reservedNfs.has(hex(n.nf)), mature = !!eligible && n.position < eligible.notes;
    return { cm: n.cm.slice(), note: n.note.slice(), nf: n.nf.slice(), amountAtomic: n.amountAtomic, index: n.position, sequence: n.sequence, height: n.height, txid: n.txid,
      address: n.address, reserved: isReserved, spendable: mature && !isReserved, root: mature ? eligible.root.slice() : null, path: null };
  });
  Object.assign(result, {
    notes, balanceAtomic: String(notes.reduce((n, row) => n + BigInt(row.amountAtomic), 0n)), spendableAtomic: String(notes.filter(row => row.spendable).reduce((n, row) => n + BigInt(row.amountAtomic), 0n)),
    // The wallet's notes that were spent, and the transition that spent each.
    spent: [...own.values()].filter(n => n.spent).sort((a, b) => a.position - b.position).map(n => ({ cm: hex(n.cm), nf: hex(n.nf), amountAtomic: n.amountAtomic, sequence: n.spent.sequence })),
  });
  /** The path of a mature note under the root it is spendable under. Fills `note.path`. */
  result.notePath = async note => {
    demand(eligible && note.index < eligible.notes, 'note is not mature');
    const { path, root } = await S.notePath(note.index, eligible.notes);
    demand(same(root, eligible.root), 'note root');
    note.path = path; note.root = root; return { path, root };
  };
  /** The transition with these nullifiers and commitments (hex), when the pool has one: {sequence, txid}, txid
   * null when it is sealed in a chunk and not one of this wallet's. The wallet's notes say where theirs are; other
   * values are searched in the transitions after `from`. */
  result.transitionWith = async ({ nfs, cms, from = 0 }) => {
    demand(Array.isArray(nfs) && Array.isArray(cms) && nfs.length + cms.length > 0 && [...nfs, ...cms].every(isHash) && Number.isSafeInteger(from) && from >= 0, 'transition values');
    let sequence = null;
    if (nfs.length) { const n = ownByNf.get(nfs[0]); sequence = n ? n.spent?.sequence ?? null : (await S.find('nfs', unhex(nfs[0]), { from }))?.sequence ?? null; }
    else { const n = [...own.values()].find(x => hex(x.cm) === cms[0]); sequence = n ? n.sequence : (await S.find('notes', unhex(cms[0]), { from }))?.sequence ?? null; }
    if (!sequence) return null;
    const t = await S.transition(sequence);
    if (t.nfs.map(hex).join() !== nfs.join() || t.cms.map(hex).join() !== cms.join()) return null;
    const known = [...own.values()].find(n => n.sequence === sequence)?.txid ?? [...own.values()].find(n => n.spent?.sequence === sequence)?.spent?.txid ?? null;
    return { sequence, txid: t.txid ?? known };
  };
  /** True when nullifier `nf` (hex) is spent in the pool: by the wallet's notes, or searched after `from`. */
  result.spentNullifier = async (nf, { from = 0 } = {}) => {
    demand(isHash(nf), 'nullifier');
    const n = ownByNf.get(nf); if (n) return !!n.spent;
    return !!await S.find('nfs', unhex(nf), { from });
  };

  // The chain must not have changed while it was read.
  progress({ phase: 'verifying', height, target: height });
  for (const [h, hash] of anchors) if (await rpc('getblockhash', [h]) !== hash) throw moved();
  check();
  onState?.(result);
  if (until === 'provisional') return result;

  /* --- 8. Spends verified: the nullifier tree of the pool has the root of the live state. --- */
  progress({ phase: 'spends', height, target: height });
  // The last transition with enough confirmations that a short reorganization does not take it back: the base of the
  // indexed trees is kept there.
  const rows = await S.loadTail();
  S.settled = S.sealedSequence;
  for (let t = rows.length - 1; t >= 0; t--) if (Number.isSafeInteger(rows[t].height) && height - rows[t].height + 1 >= C7_SETTLED_CONFIRMATIONS) { S.settled = rows[t].sequence; break; }
  // Hashing the trees of a large pool takes minutes the first time: it gives way to other work and can be stopped.
  const pace = async () => { check(); await new Promise(resolve => setTimeout(resolve, 0)); };
  try { await S.publicWorld(S.bound.opening, { onProgress: p => progress({ ...p, phase: 'spends', step: p.phase }), pace }); }
  catch (e) {
    check();
    // The nullifiers that were read do not give the nullifier root of the state.
    if (/state opening/.test(e?.message)) await drop(Object.assign(Error('C7 scan: the nullifiers of the pool history do not give the spends of its state'), { code: 'C7_KEPT_MISMATCH' }));
    throw e;
  }
  check();
  if (S.levelsPending || S.dropped.length) await publish();
  result.status = { ...result.status, spendsVerified: true, readyToPay: true };
  progress({ phase: 'complete', height, target: height });
  return result;
}

/** Default auto mode reads the buried part of the state thread from sealed chunks (getprivacypoolchunks) and the rest
 * in pages (getprivacypoolupdates): compact rows when the node serves them, whole transactions otherwise. It
 * continues with the confirmed spent index in the same pass when the node cannot serve pages. A missing spent index
 * falls back to full block replay; contradictory index or history data fails closed. Each returned balance is a
 * snapshot at tip.height, even if a new block arrived.
 *
 * Give the same `pool` (a C7PoolState) to every scan and transaction of one wallet, and the application's
 * `checkpointStore` to keep the pool between sessions. */
export async function scanC7Pool(options) {
  const strategy = options.strategy ?? 'auto';
  demand(['auto', 'blocks', 'spent-index', 'pool-history', 'pool-rows', 'pool-chunks'].includes(strategy), 'unknown scan strategy');
  const run = async opts => {
    let dropped = false, broken = 0;
    for (let attempt = 0; ; attempt++) {
      try { return await syncPool(opts); }
      catch (e) {
        // Another tab published first, the chain moved, or a state kept from before was dropped: read again.
        // A page missing may be one that another tab removed after it published: the next reading takes its head.
        // One still missing is damaged: the kept state is read again without it.
        const missing = (e.code === 'C7_PAGE_MISSING' || e.code === 'C7_PART_MISSING') && ++broken <= 2;
        if (missing && broken === 2) opts = { ...opts, ignoreKept: true };
        const again = e.code === 'C7_HEAD_RACE' || e.code === 'C7_CHAIN_MOVED' || (e.code === 'C7_STATE_DROPPED' && e.retry && !dropped) || missing;
        if (e.code === 'C7_STATE_DROPPED') dropped = true;
        if (!again || attempt >= 5 || options.signal?.aborted) throw e;
      }
    }
  };
  if (strategy !== 'auto') return run({ ...options, strategy, fallback: false });
  try { return await run({ ...options, strategy: 'pool-chunks', fallback: true }); }
  catch (e) { if (e.code !== 'C7_INDEX_UNAVAILABLE' || options.signal?.aborted) throw e; return run({ ...options, strategy: 'blocks', fallback: false }); }
}

export { C7PoolState } from './c7-pool-state.js';
