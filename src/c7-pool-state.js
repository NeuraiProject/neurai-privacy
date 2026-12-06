/* The public state of a C7 pool as a wallet keeps it, by parts.
 *
 * - Sealed chunks: the state part (NPS2) of each, as the node serves it, and per chunk its descriptor and the counts
 *   of the four trees before its first transition (chunk index).
 * - The tail: the rows after the last sealed chunk, without records, in tail pieces.
 * - The note tree and the history tree at the end of the tail, as frontiers and subtree roots (c7-pool-tree.js).
 * - The two indexed trees, kept by levels (c7-pool-indexed.js): in memory, a base at a settled transition and a layer
 *   over it to the end of the tail; in the store, the levels of the base at up to two transitions (level sets).
 *
 * scanC7Pool fills it and keeps it in the application's store between sessions; buildC7Transaction builds on it.
 * Give the same object to every scan and transaction of one wallet, so that what was read once stays in memory.
 * What it holds is public; the notes of the wallet are in its encrypted head (c7-pool-store.js).
 */
import { C7AppendTree, C7Values } from './c7-pool-tree.js';
import { decodeC7StatePart, decodeC7ChunkIndex, decodeC7Caps, decodeC7TailPiece, C7_FORM_CREATED, C7_FORM_SPENT, C7_OPENING_BYTES, c7HexOf, c7Sha256Hex, concatBytes } from './c7-pool-format.js';
import { decodeField } from './poseidon.js';
import { C7_FORMS } from './c7-transaction.js';
import { C7IndexedTree, c7IndexedRoom } from './c7-pool-indexed.js';

const need = (ok, why) => { if (!ok) throw Error('C7 pool state: ' + why); };
const ZERO = new Uint8Array(32);
/** Confirmations of a settled transition: the base of the indexed trees is one, so that a reorganization shorter than
 * this keeps it. */
export const C7_SETTLED_CONFIRMATIONS = 10;
/** Transitions after which the base of the indexed trees moves to the last settled one and its levels are kept again. */
export const C7_LEVELS_EVERY = 1024;
// State parts kept decoded in memory, the ones used last.
const PARTS_KEPT = 64;
const le32 = n => Uint8Array.of(n & 255, (n >>> 8) & 255, (n >>> 16) & 255, n >>> 24);

/** Reads the counts of a state opening (bytes or hex). */
export function c7OpeningCounts(opening) {
  const b = typeof opening === 'string' ? Uint8Array.from(opening.match(/../g) ?? [], v => parseInt(v, 16)) : opening;
  need(b instanceof Uint8Array && b.length === C7_OPENING_BYTES, 'opening');
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  return { notes: v.getUint32(96, true), nfs: v.getUint32(100, true), seen: v.getUint32(104, true), mode: b[108], history: v.getUint32(141, true),
    notesRoot: b.slice(0, 32), nfsRoot: b.slice(32, 64), seenRoot: b.slice(64, 96), historyRoot: b.slice(109, 141) };
}

