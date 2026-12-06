/* Append-only trees of the C7 pool state (the note tree and the history of its roots), kept by subtrees.
 *
 * A tree is its frontier and the roots of its complete subtrees of 1024 leaves. The frontier appends a leaf with
 * about one hash and gives the root with at most 32. A subtree root never changes once its subtree is complete. The
 * path of a leaf is computed by rebuilding its subtree from its leaves, which the caller reads from wherever it keeps
 * them, and the levels above the subtrees from their roots. No tree is held whole, in memory or in storage.
 *
 * Height 32, CP1 nodes (NIP-043): the same trees as the Sparse trees of c7-transaction.js.
 */
import { poolTreeNode } from './pool-state.js';

export const C7_SUBTREE_HEIGHT = 10;
export const C7_SUBTREE_LEAVES = 1 << C7_SUBTREE_HEIGHT;
const SUB = C7_SUBTREE_LEAVES;
const need = (ok, why) => { if (!ok) throw Error('C7 pool tree: ' + why); };

let EMPTY;
/** The root of an empty subtree of each height, 0 to 32. */
export function c7EmptyRoots() {
  if (!EMPTY) { EMPTY = [new Uint8Array(32)]; for (let i = 0; i < 32; i++) EMPTY.push(poolTreeNode(EMPTY[i], EMPTY[i])); }
  return EMPTY;
}

/** Bytes that grow at the end: values of 32 bytes in order, without one object per value. */
export class C7Values {
  constructor(bytes = new Uint8Array(0), count = bytes.length / 32) { this.bytes = bytes; this.count = count; }
  at(i) { return this.bytes.subarray(32 * i, 32 * i + 32); }
  push(value) {
    if (32 * (this.count + 1) > this.bytes.length) {
      const next = new Uint8Array(Math.max(1024, 2 * this.bytes.length, 32 * (this.count + 1))); next.set(this.bytes.subarray(0, 32 * this.count)); this.bytes = next;
    }
    this.bytes.set(value, 32 * this.count++);
  }
  append(values) {
    const n = values.length / 32;
    if (32 * (this.count + n) > this.bytes.length) {
      const next = new Uint8Array(Math.max(1024, 2 * this.bytes.length, 32 * (this.count + n))); next.set(this.bytes.subarray(0, 32 * this.count)); this.bytes = next;
    }
    this.bytes.set(values, 32 * this.count); this.count += n;
  }
  truncate(count) { need(count <= this.count, 'truncate'); this.count = count; }
  range(from, to) { return this.bytes.subarray(32 * from, 32 * to); }
  get used() { return this.bytes.subarray(0, 32 * this.count); }
}

/** The levels of a subtree of 2^10 leaves from its first `leaves.length / 32` leaves, the rest empty: level 0 is the
 * leaves and level 10 its root. */
export function c7SubtreeLevels(leaves) {
  const E = c7EmptyRoots(), levels = [leaves];
  let row = leaves, width = leaves.length / 32;
  need(width >= 1 && width <= SUB && Number.isInteger(width), 'subtree width');
  for (let level = 0; level < C7_SUBTREE_HEIGHT; level++) {
    const above = Math.ceil(width / 2), next = new Uint8Array(32 * above);
    for (let k = 0; k < above; k++) {
      const left = row.subarray(64 * k, 64 * k + 32), right = 2 * k + 1 < width ? row.subarray(64 * k + 32, 64 * k + 64) : E[level];
      next.set(poolTreeNode(left, right), 32 * k);
    }
    levels.push(next); row = next; width = above;
  }
  return levels;
}

