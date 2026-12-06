/* Indexed trees of the C7 pool state (the nullifiers and the commitments seen), kept by levels.
 *
 * Leaf i of an indexed tree is the NIP-043 leaf of value i, the next larger value and the index of that one: the
 * values in the order they were inserted, linked in value order, with value 0 at index 0. A tree keeps the values,
 * the links and the nodes from level 3 up, 8 bytes per leaf. The leaves and the two levels over them are hashed again
 * when a path or a change needs them, 8 leaves at a time.
 *
 * An insertion changes two leaves: the one before the new value, which now links to it, and the new one. Applied in
 * a batch, the nodes that several changes share are hashed once. A layer holds the changes of a few transitions over
 * a tree that it reads and never writes: the transitions that may still be reorganized, and the one being built.
 *
 * The levels are saved in pages of 2^17 leaves: the nodes of levels 3 to 17 under one node of level 17. The levels
 * above are hashed again from the pages.
 *
 * Height 32 and CP1 nodes: the trees of `Indexed` in c7-transaction.js, whose transcripts these give byte for byte.
 */
import { poolTreeNode } from './pool-state.js';
import { encodeField, poseidonBytes } from './poseidon.js';
import { c7EmptyRoots } from './c7-pool-tree.js';

/** Levels below this one are hashed again when needed: a group of 2^3 leaves. */
export const C7_INDEXED_LOW = 3;
/** Levels of a saved page above C7_INDEXED_LOW: a page holds the nodes under one node of level 17. */
export const C7_INDEXED_PAGE_HEIGHT = 14;
const LOW = C7_INDEXED_LOW, GROUP = 1 << LOW, TOP = LOW + C7_INDEXED_PAGE_HEIGHT, PAGE_NODES = 1 << C7_INDEXED_PAGE_HEIGHT;
const MAGIC = [0x4e, 0x49, 0x4c, 0x31]; // 'NIL1'
// Groups, or nodes, hashed between two calls of `pace`.
const STEP = 256;
const ZERO = new Uint8Array(32);
const need = (ok, why) => { if (!ok) throw Error('C7 indexed tree: ' + why); };
const compare = (a, ai, b, bi) => { for (let k = 0; k < 32; k++) { const d = a[ai + k] - b[bi + k]; if (d) return d; } return 0; };
const prefix = (b, a) => ((((b[a] * 256 + b[a + 1]) * 256 + b[a + 2]) * 256 + b[a + 3]) * 256 + b[a + 4]) * 256 + b[a + 5];
const le32 = n => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n, true); return b; };
const concat = (...parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; };
const TAGS = { nf: new TextEncoder().encode('NIP043/nfleaf'), cm: new TextEncoder().encode('NIP043/cmleaf') };
const asBytes = value => typeof value === 'bigint' ? encodeField(value) : (need(value instanceof Uint8Array && value.length === 32, 'value'), value);
/** Room for the entries of a tree of `count` leaves and for the insertions of a session after them. */
export const c7IndexedRoom = count => count + (count >> 4) + 64;

/** Bytes that grow: entries of `width` bytes, set at any index up to the end. */
class Grow {
  constructor(width, capacity = 64, bytes = null, count = 0) { this.width = width; this.bytes = bytes ?? new Uint8Array(width * capacity); this.count = count; }
  reserve(count) {
    if (count * this.width <= this.bytes.length) return;
    const next = new Uint8Array(Math.max(count, Math.ceil(1.25 * this.bytes.length / this.width), 64) * this.width);
    next.set(this.bytes.subarray(0, this.count * this.width)); this.bytes = next;
  }
  at(i) { return this.bytes.subarray(this.width * i, this.width * i + this.width); }
  set(i, value) { need(i <= this.count, 'level slot'); this.reserve(i + 1); this.bytes.set(value, this.width * i); if (i === this.count) this.count++; }
}