/** A store in memory with the contract of the application's store: for a wallet that keeps nothing between sessions. */
export class C7MemoryStore {
  #entries = new Map();
  async read(key) { return this.#entries.get(key) ?? null; }
  async compareAndSwap(key, expected, replacement) {
    if ((this.#entries.get(key) ?? null) !== expected) return false;
    this.#entries.set(key, replacement); return true;
  }
  async remove(key) { this.#entries.delete(key); }
  keys() { return [...this.#entries.keys()]; }
}

/* --- Values in order and by value. --- */
const prefix = (b, a) => ((((b[a] * 256 + b[a + 1]) * 256 + b[a + 2]) * 256 + b[a + 3]) * 256 + b[a + 4]) * 256 + b[a + 5];
export function c7Compare(a, ai, b, bi) { for (let k = 0; k < 32; k++) { const d = a[ai + k] - b[bi + k]; if (d) return d; } return 0; }
/** Positions of the 32-byte values of `values` sorted by value. */
export function c7SortedOrder(values) {
  const n = values.length / 32, keys = new Float64Array(n), order = new Uint32Array(n);
  for (let i = 0; i < n; i++) { keys[i] = prefix(values, 32 * i); order[i] = i; }
  order.sort((x, y) => keys[x] - keys[y] || c7Compare(values, 32 * x, values, 32 * y));
  return order;
}
/** The first place in `order` whose value is not below `value`. */
export function c7LowerBound(values, order, value) {
  let lo = 0, hi = order.length;
  while (lo < hi) { const mid = (lo + hi) >>> 1; if (c7Compare(values, 32 * order[mid], value, 0) < 0) lo = mid + 1; else hi = mid; }
  return lo;
}

/** A decoded state part and what is computed from it once. Its index, pool and previous part are the ones its
 * bytes say: the caller checks them. */
export class C7StatePart {
  constructor(bytes) {
    const p = decodeC7StatePart(bytes);
    this.index = p.index; this.opening = p.opening; this.previous = p.previous; this.poolId = p.poolId; this.columns = p.columns; this.size = bytes.length;
    this.nfOrder = null; this.cmOrder = null;
  }
  get nfSorted() { return this.nfOrder ??= c7SortedOrder(this.columns.nfs); }
  get cmSorted() { return this.cmOrder ??= c7SortedOrder(this.columns.cms); }
}

export class C7PoolState {
  constructor() {
    // Used when the application gives no store: the state lasts as long as this object.
    this.memoryStore = new C7MemoryStore();
    // How often the base of the indexed trees moves: set by each scan.
    this.levelsEvery = C7_LEVELS_EVERY;
    this.clear();
  }
  /** Forgets everything: the next scan reads the pool again, from the store or from the node. */
  clear() {
    this.binding = null; this.store = null;
    this.size = null;
    this.chunkCount = 0;
    // Chunk index: descriptor and counts before each sealed chunk. Null while it is not read from the store.
    this.chunks = [];
    this.indexName = null; this.capsName = null;
    this.parts = new Map();
    // Counts and frontiers at the end of the last sealed chunk, where the tail starts, and its last transition.
    this.sealedCounts = { notes: 0, nfs: 1, seen: 1, history: 0, mode: 0 };
    this.sealedFrontiers = { notes: { count: 0, ommers: [] }, history: { count: 0, ommers: [] } };
    this.sealedPoint = null;
    // Tail: rows kept in pieces (null while not read) and rows of this session that no piece holds yet.
    this.pieces = []; this.tailRows = []; this.fresh = [];
    this.notes = new C7AppendTree(); this.history = new C7AppendTree();
    this.nfs = 1; this.seen = 1; this.mode = 0;
    // The current end: the state that the last row created and the block of its transaction.
    this.point = null; this.pointBlock = null;
    // That state as read from its transaction, or null while rows after it are not bound to the chain.
    this.bound = null;
    // The last publications of the tail, one per height, newest last: {height, notes, history, root}.
    this.publications = [];
    // The tip from which the first rows of the tail can be sealed as a chunk, when a scan found it.
    this.sealAt = null;
    // Subtree roots kept in the store, by tree: -1 when they are to be written again.
    this.capsCounts = null;
    this.cipher = null;
    // Indexed trees in memory: {base: {nfs, seen, sequence}, layer: {nfs, seen, sequence} or null}, or null.
    this.world = null;
    // Saved level sets of the indexed trees, newest first: {sequence, nfs, seen}, with the names of their pages.
    this.levels = [];
    // The base has levels that no saved set holds; names of saved pages let go here, for the scanner to remove.
    this.levelsPending = false; this.dropped = [];
    // The last transition with C7_SETTLED_CONFIRMATIONS confirmations at the last scan.
    this.settled = 0;
    // Reads a state part again when the store lost it: set by each scan.
    this.fetchState = null;
  }
  /** Ties this object to one account and pool. Another one clears it. */
  attach(binding, store) {
    if (this.binding !== binding) { this.clear(); this.binding = binding; }
    this.store = store;
  }
  get tailCount() { return this.pieces.reduce((n, p) => n + p.count, 0) + this.fresh.length; }
  get sealedSequence() { return this.chunkCount * (this.size ?? 0); }
  get sequence() { return this.sealedSequence + this.tailCount; }
  /** Counts as in an opening, at the end of the tail. */
  get counts() { return { notes: this.notes.count, nfs: this.nfs, seen: this.seen, mode: this.mode, history: this.history.count }; }
  get tail() { need(this.tailRows, 'tail not read'); return this.tailRows.length ? (this.fresh.length ? [...this.tailRows, ...this.fresh] : this.tailRows) : this.fresh; }

  /* --- Pages read when needed. --- */
  async loadIndex() {
    if (this.chunks) return this.chunks;
    need(this.indexName, 'chunk index');
    const bytes = await this.store.readPage(this.indexName);
    if (!bytes) throw Object.assign(Error('C7 pool state: the chunk index is missing or damaged'), { code: 'C7_PAGE_MISSING' });
    const index = decodeC7ChunkIndex(bytes);
    need(index.size === this.size && index.chunks.length === this.chunkCount, 'chunk index shape');
    this.chunks = index.chunks;
    return this.chunks;
  }
  async loadCaps() {
    if (this.notes.capsLoaded && this.history.capsLoaded) return;
    let caps = { notes: new C7Values(), history: new C7Values() };
    if (this.capsName) {
      const bytes = await this.store.readPage(this.capsName);
      if (!bytes) throw Object.assign(Error('C7 pool state: the subtree roots are missing or damaged'), { code: 'C7_PAGE_MISSING' });
      const c = decodeC7Caps(bytes); caps = { notes: new C7Values(c.notes), history: new C7Values(c.history) };
    }
    this.notes.loadCaps(caps.notes); this.history.loadCaps(caps.history);
  }
  async loadTail() {
    if (this.tailRows) return this.tail;
    const rows = [];
    for (const piece of this.pieces) {
      const bytes = await this.store.readPage(piece.name);
      if (!bytes) throw Object.assign(Error('C7 pool state: a tail piece is missing or damaged'), { code: 'C7_PAGE_MISSING' });
      const p = decodeC7TailPiece(bytes);
      need(p.first === this.sealedSequence + rows.length && p.rows.length === piece.count, 'tail piece place');
      p.rows.forEach((row, i) => rows.push({ ...row, sequence: p.first + i + 1 }));
      piece.end = p.end;
    }
    this.tailRows = rows;
    return this.tail;
  }

  /* --- Parts. --- */
  async readPart(name) { return this.store.readState(name); }
  async keepPart(name, bytes) { await this.store.writeState(name, bytes); }
  /** The state part of chunk `k`, from memory or from the store. Kept in memory among the ones used last, unless
   * `keep` is false. */
  async part(k, { keep = true } = {}) {
    let part = this.parts.get(k);
    if (part) { this.parts.delete(k); this.parts.set(k, part); return part; }
    const chunk = (await this.loadIndex())[k];
    need(chunk, 'chunk ' + k);
    let bytes = await this.readPart(chunk.state);
    // A part that the store lost or damaged is read again from where the last scan read them, and kept again.
    if (!bytes && this.fetchState) { bytes = await this.fetchState(k, chunk.state); if (bytes) await this.keepPart(chunk.state, bytes); }
    if (!bytes) throw Object.assign(Error('C7 pool state: the state part of chunk ' + k + ' is missing or damaged; scan again'), { code: 'C7_PART_MISSING', chunk: k });
    part = new C7StatePart(bytes);
    need(part.columns.count === this.size && part.index === k, 'stored state part');
    if (keep) { this.parts.set(k, part); if (this.parts.size > PARTS_KEPT) this.parts.delete(this.parts.keys().next().value); }
    return part;
  }

  /** The chunk that holds the value of ordinal `i` of a kind ('notes', 'nfs', 'history'), or -1 when the tail does. */
  async chunkOf(kind, i) {
    const chunks = await this.loadIndex();
    const first = c => kind === 'nfs' ? c.start.nfs - 1 : c.start[kind];
    const end = kind === 'nfs' ? this.sealedCounts.nfs - 1 : this.sealedCounts[kind];
    if (!chunks.length || i >= end) return -1;
    let lo = 0, hi = chunks.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >>> 1; if (first(chunks[mid]) <= i) lo = mid; else hi = mid - 1; }
    return lo;
  }

  /** The values of ordinals [from, to) of one kind, 'notes' (commitments) or 'history' (note roots), one after
   * another, from the parts and the tail. */
  async leaves(kind, from, to) {
    need(kind === 'notes' || kind === 'history', 'leaf kind');
    const out = new Uint8Array(32 * (to - from));
    let i = from;
    while (i < to) {
      const k = await this.chunkOf(kind, i);
      if (k < 0) break;
      const part = await this.part(k), first = this.chunks[k].start[kind], values = kind === 'notes' ? part.columns.cms : part.columns.roots;
      const n = Math.min(to - i, first + values.length / 32 - i);
      out.set(values.subarray(32 * (i - first), 32 * (i - first + n)), 32 * (i - from)); i += n;
    }
    if (i < to) {
      let ordinal = this.sealedCounts[kind];
      for (const row of await this.loadTail()) {
        const list = kind === 'notes' ? row.cms : row.noteRoot ? [row.noteRoot] : [];
        for (const v of list) { if (ordinal >= i && ordinal < to) out.set(v, 32 * (ordinal - from)); ordinal++; }
        if (ordinal >= to) break;
      }
      need(ordinal >= to, 'leaves past the end');
    }
    return out;
  }

  /** Transition `sequence` (1 for the first) as {sequence, form, rootIndex, nfs, cms, noteRoot}, with its height,
   * block and txid when the tail holds it. */
  async transition(sequence) {
    need(Number.isSafeInteger(sequence) && sequence >= 1 && sequence <= this.sequence, 'transition');
    if (sequence > this.sealedSequence) return (await this.loadTail())[sequence - this.sealedSequence - 1];
    const k = Math.floor((sequence - 1) / this.size), part = await this.part(k);
    return { sequence, ...part.columns.row(sequence - 1 - k * this.size) };
  }

  /** The transition that inserted `value` (32 bytes) of a kind, 'nfs' or 'notes': {sequence}, or null. Searches the
   * tail and then the parts, newest first, down to the transition after `from`. */
  async find(kind, value, { from = 0 } = {}) {
    need(kind === 'nfs' || kind === 'notes', 'value kind');
    const tail = await this.loadTail();
    for (let t = tail.length - 1; t >= 0 && tail[t].sequence > from; t--)
      for (const v of kind === 'nfs' ? tail[t].nfs : tail[t].cms) if (c7Compare(v, 0, value, 0) === 0) return { sequence: tail[t].sequence };
    for (let k = this.chunkCount - 1; k >= 0 && (k + 1) * this.size > from; k--) {
      const part = await this.part(k), columns = part.columns, values = kind === 'nfs' ? columns.nfs : columns.cms;
      const order = kind === 'nfs' ? part.nfSorted : part.cmSorted, at = c7LowerBound(values, order, value);
      if (at < order.length && c7Compare(values, 32 * order[at], value, 0) === 0) {
        const local = order[at], ends = kind === 'nfs' ? columns.nfEnd : columns.cmEnd;
        let lo = 0, hi = columns.count - 1;
        while (lo < hi) { const mid = (lo + hi) >>> 1; if (ends[mid] > local) hi = mid; else lo = mid + 1; }
        const sequence = k * this.size + lo + 1;
        return sequence > from ? { sequence } : null;
      }
    }
    return null;
  }

  /** The place of a root among the historical ones, the newest looked at first, or -1. */
  async historyIndexOf(root) {
    let ordinal = this.history.count;
    const tail = await this.loadTail();
    for (let t = tail.length - 1; t >= 0; t--) {
      const r = tail[t].noteRoot;
      if (!r) continue;
      ordinal--;
      if (c7Compare(r, 0, root, 0) === 0) return ordinal;
    }
    for (let k = this.chunkCount - 1; k >= 0; k--) {
      const part = await this.part(k), roots = part.columns.roots;
      for (let i = roots.length / 32 - 1; i >= 0; i--) if (c7Compare(roots, 32 * i, root, 0) === 0) return this.chunks[k].start.history + i;
    }
    return -1;
  }

  /** The path of note `position` in the note tree as it was with `count` notes, and its root then. */
  async notePath(position, count) {
    await this.loadCaps();
    return this.notes.pathAt(position, count, (a, b) => this.leaves('notes', a, b));
  }

  /** How many nullifiers and commitments transitions 1 to `s` inserted. */
  async #countsAt(s) {
    if (s >= this.sealedSequence) {
      let nfs = this.sealedCounts.nfs - 1, cms = this.sealedCounts.seen - 1;
      if (s > this.sealedSequence) for (const row of (await this.loadTail()).slice(0, s - this.sealedSequence)) { nfs += row.nfs.length; cms += row.cms.length; }
      return { nfs, cms };
    }
    const chunks = await this.loadIndex(), k = Math.floor(s / this.size), i = s - k * this.size, start = chunks[k].start;
    if (!i) return { nfs: start.nfs - 1, cms: start.seen - 1 };
    const c = (await this.part(k)).columns;
    return { nfs: start.nfs - 1 + c.nfEnd[i - 1], cms: start.seen - 1 + c.cmEnd[i - 1] };
  }
  /** The nullifiers and the commitments that transitions `from` + 1 to `to` inserted, one after another, with their
   * counts. With `tree`, each list starts with value 0 and has room after it, as C7IndexedTree.fromValues takes it. */
  async indexedValues(from, to, { tree = false, onProgress } = {}) {
    need(Number.isSafeInteger(from) && from >= 0 && from <= to && to <= this.sequence, 'transitions');
    const a = await this.#countsAt(from), b = await this.#countsAt(to), lead = tree ? 1 : 0;
    const count = { nfs: lead + b.nfs - a.nfs, cms: lead + b.cms - a.cms };
    const out = { count, nfs: new Uint8Array(32 * (tree ? c7IndexedRoom(count.nfs) : count.nfs)), cms: new Uint8Array(32 * (tree ? c7IndexedRoom(count.cms) : count.cms)) };
    const at = { nfs: 32 * lead, cms: 32 * lead };
    let s = from;
    while (s < to && s < this.sealedSequence) {
      const k = Math.floor(s / this.size), first = k * this.size, c = (await this.part(k, { keep: false })).columns;
      const i0 = s - first, i1 = Math.min(to, first + this.size) - first;
      for (const [key, values, [v0], [, v1]] of [['nfs', c.nfs, c.nfsOf(i0), c.nfsOf(i1 - 1)], ['cms', c.cms, c.cmsOf(i0), c.cmsOf(i1 - 1)]]) {
        out[key].set(values.subarray(32 * v0, 32 * v1), at[key]); at[key] += 32 * (v1 - v0);
      }
      s = first + i1;
      onProgress?.({ phase: 'values', chunk: k + 1, chunks: this.chunkCount });
    }
    if (s < to) for (const row of (await this.loadTail()).slice(s - this.sealedSequence, to - this.sealedSequence)) {
      for (const v of row.nfs) { out.nfs.set(v, at.nfs); at.nfs += 32; }
      for (const v of row.cms) { out.cms.set(v, at.cms); at.cms += 32; }
    }
    need(at.nfs === 32 * count.nfs && at.cms === 32 * count.cms, 'indexed values');
    return out;
  }

  /** The public world at the end of the tail, which must have the opening `opening`, for the transactions built on
   * it. Its indexed trees are a base at a settled transition and a layer over it to the end of the tail. The base
   * comes from memory, from a saved level set (the newest first) or from the values of the pool, in that order: a
   * source whose trees do not give the opening is dropped and the next one is tried. The base moves to the last
   * settled transition when it is levelsEvery transitions behind it; the scanner then keeps its levels (levelPages).
   * `onProgress(p)` is told how far it went; `pace()`, awaited between steps of hashing, may throw to stop. */
  async publicWorld(opening, { onProgress, pace } = {}) {
    const expected = typeof opening === 'string' ? opening : c7HexOf(opening);
    await this.loadCaps();
    const target = this.sequence, settled = Math.min(target, Math.max(this.settled, this.sealedSequence));
    for (const source of ['memory', ...this.levels.filter(set => set.sequence <= target), 'values']) {
      if (source === 'memory' && !(this.world && this.world.base.sequence <= target)) continue;
      const trees = await this.#indexed(source, target, settled, { onProgress, pace });
      if (!trees) continue;
      const world = new C7PoolWorld(this, { notes: this.notes, history: this.history, nfs: trees.nfs, seen: trees.seen, mode: this.mode });
      if (c7HexOf(world.opening()) === expected) return world;
      this.world = null; this.levelsPending = false;
      if (typeof source === 'object') this.#dropLevels(source);
    }
    need(false, 'state opening');
  }
  /** The layer of the indexed trees at transition `target`, from `source`: 'memory', a level set or 'values'. Null
   * when a level set cannot be read: it is dropped. */
  async #indexed(source, target, settled, { onProgress, pace }) {
    let w = source === 'memory' ? this.world : null;
    const step = phase => async (done, total) => { onProgress?.({ phase, done, total }); await pace?.(); };
    if (!w) {
      const set = typeof source === 'object' ? source : null;
      let pages = null;
      if (set) {
        onProgress?.({ phase: 'levels' });
        pages = await this.#readLevels(set);
        if (!pages) { this.#dropLevels(set); return null; }
      }
      const at = set ? set.sequence : settled, values = await this.indexedValues(0, at, { tree: true, onProgress });
      const build = (kind, key) => C7IndexedTree.fromValues(kind, values[key], values.count[key], { pages: pages?.[key] ?? null, pace: step('indexed-trees') });
      let base;
      try { base = { nfs: await build('nf', 'nfs'), seen: await build('cm', 'cms'), sequence: at }; }
      catch (e) { if (set && /indexed page/.test(e?.message)) { this.#dropLevels(set); return null; } throw e; }
      w = this.world = { base, layer: null };
      this.levelsPending = !set;
    }
    let moving = true;
    try {
      if (settled - w.base.sequence >= this.levelsEvery) {
        const v = await this.indexedValues(w.base.sequence, settled, { onProgress });
        w.layer = null;
        await w.base.nfs.insertMany(v.nfs, step('settling')); await w.base.seen.insertMany(v.cms, step('settling'));
        w.base.sequence = settled; this.levelsPending = true;
      }
      moving = false;
      if (w.layer && w.layer.sequence > target) w.layer = null;
      w.layer ??= { nfs: w.base.nfs.fork(), seen: w.base.seen.fork(), sequence: w.base.sequence };
      if (w.layer.sequence < target) {
        const v = await this.indexedValues(w.layer.sequence, target, { onProgress });
        await w.layer.nfs.insertMany(v.nfs, step('applying')); await w.layer.seen.insertMany(v.cms, step('applying'));
        w.layer.sequence = target;
      }
    } catch (e) {
      // Trees left half changed are not used again.
      if (moving) { this.world = null; this.levelsPending = false; } else w.layer = null;
      throw e;
    }
    return w.layer;
  }
  /** The pages of a level set, or null when one is missing or damaged. */
  async #readLevels(set) {
    const read = async names => { const out = []; for (const name of names) { const bytes = await this.store.readPage(name); if (!bytes) return null; out.push(bytes); } return out; };
    const nfs = await read(set.nfs), cms = nfs && await read(set.seen);
    if (nfs && cms) return { nfs, cms };
    // A page that another tab removed after it published a newer head: that head is read again.
    if (await this.store.headChanged()) throw Object.assign(Error('C7 pool state: the pool state changed in another tab; retry'), { code: 'C7_HEAD_RACE' });
    return null;
  }
  #dropLevels(set) {
    if (!this.levels.includes(set)) return;
    this.levels = this.levels.filter(s => s !== set); this.dropped.push(...set.nfs, ...set.seen);
  }
  /** When the base has levels that no saved set holds: their pages, as [name, bytes], and the names of the pages let
   * go. The saved sets become the new one and, of the ones before it, the newest at or below the sealed point, or
   * else the newest. Null when there is nothing to save. */
  levelPages() {
    const base = this.world?.base;
    if (!this.levelsPending || !base) return null;
    const pages = [], names = tree => tree.pages().map(bytes => { const name = c7Sha256Hex(bytes); pages.push([name, bytes]); return name; });
    const set = { sequence: base.sequence, nfs: names(base.nfs), seen: names(base.seen) };
    const older = this.levels.filter(s => s.sequence < set.sequence), keep = older.find(s => s.sequence <= this.sealedSequence) ?? older[0];
    const dropped = this.levels.filter(s => s !== keep).flatMap(s => [...s.nfs, ...s.seen]);
    this.levels = keep ? [set, keep] : [set];
    return { pages, dropped };
  }
  /** A reorganization took back the transitions after `sequence`: the layer of the indexed trees goes. The base in
   * memory and the saved level sets stay even when they are later. They hold only the values of the transitions, and
   * the scanner cuts where it last knew a block, often well before the blocks that changed; a reorganization that
   * did not change those values leaves them right. The opening of the state decides (publicWorld): a base that does
   * not give it is dropped there, and the next source is tried. */
  cutIndexed(sequence) {
    const w = this.world;
    if (w?.layer && w.layer.sequence > sequence) w.layer = null;
  }
  /** Forgets the indexed trees and their saved levels: another pool history. Returns the names of the pages let go. */
  dropIndexed() {
    const names = this.levels.flatMap(s => [...s.nfs, ...s.seen]);
    this.world = null; this.levelsPending = false; this.levels = [];
    return names;
  }
}

/** The public trees at one state, for one transition on top: four trees and the mode, as C7PublicWorld, with the
 * note tree and the history tree kept by subtrees. Its transcript is byte for byte the one of C7PublicWorld. */
export class C7PoolWorld {
  constructor(pool, { notes, history, nfs, seen, mode }) {
    Object.assign(this, { pool, notes, history, nfs, seen, mode });
    // Roots of the note tree added on this world, after those of the pool.
    this.added = [];
  }
  get noteCount() { return this.notes.count; }
  opening() {
    return concatBytes(this.notes.root, this.nfs.root, this.seen.root, le32(this.notes.count), le32(this.nfs.count), le32(this.seen.count),
      Uint8Array.of(this.mode), this.history.root, le32(this.history.count));
  }
  /** A world on top of this one: this one is read and stays as it is. */
  fork() {
    return new C7PoolWorld(this.pool, { notes: this.notes.copy(), history: this.history.copy(), nfs: this.nfs.fork(), seen: this.seen.fork(), mode: this.mode });
  }
  historyIndexOf(root) { return this.pool.historyIndexOf(root); }
  async #historyPath(index) {
    const known = this.pool.history.count;
    return (await this.history.pathAt(index, this.history.count, async (a, b) => {
      const out = new Uint8Array(32 * (b - a)), inPool = Math.min(b, known);
      if (inPool > a) out.set(await this.pool.leaves('history', a, inPool), 0);
      for (let i = Math.max(a, known); i < b; i++) out.set(this.added[i - known], 32 * (i - a));
      return out;
    })).path;
  }
  /** The transcript of a transition, as C7PublicWorld.transition gives it, applied to this world. */
  async transition({ form, cms, nfs, rootIndex }) {
    need(C7_FORMS.includes(form), 'form');
    const f = C7_FORMS.indexOf(form), dep = f < 2, join = form === 'J2', old = this.opening(), parts = [];
    need(cms.length === C7_FORM_CREATED[f] && nfs.length === C7_FORM_SPENT[f], 'transition shape');
    need(this.mode === Number(form !== 'D0'), 'mode');
    if (!dep) {
      need(Number.isInteger(rootIndex) && rootIndex >= 0 && rootIndex < this.history.count, 'historical root');
      parts.push(le32(rootIndex), ...await this.#historyPath(rootIndex));
    }
    need(new Set(nfs.map(c7HexOf)).size === nfs.length, 'duplicate nullifiers');
    for (const nf of nfs) parts.push(this.nfs.insert(decodeField(nf)));
    for (const cm of cms) {
      need(this.notes.count <= 0xfffffffd && decodeField(cm) > 0n, 'note capacity/value');
      parts.push(...this.notes.nextPath()); this.notes.append(cm); parts.push(this.seen.insert(decodeField(cm)));
    }
    if (cms.length) {
      need(this.history.count < 0xffffffff, 'historical capacity');
      const root = this.notes.root;
      parts.push(...this.history.nextPath()); this.history.append(root); this.added.push(root);
    }
    this.mode = Number(form !== 'W_full_no_change');
    const raw = concatBytes(Uint8Array.of(join ? 3 : 2, f), old, this.opening(), ...(dep ? [ZERO] : nfs), ...cms, ...parts);
    need(raw.length <= 15360, 'transcript capacity');
    return raw;
  }
}