/** An append-only tree of height 32 by its frontier and its subtree roots. */
export class C7AppendTree {
  /** `frontier` is {count, ommers}: for each set bit L of count, from the lowest, the root of the complete subtree of
   * 2^L leaves to the left of the next leaf. `caps` holds the roots of the complete subtrees of 1024 leaves from
   * subtree `capsFrom` on (all of them by default). With `capsFrom` above 0 the older roots are not loaded: the
   * tree appends and gives its root, and loadCaps() completes it before it gives a path. */
  constructor(frontier = { count: 0, ommers: [] }, caps = new C7Values(), capsFrom = 0) {
    need(Number.isSafeInteger(frontier.count) && frontier.count >= 0 && frontier.count < 2 ** 32, 'frontier count');
    this.count = frontier.count; this.left = new Array(33);
    let n = this.count, k = 0;
    for (let level = 0; level < 32; level++, n = Math.floor(n / 2)) if (n % 2) { need(frontier.ommers[k]?.length === 32, 'frontier node'); this.left[level] = frontier.ommers[k++]; }
    need(k === frontier.ommers.length, 'frontier shape');
    const complete = Math.floor(this.count / SUB);
    need(caps instanceof C7Values && Number.isSafeInteger(capsFrom) && capsFrom >= 0 && capsFrom <= complete && caps.count >= complete - capsFrom, 'subtree roots');
    // A copy: the roots given may go further, on a chain that a reorganization replaced.
    this.capsFrom = capsFrom;
    this.caps = new C7Values(caps.bytes.slice(0, 32 * (complete - capsFrom)), complete - capsFrom);
    // The levels above the subtrees for one size of the tree, kept for the next path at that size.
    this.upper = null;
  }
  get capsLoaded() { return this.capsFrom === 0; }
  /** Gives the roots of the subtrees before the ones this tree has: `all` from subtree 0, at least up to here. */
  loadCaps(all) {
    if (this.capsFrom === 0) return;
    need(all instanceof C7Values && all.count >= this.capsFrom, 'subtree roots');
    const merged = new C7Values(new Uint8Array(32 * (this.capsFrom + this.caps.count)), 0);
    merged.append(all.range(0, this.capsFrom)); merged.append(this.caps.used);
    this.caps = merged; this.capsFrom = 0; this.upper = null;
  }
  /** The tree with `count` leaves, from the roots of its complete subtrees and the leaves of the last one. */
  static async at(count, caps, leaves) {
    const complete = Math.floor(count / SUB), rest = count - complete * SUB;
    need(caps instanceof C7Values && caps.count >= complete, 'subtree roots');
    // The frontier of the subtree roots, as leaves of a tree of height 22, gives the left subtrees from level 10 up.
    const top = new C7AppendTree();
    for (let i = 0; i < complete; i++) top.append(caps.at(i));
    const low = new C7AppendTree();
    if (rest) { const values = await leaves(complete * SUB, count); need(values.length === 32 * rest, 'subtree leaves'); for (let i = 0; i < rest; i++) low.append(values.subarray(32 * i, 32 * i + 32)); }
    const ommers = [];
    for (let level = 0; level < 32; level++) {
      const bit = Math.floor(count / 2 ** level) % 2;
      if (bit) ommers.push(level < C7_SUBTREE_HEIGHT ? low.left[level] : top.left[level - C7_SUBTREE_HEIGHT]);
    }
    return new C7AppendTree({ count, ommers }, caps, 0);
  }
  get frontier() {
    const ommers = [];
    for (let level = 0, n = this.count; level < 32; level++, n = Math.floor(n / 2)) if (n % 2) ommers.push(this.left[level]);
    return { count: this.count, ommers };
  }
  /** Another tree at the same point, that appends without changing this one. */
  copy() { return new C7AppendTree(this.frontier, this.caps, this.capsFrom); }
  /** The roots of the complete subtrees, from subtree `capsFrom`. */
  get subtreeRoots() { return this.caps; }
  append(leaf) {
    need(leaf instanceof Uint8Array && leaf.length === 32 && this.count < 0xffffffff, 'append');
    let node = leaf, n = this.count, level = 0;
    for (;;) {
      if (level === C7_SUBTREE_HEIGHT) this.caps.push(node);
      if (n % 2 === 0) { this.left[level] = node; break; }
      node = poolTreeNode(this.left[level], node); this.left[level] = undefined; n = (n - 1) / 2; level++;
    }
    this.count++;
  }
  get root() {
    const E = c7EmptyRoots();
    let node = null;
    for (let level = 0, n = this.count; level < 32; level++, n = Math.floor(n / 2)) {
      if (n % 2) node = poolTreeNode(this.left[level], node ?? E[level]);
      else if (node) node = poolTreeNode(node, E[level]);
    }
    return node ?? E[32];
  }
  /** The path of the next leaf, the first empty slot: left subtrees and empty ones. */
  nextPath() {
    const E = c7EmptyRoots(), path = [];
    for (let level = 0, n = this.count; level < 32; level++, n = Math.floor(n / 2)) path.push(n % 2 ? this.left[level] : E[level]);
    return path;
  }
  /** The levels above the subtrees when the tree had `count` leaves: subtree roots, and the root of the last subtree
   * while it was not complete. `lastRoot` is that root when the caller has it. */
  async #levelsAt(count, leaves, lastRoot) {
    need(this.capsFrom === 0, 'subtree roots not loaded');
    if (this.upper?.count === count) return this.upper.levels;
    const E = c7EmptyRoots(), complete = Math.floor(count / SUB);
    let row = this.caps.range(0, complete).slice(), width = complete;
    if (count % SUB) {
      const root = lastRoot ?? c7SubtreeLevels(await leaves(complete * SUB, count))[C7_SUBTREE_HEIGHT];
      const grown = new Uint8Array(row.length + 32); grown.set(row); grown.set(root, row.length); row = grown; width++;
    }
    const levels = [row];
    for (let level = C7_SUBTREE_HEIGHT; level < 32; level++) {
      const above = Math.ceil(width / 2), next = new Uint8Array(32 * above);
      for (let k = 0; k < above; k++) next.set(poolTreeNode(row.subarray(64 * k, 64 * k + 32), 2 * k + 1 < width ? row.subarray(64 * k + 32, 64 * k + 64) : E[level]), 32 * k);
      levels.push(next); row = next; width = above;
    }
    this.upper = { count, levels };
    return levels;
  }
  /** The path of leaf `index` in the tree as it was with `count` leaves, and its root then. `leaves(from, to)` gives
   * the leaves in [from, to) as 32-byte values one after another; it is asked for at most two subtrees. */
  async pathAt(index, count, leaves) {
    need(Number.isSafeInteger(index) && index >= 0 && index < count && count <= this.count, 'leaf position');
    const E = c7EmptyRoots(), s = Math.floor(index / SUB), from = s * SUB, to = Math.min(count, from + SUB);
    const own = await leaves(from, to);
    need(own instanceof Uint8Array && own.length === 32 * (to - from), 'subtree leaves');
    const inner = c7SubtreeLevels(own), path = [];
    for (let level = 0, i = index - from; level < C7_SUBTREE_HEIGHT; level++, i = Math.floor(i / 2)) {
      const sibling = i ^ 1, row = inner[level];
      path.push(32 * sibling < row.length ? row.slice(32 * sibling, 32 * sibling + 32) : E[level]);
    }
    const last = Math.floor((count - 1) / SUB), levels = await this.#levelsAt(count, leaves, s === last && count % SUB ? inner[C7_SUBTREE_HEIGHT] : undefined);
    for (let level = C7_SUBTREE_HEIGHT, p = s; level < 32; level++, p = Math.floor(p / 2)) {
      const sibling = p ^ 1, row = levels[level - C7_SUBTREE_HEIGHT];
      path.push(32 * sibling < row.length ? row.slice(32 * sibling, 32 * sibling + 32) : E[level]);
    }
    return { path, root: levels[32 - C7_SUBTREE_HEIGHT].slice(0, 32) };
  }
}