/** What a tree and a layer share: the leaves, the paths and the insertions, over the reads and writes of each. */
class IndexedBase {
  constructor(kind) { need(kind === 'nf' || kind === 'cm', 'kind'); this.kind = kind; this.tag = TAGS[kind]; this.empty = c7EmptyRoots(); }
  /** Number of stored nodes of level `l` (from LOW): the ones over at least one leaf. */
  nodesAt(l) { return Math.ceil(this.count / 2 ** l); }
  leaf(i) {
    if (i >= this.count) return ZERO;
    const next = this.nextOf(i);
    return poseidonBytes(concat(this.tag, this.value(i), this.value(next), le32(next)));
  }
  /** The levels 0 to LOW of group `g`: its leaves, then the nodes over them. */
  group(g) {
    const rows = [[]];
    for (let i = 0; i < GROUP; i++) rows[0].push(this.leaf(g * GROUP + i));
    for (let l = 0; l < LOW; l++) {
      const below = rows[l], row = [];
      for (let k = 0; k < below.length; k += 2) row.push(poolTreeNode(below[k], below[k + 1]));
      rows.push(row);
    }
    return rows;
  }
  /** Node `k` of level `l` (LOW to 32). */
  node(l, k) { return k < this.nodesAt(l) ? this.stored(l, k) : this.empty[l]; }
  get root() { return this.node(32, 0); }
  /** The siblings of leaf `i` from the leaves up, copied: later changes do not reach them. */
  path(i) {
    need(Number.isInteger(i) && i >= 0 && i <= 0xffffffff, 'tree slot');
    const rows = this.group(Math.floor(i / GROUP)), out = [];
    for (let l = 0; l < LOW; l++) out.push(rows[l][((i >>> l) ^ 1) & (GROUP / 2 ** l - 1)].slice());
    for (let l = LOW; l < 32; l++) out.push(this.node(l, Math.floor(i / 2 ** l) ^ 1).slice());
    return out;
  }
  /** The nodes of level `l` + 1 over the nodes `dirty` of level `l` (sorted), hashed again; their places. */
  levelUp(l, dirty) {
    const up = [];
    for (const k of dirty) { const p = Math.floor(k / 2); if (up.at(-1) !== p) up.push(p); }
    for (const p of up) this.store(l + 1, p, poolTreeNode(this.node(l, 2 * p), this.node(l, 2 * p + 1)));
    return up;
  }
  /** Hashes again the groups `groups` and the nodes over them, each once. `pace(done, total)`, when given, is
   * awaited every few groups and may throw to stop: the tree is then left half changed. */
  async rehash(groups, pace) {
    let dirty = [...new Set(groups)].sort((a, b) => a - b);
    for (let i = 0; i < dirty.length; i++) {
      this.store(LOW, dirty[i], this.group(dirty[i])[LOW][0]);
      if (pace && i % STEP === STEP - 1) await pace(i + 1, dirty.length);
    }
    for (let l = LOW; l < 32; l++) { dirty = this.levelUp(l, dirty); if (pace && dirty.length >= STEP) await pace(); }
  }
  /** The entry before `value` (32 bytes, canonical) in value order, the one after it, and the index of the new leaf. */
  link(value) {
    need(this.count < 0xffffffff && compare(value, 0, ZERO, 0) > 0, 'indexed duplicate/range');
    const index = this.before(value), nextIndex = this.nextOf(index);
    need(nextIndex === 0 || compare(value, 0, this.value(nextIndex), 0) < 0, 'indexed ordering');
    return { index, nextIndex, n: this.count };
  }
  /** Inserts one value and returns its part of the transcript: the entry before it, its path, and the path of the
   * new leaf after the entry before changed. That path does not depend on the new leaf, so it is taken after both
   * changes. */
  insert(value) {
    const v = asBytes(value), { index, nextIndex, n } = this.link(v);
    const entry = concat(le32(index), this.value(index), this.value(nextIndex), le32(nextIndex)), beforePath = this.path(index);
    this.setNext(index, n); this.append(v, nextIndex);
    let dirty = [...new Set([Math.floor(index / GROUP), Math.floor(n / GROUP)])].sort((a, b) => a - b);
    for (const g of dirty) this.store(LOW, g, this.group(g)[LOW][0]);
    for (let l = LOW; l < 32; l++) dirty = this.levelUp(l, dirty);
    return concat(entry, ...beforePath, ...this.path(n));
  }
  /** Inserts values one after another, a list or 32-byte values one after another, and hashes the changed nodes
   * once, at the end. `pace` as in rehash. */
  async insertMany(values, pace) {
    const list = values instanceof Uint8Array ? (need(values.length % 32 === 0, 'values'), Array.from({ length: values.length / 32 }, (_, i) => values.subarray(32 * i, 32 * i + 32))) : values;
    const groups = [];
    for (const value of list) {
      const v = asBytes(value), { index, nextIndex, n } = this.link(v);
      this.setNext(index, n); this.append(v, nextIndex);
      groups.push(Math.floor(index / GROUP), Math.floor(n / GROUP));
    }
    if (groups.length) await this.rehash(groups, pace);
  }
  /** A layer over this tree, for transitions that this tree must not keep. */
  fork() { return new C7IndexedLayer(this); }
}

