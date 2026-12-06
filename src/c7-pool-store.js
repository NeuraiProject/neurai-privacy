/* Where a wallet keeps the state of a C7 pool, in the store the application gives: the one that holds the encrypted
 * operation journal, with read(key) and compareAndSwap(key, expected, replacement) over strings and, optionally,
 * remove(key). A remove that returns false says that the store keeps its entries: the pages no head names stay there,
 * unnamed, and are not tried again.
 *
 * - The head, encrypted with the wallet's storage key, is the only entry that is rewritten, and only with one
 *   compareAndSwap from the version read. It names everything else that is kept.
 * - Every other entry is immutable and named by the SHA-256 of its bytes, kept as base64: the state parts of the
 *   chunks, shared by every account of the device (they are the files the node serves), and the pages of one
 *   account (chunk index, subtree roots, tail pieces).
 *
 * Publishing writes the new entries first, then swaps the head, then removes what the new head no longer names. An
 * interruption at any point leaves a complete head. The entries are public data; the head says which ones count.
 */
import { sha256 } from '@noble/hashes/sha2.js';
import { c7Base64, c7FromBase64, c7HexOf, c7Sha256Hex } from './c7-pool-format.js';

export const C7_POOL_HEAD_TYPE = 'neurai-c7-pool-head-v1';
const digest = text => c7HexOf(sha256(new TextEncoder().encode(text)));
const isName = v => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);

export class C7PoolStore {
  #store; #identity;
  /** `store` is the application's store; `identity` seals and opens the head. */
  constructor({ store, identity, deployment, assertLive = () => {} }) {
    if (!store?.read || !store?.compareAndSwap || !identity?.sealCheckpoint || !identity?.openCheckpoint || !identity?.checkpointStoreId) throw Error('C7 pool store: an encrypted compare-and-swap store is required');
    this.#store = store; this.#identity = identity; this.assertLive = assertLive; this.deployment = deployment;
    this.scope = digest(JSON.stringify(deployment));
    this.account = digest(identity.checkpointStoreId() + ':' + this.scope);
    this.headKey = 'c7-pool-head-v1:' + this.account;
    // The head as it was read last: the expected value of the next swap.
    this.cipher = null;
    // Entries read that did not have their name as hash, by key, so that a repair replaces exactly them.
    this.damaged = new Map();
    this.stats = { reads: 0, readBytes: 0, writes: 0, writtenBytes: 0, removed: 0 };
  }
  stateKey(name) { return 'c7-pool-state-v1:' + name; }
  pageKey(name) { return 'c7-pool-page-v1:' + this.account + ':' + name; }
  get canRemove() { return typeof this.#store.remove === 'function'; }

  /** The head, or null when there is none or it cannot be opened: a damaged head is a wallet without pool state. */
  async readHead() {
    this.assertLive(); const cipher = await this.#store.read(this.headKey); this.assertLive();
    this.cipher = cipher;
    if (cipher === null) return null;
    this.stats.reads++; this.stats.readBytes += cipher.length;
    try {
      const value = this.#identity.openCheckpoint(cipher);
      return value?.type === C7_POOL_HEAD_TYPE && value.scope === this.scope ? value : null;
    } catch { return null; }
  }
  /** True when the head in the store is not the one read or published last: another tab or process published. */
  async headChanged() { this.assertLive(); const cipher = await this.#store.read(this.headKey); this.assertLive(); return cipher !== this.cipher; }
  /** Swaps the head read last for `value`. False when another tab or process published first. */
  async publish(value) {
    const replacement = this.#identity.sealCheckpoint({ ...value, type: C7_POOL_HEAD_TYPE, scope: this.scope });
    this.assertLive(); const written = await this.#store.compareAndSwap(this.headKey, this.cipher, replacement); this.assertLive();
    if (written) { this.cipher = replacement; this.stats.writes++; this.stats.writtenBytes += replacement.length; }
    return written;
  }

  async #read(key, name) {
    if (!isName(name)) throw Error('C7 pool store: entry name');
    this.assertLive(); const text = await this.#store.read(key); this.assertLive();
    if (text === null) return null;
    this.stats.reads++; this.stats.readBytes += text.length;
    const bytes = c7FromBase64(text);
    if (bytes && c7Sha256Hex(bytes) === name) return bytes;
    this.damaged.set(key, text);
    return null;
  }
  async #write(key, name, bytes) {
    if (c7Sha256Hex(bytes) !== name) throw Error('C7 pool store: an entry is named by its SHA-256');
    const text = c7Base64(bytes);
    this.assertLive(); let written = await this.#store.compareAndSwap(key, null, text); this.assertLive();
    if (written) { this.stats.writes++; this.stats.writtenBytes += text.length; return; }
    // The entry is there: the same bytes, since its name is their hash, unless it is damaged. A damaged entry is
    // replaced by exactly the value read, so that a concurrent repair with the same bytes is not undone.
    const current = await this.#store.read(key); this.assertLive();
    if (current === null) { written = await this.#store.compareAndSwap(key, null, text); this.assertLive(); }
    else {
      const bytesThere = c7FromBase64(current);
      if (bytesThere && c7Sha256Hex(bytesThere) === name) return;
      written = await this.#store.compareAndSwap(key, current, text); this.assertLive();
    }
    if (!written) throw Error('C7 pool store: an entry changed while it was written; retry');
    this.damaged.delete(key); this.stats.writes++; this.stats.writtenBytes += text.length;
  }
  /** The state part named `name` (the SHA-256 the node lists), or null when it is not kept or is damaged. */
  readState(name) { return this.#read(this.stateKey(name), name); }
  writeState(name, bytes) { return this.#write(this.stateKey(name), name, bytes); }
  readPage(name) { return this.#read(this.pageKey(name), name); }
  writePage(name, bytes) { return this.#write(this.pageKey(name), name, bytes); }
  /** The keys of the scan caches of versions before 0.5.0, which the pool state replaces. */
  get legacyKeys() {
    const id = this.#identity.checkpointStoreId(), d = this.deployment;
    return ['c6-scan-state-v2:' + digest(id + ':' + this.scope), 'c6-scan-prefix-v1:' + digest(id + ':' + d.genesis + ':' + d.commitment)];
  }
  /** Removes those caches, once the pool state is kept. False when they stay. */
  async removeLegacy() {
    if (!this.canRemove) return false;
    for (const key of this.legacyKeys) {
      this.assertLive();
      let removed;
      try { removed = await this.#store.remove(key); } catch { this.assertLive(); return false; }
      this.assertLive();
      if (removed === false) return false;
    }
    return true;
  }
  /** Removes pages of this account that no head names any more. True when their names need not be kept: they were
   * removed, or the store keeps its entries. False when a removal failed: they are tried again later. */
  async removePages(names) {
    if (!this.canRemove) return true;
    for (const name of names) {
      if (!isName(name)) continue;
      this.assertLive();
      let removed;
      try { removed = await this.#store.remove(this.pageKey(name)); } catch { this.assertLive(); return false; }
      this.assertLive();
      if (removed === false) return true;
      this.stats.removed++;
    }
    return true;
  }
}
