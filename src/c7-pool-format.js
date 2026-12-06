/* Binary formats of the C7 pool history.
 *
 * What a node serves: the compact rows of getprivacypoolupdates (c7-compact-v2, and c7-compact-v1 from nodes before
 * 2026-12) and the two parts of a sealed chunk that getprivacypoolchunk returns and export_chunks.py writes: the
 * state part (NPS2), which every wallet keeps, and the records part (NPR2), which is read once to find the notes of
 * a wallet.
 *
 * What a wallet keeps of a pool besides the state parts: pages named by their SHA-256 (chunk index, subtree roots,
 * tail pieces). Their layouts are defined here too, so that one reader checks everything that comes from storage.
 *
 * All integers are little-endian. Pool ids and txids are written as serialized (reversed) and returned as the RPC
 * prints them. Field elements (commitments, nullifiers, roots) are 32 bytes, big-endian, below the BN254 order.
 */
import { sha256 } from '@noble/hashes/sha2.js';
import { decodeField } from './poseidon.js';
import { C7_COMPACT_RECORD_BYTES } from './c7.js';

/** Layout of the rows that getprivacypoolupdates returns with {"format": "compact"}, and of the rows of a chunk. */
export const C7_COMPACT_FORMAT = 'c7-compact-v2';
/** The layout of nodes from before 2026-12: no note root in a row. Read as rows only; its chunks are not read. */
export const C7_COMPACT_FORMAT_V1 = 'c7-compact-v1';
export const C7_POOL_FORMS = ['D0', 'D1', 'T1', 'T2', 'T3', 'W_partial_no_change', 'W_partial_change', 'W_full_no_change', 'J2'];
/** Notes a transition of each form creates and nullifiers it spends, by form index. */
export const C7_FORM_CREATED = Uint8Array.of(1, 1, 1, 2, 3, 0, 1, 0, 1);
export const C7_FORM_SPENT = Uint8Array.of(0, 0, 1, 1, 1, 1, 1, 1, 2);
/** A state opening: notes root, nullifier root, seen root, three counts, mode, history root, history count. */
export const C7_OPENING_BYTES = 145;
/** Longest compact row: J2 is shorter than T3, which has 1 + 4 + 32 + 3 * 32 + 32 + 3 * 148 bytes. */
export const C7_MAX_ROW_BYTES = 1 + 4 + 32 + 3 * 32 + 32 + 3 * C7_COMPACT_RECORD_BYTES;

const RECORD = C7_COMPACT_RECORD_BYTES;
const ascii = text => Uint8Array.from(text, c => c.charCodeAt(0));
const MAGIC = { state: ascii('NPS2'), records: ascii('NPR2'), index: ascii('NPX1'), caps: ascii('NPK1'), tail: ascii('NPT1') };
const ZERO32 = new Uint8Array(32);

export function c7PoolFail(why) { throw Error('C7 pool data: ' + why); }
const demand = (ok, why) => { if (!ok) c7PoolFail(why); };
export const c7HexOf = b => { let s = ''; for (let i = 0; i < b.length; i++) s += (b[i] < 16 ? '0' : '') + b[i].toString(16); return s; };
export function c7BytesOf(text, length) {
  demand(typeof text === 'string' && text.length % 2 === 0 && /^[0-9a-f]*$/.test(text) && (length === undefined || text.length === 2 * length), 'canonical hex');
  const out = new Uint8Array(text.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(text.substr(2 * i, 2), 16);
  return out;
}
/** A txid or pool id as the RPC prints it, from its serialized bytes. */
const shown = b => c7HexOf(b.slice().reverse());
const serialized = id => c7BytesOf(id, 32).reverse();
export const c7Sha256Hex = bytes => c7HexOf(sha256(bytes));
const isHash = v => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);

/** A canonical field element: below the BN254 order, which starts with byte 0x30. */
function canonical(b, at) {
  if (b[at] < 0x30) return true;
  try { decodeField(b.subarray(at, at + 32)); return true; } catch { return false; }
}
function nonzero(b, at) { for (let i = at; i < at + 32; i++) if (b[i]) return true; return false; }
const sameBytes = (a, ai, b, bi, n) => { for (let i = 0; i < n; i++) if (a[ai + i] !== b[bi + i]) return false; return true; };