/** An indexed tree held whole: values, links and levels in typed arrays. */
export class C7IndexedTree extends IndexedBase {
  /** The tree of value 0 alone. */
  constructor(kind) {
    super(kind);
    this.values = new Grow(32); this.values.set(0, ZERO);
    this.next = new Uint32Array(64); this.count = 1;
    this.levels = []; for (let l = LOW; l <= 32; l++) this.levels[l] = new Grow(32);
    // Indices by value: `order` as it was sorted last, and the ones inserted since in `recent`.
    this.order = Uint32Array.of(0); this.recent = [];
    this.store(LOW, 0, this.group(0)[LOW][0]);
    let dirty = [0]; for (let l = LOW; l < 32; l++) dirty = this.levelUp(l, dirty);
  }
  value(i) { return this.values.at(i); }
  nextOf(i) { return this.next[i]; }
  setNext(i, j) { this.next[i] = j; }
  stored(l, k) { return this.levels[l].at(k); }
  store(l, k, bytes) { this.levels[l].set(k, bytes); }
  append(value, next) {
    const n = this.count;
    this.values.set(n, value);
    if (n >= this.next.length) { const grown = new Uint32Array(Math.ceil(1.25 * this.next.length) + 64); grown.set(this.next); this.next = grown; }
    this.next[n] = next; this.count++;
    // Kept sorted; merged into `order` when it grows.
    let lo = 0, hi = this.recent.length;
    while (lo < hi) { const mid = (lo + hi) >>> 1; if (compare(this.values.bytes, 32 * this.recent[mid], value, 0) < 0) lo = mid + 1; else hi = mid; }
    this.recent.splice(lo, 0, n);
    if (this.recent.length > 4096) this.merge();
  }
  merge() {
    const order = new Uint32Array(this.order.length + this.recent.length), v = this.values.bytes;
    let a = 0, b = 0, o = 0;
    while (a < this.order.length || b < this.recent.length) {
      if (b >= this.recent.length || (a < this.order.length && compare(v, 32 * this.order[a], v, 32 * this.recent[b]) < 0)) order[o++] = this.order[a++];
      else order[o++] = this.recent[b++];
    }
    this.order = order; this.recent = [];
  }
  /** The index of the largest value below `value`; a value already there is refused. */
  before(value) {
    const v = this.values.bytes;
    const below = list => {
      let lo = 0, hi = list.length;
      while (lo < hi) { const mid = (lo + hi) >>> 1; if (compare(v, 32 * list[mid], value, 0) < 0) lo = mid + 1; else hi = mid; }
      need(lo === list.length || compare(v, 32 * list[lo], value, 0) !== 0, 'indexed duplicate/range');
      return lo ? list[lo - 1] : -1;
    };
    const a = below(this.order), b = below(this.recent);
    return b >= 0 && (a < 0 || compare(v, 32 * b, v, 32 * a) > 0) ? b : a;
  }

  /** The tree of `values` (32-byte canonical values, one after another) inserted one after another into the tree of
   * value 0, built at once: see fromValues. */
  static async build(kind, values, options = {}) {
    need(values instanceof Uint8Array && values.length % 32 === 0 && values.length / 32 < 0xffffffff, 'values');
    const count = values.length / 32 + 1, bytes = new Uint8Array(32 * c7IndexedRoom(count));
    bytes.set(values, 32);
    return C7IndexedTree.fromValues(kind, bytes, count, options);
  }
  /** The tree whose values, in the order they were inserted, are the first `count` of `bytes`: value 0 first, then
   * the others. `bytes` is kept, not copied, and the room after the values takes later insertions. Sorting links
   * the values, and the tree is hashed level by level, about one hash per leaf and one per node. With `pages`, the
   * saved pages of that tree (see `pages`), only the levels above the pages are hashed. `pace(done, total)`, when
   * given, is awaited every few groups and may throw to stop. */
  static async fromValues(kind, bytes, count, { pages = null, pace } = {}) {
    need(bytes instanceof Uint8Array && Number.isSafeInteger(count) && count >= 1 && count < 0xffffffff && bytes.length % 32 === 0 && bytes.length >= 32 * count && compare(bytes, 0, ZERO, 0) === 0, 'values');
    const tree = new C7IndexedTree(kind), room = bytes.length / 32;
    tree.values = new Grow(32, 0, bytes, count); tree.count = count; tree.next = new Uint32Array(Math.max(64, room));
    // Sorted by the first six bytes, then by all of them.
    const keys = new Float64Array(count), order = new Uint32Array(count);
    for (let i = 0; i < count; i++) { keys[i] = prefix(bytes, 32 * i); order[i] = i; }
    order.sort((x, y) => keys[x] - keys[y] || compare(bytes, 32 * x, bytes, 32 * y));
    need(order[0] === 0, 'indexed duplicate/range');
    for (let k = 0; k + 1 < count; k++) { need(compare(bytes, 32 * order[k], bytes, 32 * order[k + 1]) !== 0, 'indexed duplicate/range'); tree.next[order[k]] = order[k + 1]; }
    tree.next[order[count - 1]] = 0;
    tree.order = order; tree.recent = [];
    for (let l = LOW; l <= 32; l++) tree.levels[l] = new Grow(32, Math.max(1, Math.ceil(room / 2 ** l)));
    const groups = Math.ceil(count / GROUP);
    if (pages) tree.readPages(pages);
    else for (let g = 0; g < groups; g++) {
      tree.levels[LOW].set(g, tree.group(g)[LOW][0]);
      if (pace && g % STEP === STEP - 1) await pace(g + 1, groups);
    }
    // The levels above, from LOW or from the top of the pages.
    for (let l = pages ? TOP : LOW, done = 0; l < 32; l++) {
      const below = tree.levels[l], above = tree.levels[l + 1], nodes = tree.nodesAt(l + 1);
      for (let k = 0; k < nodes; k++) {
        above.set(k, poolTreeNode(below.at(2 * k), 2 * k + 1 < below.count ? below.at(2 * k + 1) : tree.empty[l]));
        if (pace && ++done % (4 * STEP) === 0) await pace(groups, groups);
      }
    }
    return tree;
  }

  /** The saved pages of the levels: page `j` holds the nodes of levels LOW to TOP under node `j` of level TOP. */
  pages() {
    const out = [];
    for (let j = 0; j < this.nodesAt(TOP); j++) {
      const parts = [Uint8Array.from(MAGIC), Uint8Array.of(this.kind === 'nf' ? 0 : 1), le32(this.count), le32(j)];
      for (let l = LOW; l <= TOP; l++) {
        const width = PAGE_NODES >>> (l - LOW), first = j * width, end = Math.min(first + width, this.nodesAt(l));
        parts.push(this.levels[l].bytes.subarray(32 * first, 32 * end));
      }
      out.push(concat(...parts));
    }
    return out;
  }
  /** Takes the levels LOW to TOP from saved pages of a tree with these values. A page of another tree is refused. */
  readPages(pages) {
    need(Array.isArray(pages) && pages.length === this.nodesAt(TOP), 'indexed page count');
    pages.forEach((bytes, j) => {
      need(bytes instanceof Uint8Array && bytes.length >= 13 && MAGIC.every((b, i) => bytes[i] === b), 'indexed page magic');
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
      need(bytes[4] === (this.kind === 'nf' ? 0 : 1) && view.getUint32(5, true) === this.count && view.getUint32(9, true) === j, 'indexed page header');
      let at = 13;
      for (let l = LOW; l <= TOP; l++) {
        const width = PAGE_NODES >>> (l - LOW), first = j * width, end = Math.min(first + width, this.nodesAt(l)), level = this.levels[l];
        need(level.count === first && at + 32 * (end - first) <= bytes.length, 'indexed page length');
        level.reserve(end); level.bytes.set(bytes.subarray(at, at + 32 * (end - first)), 32 * first); level.count = end;
        at += 32 * (end - first);
      }
      need(at === bytes.length, 'indexed page length');
    });
  }
}

/** Changes over a tree that is read and never written: the values added, the links changed and the nodes hashed
 * again, in maps. */
export class C7IndexedLayer extends IndexedBase {
  constructor(under) {
    super(under.kind);
    this.under = under; this.first = under.count; this.count = under.count;
    this.added = []; this.links = new Map(); this.nodes = Array.from({ length: 33 }, () => new Map());
    this.sorted = [];
  }
  value(i) { return i < this.first ? this.under.value(i) : this.added[i - this.first].value; }
  nextOf(i) { const own = this.links.get(i); return own !== undefined ? own : i < this.first ? this.under.nextOf(i) : this.added[i - this.first].next; }
  setNext(i, j) { this.links.set(i, j); }
  stored(l, k) { return this.nodes[l].get(k) ?? this.under.node(l, k); }
  store(l, k, bytes) { this.nodes[l].set(k, bytes); }
  append(value, next) {
    const n = this.count;
    this.added.push({ value: value.slice(), next }); this.count++;
    let lo = 0, hi = this.sorted.length;
    while (lo < hi) { const mid = (lo + hi) >>> 1; if (compare(this.value(this.sorted[mid]), 0, value, 0) < 0) lo = mid + 1; else hi = mid; }
    this.sorted.splice(lo, 0, n);
  }
  before(value) {
    const deep = this.under.before(value);
    let lo = 0, hi = this.sorted.length;
    while (lo < hi) { const mid = (lo + hi) >>> 1; if (compare(this.value(this.sorted[mid]), 0, value, 0) < 0) lo = mid + 1; else hi = mid; }
    need(lo === this.sorted.length || compare(this.value(this.sorted[lo]), 0, value, 0) !== 0, 'indexed duplicate/range');
    const own = lo ? this.sorted[lo - 1] : -1;
    return own >= 0 && compare(this.value(own), 0, this.value(deep), 0) > 0 ? own : deep;
  }
}