/** Growing byte buffer with little-endian writers. */
export class C7Writer {
  constructor(size = 1024) { this.bytes = new Uint8Array(size); this.length = 0; }
  #room(n) {
    if (this.length + n <= this.bytes.length) return;
    const next = new Uint8Array(Math.max(this.bytes.length * 2, this.length + n)); next.set(this.bytes.subarray(0, this.length)); this.bytes = next;
  }
  put(b) { this.#room(b.length); this.bytes.set(b, this.length); this.length += b.length; return this; }
  u8(n) { this.#room(1); this.bytes[this.length++] = n; return this; }
  u16(n) { this.#room(2); this.bytes[this.length++] = n & 255; this.bytes[this.length++] = (n >>> 8) & 255; return this; }
  u32(n) {
    demand(Number.isSafeInteger(n) && n >= 0 && n <= 0xffffffff, 'uint32');
    this.#room(4); const b = this.bytes, at = this.length; b[at] = n & 255; b[at + 1] = (n >>> 8) & 255; b[at + 2] = (n >>> 16) & 255; b[at + 3] = n >>> 24; this.length += 4; return this;
  }
  done() { return this.bytes.slice(0, this.length); }
}
/** Byte reader that fails on anything past the end. */
export class C7Reader {
  constructor(bytes, what) { this.b = bytes; this.at = 0; this.what = what; this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength); }
  need(n) { demand(this.at + n <= this.b.length, this.what + ' truncated'); }
  u8() { this.need(1); return this.b[this.at++]; }
  u16() { this.need(2); const v = this.view.getUint16(this.at, true); this.at += 2; return v; }
  u32() { this.need(4); const v = this.view.getUint32(this.at, true); this.at += 4; return v; }
  take(n) { this.need(n); const v = this.b.subarray(this.at, this.at + n); this.at += n; return v; }
  magic(m) { demand(sameBytes(this.take(m.length), 0, m, 0, m.length), this.what + ' magic'); }
  end() { demand(this.at === this.b.length, this.what + ' length'); }
}

/** Lengths of the parts of a row of form index `f`: before the note root, with it, and with the records. */
export function c7RowShape(f, format = C7_COMPACT_FORMAT) {
  const created = C7_FORM_CREATED[f], spent = C7_FORM_SPENT[f], head = f < 2 ? 1 : 5;
  const before = head + 32 * (spent + created), state = before + (format === C7_COMPACT_FORMAT && created ? 32 : 0);
  return { created, spent, head, before, state, full: state + RECORD * created };
}

/** Reads a compact row: the form (1 byte), the index of the historical root (4 bytes, absent in a deposit), the
 * nullifiers and the commitments (32 bytes each), in c7-compact-v2 the root of the note tree after the transition
 * (32 bytes, only when it creates notes), and one 148-byte record per commitment. `noteRoot` is null in a v1 row. */
export function decodeC7CompactRow(row, format = C7_COMPACT_FORMAT, { records = true } = {}) {
  demand(format === C7_COMPACT_FORMAT || format === C7_COMPACT_FORMAT_V1, 'compact row format');
  demand(row instanceof Uint8Array && row.length >= 1 && row[0] < C7_POOL_FORMS.length, 'compact row form');
  const f = row[0], s = c7RowShape(f, format);
  demand(row.length === (records ? s.full : s.state), 'compact row length');
  let at = s.head;
  const take = n => row.slice(at, at += n), list = (count, n) => Array.from({ length: count }, () => take(n));
  const rootIndex = f < 2 ? null : new DataView(row.buffer, row.byteOffset, row.byteLength).getUint32(1, true);
  const nfs = list(s.spent, 32), cms = list(s.created, 32), noteRoot = s.state > s.before ? take(32) : null;
  demand([...nfs, ...cms].every(v => canonical(v, 0) && nonzero(v, 0)) && (!noteRoot || canonical(noteRoot, 0)), 'compact row values');
  demand(s.spent < 2 || !sameBytes(nfs[0], 0, nfs[1], 0, 32), 'compact row nullifiers');
  return { form: C7_POOL_FORMS[f], rootIndex, nfs, cms, noteRoot, records: records ? list(s.created, RECORD) : null };
}

/** The bytes of a row in a format: `row` holds form (name or index), rootIndex, nfs, cms, noteRoot and records. */
export function encodeC7CompactRow(row, { records = true, format = C7_COMPACT_FORMAT } = {}) {
  const f = typeof row.form === 'number' ? row.form : C7_POOL_FORMS.indexOf(row.form), s = c7RowShape(f, format), w = new C7Writer(s.full);
  demand(f >= 0 && row.nfs.length === s.spent && row.cms.length === s.created, 'row shape');
  w.u8(f); if (f >= 2) w.u32(row.rootIndex);
  for (const v of [...row.nfs, ...row.cms]) w.put(v);
  if (s.state > s.before) { demand(row.noteRoot?.length === 32, 'row note root'); w.put(row.noteRoot); }
  if (records) { demand(row.records?.length === s.created, 'row records'); for (const r of row.records) { demand(r.length === RECORD, 'row record'); w.put(r); } }
  return w.done();
}

/** Columns of consecutive rows without records: what a state part or a tail piece holds. */
export class C7RowColumns {
  constructor(count) {
    this.count = count;
    this.forms = new Uint8Array(count);
    // 0xffffffff in a deposit, which names no historical root.
    this.rootIndexes = new Uint32Array(count);
    // Nullifiers, commitments and roots of the note tree, in order; rows say where theirs end.
    this.nfEnd = new Uint32Array(count); this.cmEnd = new Uint32Array(count); this.rootEnd = new Uint32Array(count);
    this.nfs = null; this.cms = null; this.roots = null;
  }
  nfsOf(i) { return [i ? this.nfEnd[i - 1] : 0, this.nfEnd[i]]; }
  cmsOf(i) { return [i ? this.cmEnd[i - 1] : 0, this.cmEnd[i]]; }
  /** Row `i` as values: form name, rootIndex (null in a deposit), nullifiers, commitments and note root. */
  row(i) {
    const [n0, n1] = this.nfsOf(i), [c0, c1] = this.cmsOf(i), r = i ? this.rootEnd[i - 1] : 0;
    const slice = (b, a, z) => Array.from({ length: z - a }, (_, k) => b.slice(32 * (a + k), 32 * (a + k + 1)));
    return { form: C7_POOL_FORMS[this.forms[i]], rootIndex: this.forms[i] < 2 ? null : this.rootIndexes[i], nfs: slice(this.nfs, n0, n1), cms: slice(this.cms, c0, c1),
      noteRoot: this.rootEnd[i] > r ? this.roots.slice(32 * r, 32 * r + 32) : null };
  }
  get nfCount() { return this.count ? this.nfEnd[this.count - 1] : 0; }
  get cmCount() { return this.count ? this.cmEnd[this.count - 1] : 0; }
  get rootCount() { return this.count ? this.rootEnd[this.count - 1] : 0; }
}

/** Reads `count` rows without records at `r`, in a v2 layout. */
function readStateRows(r, count) {
  const columns = new C7RowColumns(count), start = r.at, b = r.b;
  let nfs = 0, cms = 0, roots = 0;
  // First pass: shapes and lengths. Second pass: copy the values into three arrays.
  for (let i = 0; i < count; i++) {
    r.need(1); const f = b[r.at];
    demand(f < C7_POOL_FORMS.length, 'row form');
    const s = c7RowShape(f); r.need(s.state);
    columns.forms[i] = f; columns.rootIndexes[i] = f < 2 ? 0xffffffff : r.view.getUint32(r.at + 1, true);
    nfs += s.spent; cms += s.created; roots += s.created ? 1 : 0;
    columns.nfEnd[i] = nfs; columns.cmEnd[i] = cms; columns.rootEnd[i] = roots;
    r.at += s.state;
  }
  columns.nfs = new Uint8Array(32 * nfs); columns.cms = new Uint8Array(32 * cms); columns.roots = new Uint8Array(32 * roots);
  let at = start, n = 0, c = 0, k = 0;
  for (let i = 0; i < count; i++) {
    const s = c7RowShape(b[at]); at += s.head;
    for (let j = 0; j < s.spent; j++, at += 32, n++) {
      demand(canonical(b, at) && nonzero(b, at), 'row nullifier'); columns.nfs.set(b.subarray(at, at + 32), 32 * n);
    }
    if (s.spent === 2) demand(!sameBytes(b, at - 64, b, at - 32, 32), 'row nullifiers');
    for (let j = 0; j < s.created; j++, at += 32, c++) {
      demand(canonical(b, at) && nonzero(b, at), 'row commitment'); columns.cms.set(b.subarray(at, at + 32), 32 * c);
    }
    if (s.created) { demand(canonical(b, at), 'row note root'); columns.roots.set(b.subarray(at, at + 32), 32 * k++); at += 32; }
  }
  return columns;
}
function writeStateRows(w, columns, from = 0, to = columns.count) {
  for (let i = from; i < to; i++) {
    const f = columns.forms[i], [n0, n1] = columns.nfsOf(i), [c0, c1] = columns.cmsOf(i), r = i ? columns.rootEnd[i - 1] : 0;
    w.u8(f); if (f >= 2) w.u32(columns.rootIndexes[i]);
    w.put(columns.nfs.subarray(32 * n0, 32 * n1)).put(columns.cms.subarray(32 * c0, 32 * c1));
    if (columns.rootEnd[i] > r) w.put(columns.roots.subarray(32 * r, 32 * r + 32));
  }
}

/** Reads the state part of a chunk (NPS2): format name, pool id, chunk index, SHA-256 of the state part before it
 * (zeros in chunk 0), the opening of the state before its first transition, and its rows without records. */
export function decodeC7StatePart(bytes) {
  demand(bytes instanceof Uint8Array, 'state part bytes');
  const r = new C7Reader(bytes, 'state part');
  r.magic(MAGIC.state);
  const format = String.fromCharCode(...r.take(r.u8()));
  demand(format === C7_COMPACT_FORMAT, 'state part format ' + format);
  const poolId = shown(r.take(32)), index = r.u32(), previous = c7HexOf(r.take(32)), opening = r.take(C7_OPENING_BYTES).slice(), count = r.u32();
  demand(count >= 1 && count <= 65536, 'state part rows');
  const columns = readStateRows(r, count);
  r.end();
  return { format, poolId, index, previous, opening, columns };
}
/** The bytes of a state part. `rows` are columns, or the range [from, to) of them. */
export function encodeC7StatePart({ poolId, index, previous, opening, columns, from = 0, to = columns.count }) {
  demand(opening instanceof Uint8Array && opening.length === C7_OPENING_BYTES && isHash(previous), 'state part header');
  const name = ascii(C7_COMPACT_FORMAT), w = new C7Writer(256 + 120 * (to - from));
  w.put(MAGIC.state).u8(name.length).put(name).put(serialized(poolId)).u32(index).put(c7BytesOf(previous, 32)).put(opening).u32(to - from);
  writeStateRows(w, columns, from, to);
  return w.done();
}

/** Reads the records part of a chunk (NPR2): pool id, chunk index, SHA-256 of the state part of the same chunk, and
 * per row its height, its txid and its records. */
export function decodeC7RecordsPart(bytes) {
  demand(bytes instanceof Uint8Array, 'records part bytes');
  const r = new C7Reader(bytes, 'records part');
  r.magic(MAGIC.records);
  const poolId = shown(r.take(32)), index = r.u32(), state = c7HexOf(r.take(32)), count = r.u32();
  demand(count >= 1 && count <= 65536, 'records part rows');
  const heights = new Uint32Array(count), txids = new Array(count), recordEnd = new Uint32Array(count);
  let total = 0;
  const start = r.at;
  for (let i = 0; i < count; i++) {
    heights[i] = r.u32(); txids[i] = shown(r.take(32)); const n = r.u8();
    demand(n <= 3, 'records part count'); r.take(RECORD * n); total += n; recordEnd[i] = total;
  }
  r.end();
  const records = new Uint8Array(RECORD * total);
  for (let i = 0, at = start, k = 0; i < count; i++) {
    const n = recordEnd[i] - (i ? recordEnd[i - 1] : 0); at += 37;
    records.set(bytes.subarray(at, at + RECORD * n), RECORD * k); at += RECORD * n; k += n;
  }
  return { poolId, index, state, count, heights, txids, recordEnd, records };
}
/** The bytes of a records part. `rows` are {height, txid, records}. */
export function encodeC7RecordsPart({ poolId, index, state, rows }) {
  const w = new C7Writer(64 + 600 * rows.length);
  w.put(MAGIC.records).put(serialized(poolId)).u32(index).put(c7BytesOf(state, 32)).u32(rows.length);
  for (const row of rows) { w.u32(row.height).put(serialized(row.txid)).u8(row.records.length); for (const rec of row.records) { demand(rec.length === RECORD, 'record'); w.put(rec); } }
  return w.done();
}

/** Checks a chunk descriptor of getprivacypoolchunks. `records` may be null in one the wallet built itself. */
export function c7CheckDescriptor(c, index) {
  demand(c && c.index === index && isHash(c.state) && (c.records === null || isHash(c.records)) && Number.isSafeInteger(c.first_height) && Number.isSafeInteger(c.last_height) &&
    c.first_height >= 0 && c.last_height >= c.first_height && c.last_height <= 0xffffffff && isHash(c.last_block), 'chunk descriptor');
  return { index: c.index, state: c.state, records: c.records, first_height: c.first_height, last_height: c.last_height, last_block: c.last_block };
}
/** True when two descriptors name the same chunk of the same chain. A descriptor without records hash (built by a
 * wallet whose node served no chunks) agrees with any records part: the same last block means the same transitions. */
export function c7SameChunk(a, b) {
  return a.index === b.index && a.state === b.state && a.first_height === b.first_height && a.last_height === b.last_height && a.last_block === b.last_block &&
    (a.records === b.records || a.records === null || b.records === null);
}

/* --- Frontiers: what an append-only tree of height 32 needs to append and to give its root. --- */

/** The left subtrees on the path of the next leaf: for each set bit L of `count`, the root of the complete subtree of
 * 2^L leaves that ends there, from the lowest bit up. */
export function encodeC7Frontier(w, frontier) {
  const bits = popcount(frontier.count);
  demand(frontier.ommers.length === bits, 'frontier shape');
  w.u32(frontier.count); for (const o of frontier.ommers) w.put(o);
}
export function decodeC7Frontier(r) {
  const count = r.u32(), ommers = [];
  for (let i = popcount(count); i > 0; i--) { const o = r.take(32).slice(); demand(canonical(o, 0), 'frontier node'); ommers.push(o); }
  return { count, ommers };
}
export function popcount(n) { let c = 0; for (; n; n = Math.floor(n / 2)) c += n & 1; return c; }

/* --- Pages a wallet keeps. Each is named by its SHA-256. --- */

/** Chunk index (NPX1): the rows per chunk and, per chunk incorporated, its descriptor and the counts of the four
 * trees and the mode before its first transition, which place each value of the chunk without reading the chunks
 * before it. */
export function encodeC7ChunkIndex({ poolId, size, chunks }) {
  const w = new C7Writer(48 + 128 * chunks.length);
  w.put(MAGIC.index).put(serialized(poolId)).u32(size).u32(chunks.length);
  for (const c of chunks) {
    w.put(c7BytesOf(c.state, 32)).put(c.records ? c7BytesOf(c.records, 32) : ZERO32).u32(c.first_height).u32(c.last_height).put(c7BytesOf(c.last_block, 32));
    w.u32(c.start.notes).u32(c.start.nfs).u32(c.start.seen).u32(c.start.history).u32(c.start.sequence).u8(c.start.mode);
  }
  return w.done();
}
export function decodeC7ChunkIndex(bytes) {
  const r = new C7Reader(bytes, 'chunk index');
  r.magic(MAGIC.index);
  const poolId = shown(r.take(32)), size = r.u32(), count = r.u32(), chunks = [];
  demand(size >= 1 && size <= 65536, 'chunk index size');
  for (let index = 0; index < count; index++) {
    const state = c7HexOf(r.take(32)), records = r.take(32), first_height = r.u32(), last_height = r.u32(), last_block = c7HexOf(r.take(32));
    const start = { notes: r.u32(), nfs: r.u32(), seen: r.u32(), history: r.u32(), sequence: r.u32(), mode: r.u8() };
    demand(start.sequence === index * size && start.mode < 2, 'chunk index start');
    chunks.push({ ...c7CheckDescriptor({ index, state, records: nonzero(records, 0) ? c7HexOf(records) : null, first_height, last_height, last_block }, index), start });
  }
  r.end();
  return { poolId, size, chunks };
}

/** Subtree roots (NPK1): the root of each complete subtree of 2^10 leaves of the note tree and of the history tree. */
export function encodeC7Caps({ notes, history }) {
  const w = new C7Writer(16 + notes.length + history.length);
  w.put(MAGIC.caps).u32(notes.length / 32).put(notes).u32(history.length / 32).put(history);
  return w.done();
}
export function decodeC7Caps(bytes) {
  const r = new C7Reader(bytes, 'subtree roots');
  r.magic(MAGIC.caps);
  const notes = r.take(32 * r.u32()).slice(), history = r.take(32 * r.u32()).slice();
  r.end();
  return { notes, history };
}

/** Tail piece (NPT1): consecutive rows after the sealed point, without records, each with its height, the hash of its
 * block and its txid, and the state of the trees after the last of them. */
export function encodeC7TailPiece({ poolId, first, rows, end }) {
  const w = new C7Writer(256 + 180 * rows.length);
  w.put(MAGIC.tail).put(serialized(poolId)).u32(first).u32(rows.length);
  // The hash of a row's block is zeros when it is not known: a node from before 2026-12 does not give it.
  for (const row of rows) {
    w.u32(row.height).put(row.block ? c7BytesOf(row.block, 32) : ZERO32).put(serialized(row.txid));
    w.put(encodeC7CompactRow(row, { records: false }));
  }
  encodeC7Frontier(w, end.notes); encodeC7Frontier(w, end.history); w.u32(end.nfs).u32(end.seen).u8(end.mode);
  return w.done();
}
export function decodeC7TailPiece(bytes) {
  const r = new C7Reader(bytes, 'tail piece');
  r.magic(MAGIC.tail);
  const poolId = shown(r.take(32)), first = r.u32(), count = r.u32(), rows = [];
  demand(count >= 1 && count <= 1 << 20, 'tail piece rows');
  for (let i = 0; i < count; i++) {
    const height = r.u32(), hash = r.take(32), block = nonzero(hash, 0) ? c7HexOf(hash) : null, txid = shown(r.take(32));
    r.need(1); const f = r.b[r.at];
    demand(f < C7_POOL_FORMS.length, 'tail piece form');
    const row = decodeC7CompactRow(r.take(c7RowShape(f).state), C7_COMPACT_FORMAT, { records: false });
    demand(row.cms.length === 0 || row.noteRoot, 'tail piece note root');
    rows.push({ height, block, txid, form: row.form, rootIndex: row.rootIndex, nfs: row.nfs, cms: row.cms, noteRoot: row.noteRoot });
  }
  const end = { notes: decodeC7Frontier(r), history: decodeC7Frontier(r), nfs: r.u32(), seen: r.u32(), mode: r.u8() };
  demand(end.mode < 2, 'tail piece mode');
  r.end();
  return { poolId, first, rows, end };
}

export function concatBytes(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

/* --- Text encoding for stores of strings. --- */
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const B64_INDEX = (() => { const t = new Int16Array(128).fill(-1); for (let i = 0; i < 64; i++) t[B64.charCodeAt(i)] = i; return t; })();
/** Base64 of bytes, in pieces small enough for String.fromCharCode. */
export function c7Base64(bytes) {
  if (typeof bytes.toBase64 === 'function') return bytes.toBase64();
  const parts = [];
  for (let at = 0; at < bytes.length; at += 49152) {
    const end = Math.min(bytes.length, at + 49152), codes = [];
    for (let i = at; i < end; i += 3) {
      const a = bytes[i], b = i + 1 < end ? bytes[i + 1] : 0, c = i + 2 < end ? bytes[i + 2] : 0, n = (a << 16) | (b << 8) | c;
      codes.push(B64.charCodeAt(n >>> 18), B64.charCodeAt((n >>> 12) & 63), i + 1 < end ? B64.charCodeAt((n >>> 6) & 63) : 61, i + 2 < end ? B64.charCodeAt(n & 63) : 61);
    }
    parts.push(String.fromCharCode.apply(null, codes));
  }
  return parts.join('');
}
/** Bytes of base64, or null. Whoever reads stored bytes checks them against their name, their SHA-256. */
export function c7FromBase64(text) {
  if (typeof text !== 'string' || text.length % 4) return null;
  if (typeof Uint8Array.fromBase64 === 'function') { try { return Uint8Array.fromBase64(text); } catch { return null; } }
  const pad = text.endsWith('==') ? 2 : text.endsWith('=') ? 1 : 0, out = new Uint8Array(text.length / 4 * 3 - pad);
  for (let i = 0, o = 0; i < text.length; i += 4) {
    const last = i + 4 === text.length, code = k => { const c = text.charCodeAt(i + k); return c < 128 ? B64_INDEX[c] : -1; };
    const a = code(0), b = code(1), c = last && pad === 2 ? 0 : code(2), d = last && pad ? 0 : code(3);
    if (a < 0 || b < 0 || c < 0 || d < 0) return null;
    const n = (a << 18) | (b << 12) | (c << 6) | d;
    out[o++] = n >>> 16; if (o < out.length) out[o++] = (n >>> 8) & 255; if (o < out.length) out[o++] = n & 255;
  }
  return out;
}
