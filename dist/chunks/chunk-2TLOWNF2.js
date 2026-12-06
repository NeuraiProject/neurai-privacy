import {
  assertPoolFee,
  c7Intent,
  readC7RawTransaction,
  rpcAmountToSatoshis,
  validateC7Deployment
} from "./chunk-NCSWD2VE.js";
import {
  C7Account,
  C7_COMPACT_RECORD_BYTES,
  C7_DERIVATION,
  C7_PROFILE,
  NZK_DEFAULT_GAP,
  NZK_FAMILIES,
  NZK_HRP,
  c7CompactRecord,
  c7PoolDomain,
  c7PublicationContext,
  c7PublicationHash,
  c7XnaAssetId,
  chacha20poly1305,
  createC7ViewTagPool,
  decodeC7Address,
  decodeC7Publication,
  decodeNote,
  deriveZkRoot,
  encodeC7Address,
  encodeC7Publication,
  encodeNote,
  isC7Descriptor,
  noteCommitment,
  noteNullifier,
  sealC7Note,
  walletSeedFromMnemonic
} from "./chunk-UOOSNPKK.js";
import {
  decodeField,
  encodeField,
  poseidonBytes,
  poseidonPermutation,
  sha256
} from "./chunk-4TPEORCC.js";

// src/checkpoint-crypto.js
var encoder = new TextEncoder();
var decoder = new TextDecoder("utf-8", { fatal: true });
var AAD = encoder.encode("Neurai/privacy/scan-checkpoint/v1");
var MAX_BYTES = 32 * 1024 * 1024;
var hex = (bytes3) => Array.from(bytes3, (byte) => byte.toString(16).padStart(2, "0")).join("");
function unhex(value) {
  if (typeof value !== "string" || !/^(?:[0-9a-f]{2})+$/i.test(value)) throw new Error("Invalid scan checkpoint");
  return Uint8Array.from(value.match(/../g), (pair) => parseInt(pair, 16));
}
function sealScanCheckpoint(checkpoint, key) {
  if (!globalThis.crypto?.getRandomValues) throw new Error("Secure randomness is required");
  const plaintext = encoder.encode(JSON.stringify(checkpoint));
  if (plaintext.length > MAX_BYTES) throw new RangeError("Scan checkpoint is too large");
  const nonce = globalThis.crypto.getRandomValues(new Uint8Array(12));
  try {
    return JSON.stringify({ version: 1, nonce: hex(nonce), ciphertext: hex(chacha20poly1305(key, nonce, AAD).encrypt(plaintext)) });
  } finally {
    plaintext.fill(0);
  }
}
function openScanCheckpoint(encoded, key) {
  if (typeof encoded !== "string" || encoded.length > (MAX_BYTES + 16) * 2 + 100) throw new Error("Invalid scan checkpoint");
  const envelope = JSON.parse(encoded);
  if (envelope?.version !== 1) throw new Error("Unsupported scan checkpoint");
  const nonce = unhex(envelope.nonce);
  const ciphertext = unhex(envelope.ciphertext);
  if (nonce.length !== 12 || ciphertext.length < 16 || ciphertext.length > MAX_BYTES + 16) throw new Error("Invalid scan checkpoint");
  const plaintext = chacha20poly1305(key, nonce, AAD).decrypt(ciphertext);
  try {
    return JSON.parse(decoder.decode(plaintext));
  } finally {
    plaintext.fill(0);
  }
}

// src/c7-wallet.js
var CHAIN_RECEIVING = 0;
var CHAIN_CHANGE = 1;
var MAX_INDEX = 2147483647;
var utf8 = (s) => new TextEncoder().encode(s);
var hex2 = (b) => Array.from(b, (v) => v.toString(16).padStart(2, "0")).join("");
function index31(value, label) {
  if (!Number.isInteger(value) || value < 0 || value > MAX_INDEX) throw new RangeError(`${label} must be in [0, 2^31 - 1]`);
  return value;
}
function concat(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
var u32le = (n) => Uint8Array.of(n & 255, n >>> 8 & 255, n >>> 16 & 255, n >>> 24);
function bytes32(value, label) {
  const out = typeof value === "string" && /^[0-9a-f]{64}$/i.test(value) ? Uint8Array.from(value.match(/../g), (v) => parseInt(v, 16)) : value;
  if (!(out instanceof Uint8Array) || out.length !== 32) throw new TypeError(`${label} must be 32 bytes`);
  return out;
}
var C7WalletIdentity = class _C7WalletIdentity {
  #account;
  #family;
  #accountIndex;
  #network;
  #scope;
  #storageId;
  #fingerprint;
  #issued = 0;
  #used = /* @__PURE__ */ new Set();
  #maxUsed = -1;
  constructor(root, { family, account = 0, domain, assetId, network, issued }) {
    if (!NZK_HRP[network]) throw new Error("unknown network");
    this.#family = family;
    this.#accountIndex = index31(account, "account");
    this.#network = network;
    this.#account = new C7Account(root, { family, account, domain: bytes32(domain, "domain"), assetId: bytes32(assetId, "assetId") });
    this.#scope = concat([NZK_FAMILIES[family]], u32le(account), this.#account.domain, this.#account.assetId);
    this.#storageId = hex2(sha256(this.#account.expand32("NeuraiZK/v3/storage", this.#scope)));
    this.#fingerprint = hex2(sha256(this.#account.expand32("NeuraiZK/v3/fingerprint", this.#scope)).subarray(0, 4));
    if (issued !== void 0) this.setIssued(issued);
  }
  static async fromMnemonic({ mnemonic, passphrase = "", zkPassphrase = "", ...options }) {
    const seed = await walletSeedFromMnemonic(mnemonic, passphrase);
    try {
      return await _C7WalletIdentity.fromSeed({ seed, zkPassphrase, ...options });
    } finally {
      seed.fill(0);
    }
  }
  static async fromSeed({ seed, zkPassphrase = "", ...options }) {
    const root = await deriveZkRoot(seed, zkPassphrase);
    try {
      return new _C7WalletIdentity(root, options);
    } finally {
      root.fill(0);
    }
  }
  /** For callers that already derived R, such as tests. */
  static fromRoot({ root, ...options }) {
    return new _C7WalletIdentity(root, options);
  }
  get generation() {
    return "c7";
  }
  get derivation() {
    return C7_DERIVATION;
  }
  get family() {
    return this.#family;
  }
  get account() {
    return this.#accountIndex;
  }
  get network() {
    return this.#network;
  }
  get storageId() {
    return this.#storageId;
  }
  get fingerprint() {
    return this.#fingerprint;
  }
  /** Kept for interface compatibility: C7 recovery has no address window. */
  get gap() {
    return NZK_DEFAULT_GAP;
  }
  get issued() {
    return this.#issued;
  }
  get maxUsed() {
    return this.#maxUsed;
  }
  get usedIndexes() {
    return [...this.#used].sort((a, b) => a - b);
  }
  setGap() {
  }
  setIssued(index) {
    this.#issued = index31(index, "issued index");
  }
  descriptorAt(chain, index) {
    return this.#account.descriptor(chain, index31(index, "address index"));
  }
  addressAt(chain, index) {
    return encodeC7Address(this.descriptorAt(chain, index), this.#network);
  }
  /** First receiving index after the highest used one, or the last one handed out if later. */
  currentIndex() {
    return Math.max(this.#maxUsed + 1, this.#issued);
  }
  recipient() {
    return this.descriptorAt(CHAIN_RECEIVING, this.currentIndex());
  }
  /** Descriptor for the wallet's own notes: deposits, change and self-assignments. */
  selfRecipient() {
    return this.descriptorAt(CHAIN_CHANGE, 0);
  }
  /** Hand out the next receiving address. Recovery does not depend on a gap, so
   * this only keeps the receiving index moving forward. */
  issueNext() {
    const next = this.currentIndex() + 1;
    this.#issued = index31(next, "issued index");
    return next;
  }
  /** The incoming view key of this account, for view tag matching in other threads (c7ViewTagMatches). */
  incomingViewKey() {
    return this.#account.incomingViewKey();
  }
  /** Finds this account's notes among published records with the full scanner
   * (ownership checked, nullifier computed). Order of records does not matter. */
  scanRecords(entries, knownAddresses = []) {
    for (const address of knownAddresses) {
      if (address?.chain === CHAIN_RECEIVING) this.#markUsed(address.index);
    }
    const found = [];
    entries.forEach((entry, position) => {
      const owned = this.openRecord(entry.record, entry.cm);
      if (!owned) return;
      found.push({ position, owned, address: owned.address });
      if (owned.address.chain === CHAIN_RECEIVING) this.#markUsed(owned.address.index);
    });
    return found;
  }
  #markUsed(index) {
    this.#used.add(index31(index, "address index"));
    this.#maxUsed = Math.max(this.#maxUsed, index);
  }
  /** The owned note in a record, or null when it is not this account's. */
  openRecord(record, cm) {
    try {
      const r = this.#account.scan(record, cm, { full: true });
      return { note: r.note, cm: r.cm, amountAtomic: r.amountAtomic, nf: r.nf, address: { chain: r.chain, index: r.index } };
    } catch {
      return null;
    }
  }
  #spend(consumed) {
    const address = consumed?.address;
    if (!address || address.chain !== CHAIN_RECEIVING && address.chain !== CHAIN_CHANGE) {
      throw new Error("note has no known C7 address");
    }
    const keys = this.#account.spendKeys(address.chain, address.index);
    return { spendSecret: keys.spendSecret, change: this.descriptorAt(address.chain, address.index) };
  }
  /** C7 secrets stay in the proving worker; no spending-key getter is added. */
  prepareC7Deposit(wallet, options) {
    return wallet.prepareDeposit({
      ...options,
      domain: this.#account.domain,
      assetId: this.#account.assetId,
      recipient: options.recipient ?? this.selfRecipient()
    });
  }
  prepareC7Transfer(wallet, { consumed, ...options }) {
    const { spendSecret, change } = this.#spend(consumed);
    try {
      return wallet.prepareTransfer({
        ...options,
        domain: this.#account.domain,
        assetId: this.#account.assetId,
        change,
        root: consumed.root,
        spent: { note: consumed.note, index: consumed.index, path: consumed.path, spendSecret }
      });
    } finally {
      spendSecret.fill(0);
    }
  }
  prepareC7Withdrawal(wallet, { consumed, ...options }) {
    const { spendSecret, change } = this.#spend(consumed);
    try {
      return wallet.prepareWithdrawal({
        ...options,
        domain: this.#account.domain,
        assetId: this.#account.assetId,
        change,
        root: consumed.root,
        spent: { note: consumed.note, index: consumed.index, path: consumed.path, spendSecret }
      });
    } finally {
      spendSecret.fill(0);
    }
  }
  /** J2 joins two owned notes; the new note goes to the address of note 0. */
  prepareC7Join(wallet, { consumed, ...options }) {
    if (!Array.isArray(consumed) || consumed.length !== 2) throw new Error("Two owned notes required");
    const spends = consumed.map((note) => this.#spend(note));
    try {
      return wallet.prepare({
        ...options,
        domain: this.#account.domain,
        assetId: this.#account.assetId,
        root: consumed[0].root,
        change: spends[0].change,
        notes: consumed.map((n, i) => ({ note: n.note, index: n.index, path: n.path, spendSecret: spends[i].spendSecret }))
      });
    } finally {
      for (const s of spends) s.spendSecret.fill(0);
    }
  }
  /** @deprecated Renamed to prepareC7Deposit; kept for one release. */
  prepareC6Deposit(wallet, options) {
    return this.prepareC7Deposit(wallet, options);
  }
  /** @deprecated Renamed to prepareC7Transfer; kept for one release. */
  prepareC6Transfer(wallet, options) {
    return this.prepareC7Transfer(wallet, options);
  }
  /** @deprecated Renamed to prepareC7Withdrawal; kept for one release. */
  prepareC6Withdrawal(wallet, options) {
    return this.prepareC7Withdrawal(wallet, options);
  }
  /** @deprecated Renamed to prepareC7Join; kept for one release. */
  prepareC6Join(wallet, options) {
    return this.prepareC7Join(wallet, options);
  }
  /** Derived identities are recovered from the words; there is no file backup. */
  backupJson() {
    return null;
  }
  #checkpointKey() {
    return this.#account.expand32("NeuraiZK/v3/scan-checkpoint", this.#scope);
  }
  /** Stable opaque journal namespace, never a spending or encryption key. */
  checkpointStoreId() {
    const key = this.#checkpointKey();
    try {
      return hex2(sha256(concat(utf8("Neurai/C7/journal-id/v1"), key)));
    } finally {
      key.fill(0);
    }
  }
  sealCheckpoint(checkpoint) {
    const key = this.#checkpointKey();
    try {
      return sealScanCheckpoint(checkpoint, key);
    } finally {
      key.fill(0);
    }
  }
  openCheckpoint(encoded) {
    const key = this.#checkpointKey();
    try {
      return openScanCheckpoint(encoded, key);
    } finally {
      key.fill(0);
    }
  }
  lock() {
    this.#account.lock();
  }
};
function describeReceiving(identity, scan) {
  if (!(identity instanceof C7WalletIdentity)) throw new Error("C7 wallet identity required");
  const received = /* @__PURE__ */ new Map();
  for (const note of scan?.notes ?? []) {
    if (note.address?.chain === CHAIN_RECEIVING) received.set(note.address.index, (received.get(note.address.index) ?? 0n) + BigInt(note.amountAtomic));
  }
  const current = identity.currentIndex();
  return {
    kind: "derived",
    derivation: identity.derivation,
    family: identity.family,
    storageId: identity.storageId,
    fingerprint: identity.fingerprint,
    account: identity.account,
    gap: identity.gap,
    issued: identity.issued,
    maxUsed: identity.maxUsed,
    current: { index: current, address: identity.addressAt(CHAIN_RECEIVING, current) },
    used: identity.usedIndexes.map((index) => ({ index, address: identity.addressAt(CHAIN_RECEIVING, index), receivedAtomic: String(received.get(index) ?? 0n) }))
  };
}

// src/pool-state.js
var encoder2 = new TextEncoder();
var MAX_INDEX2 = 4294967295;
function bytes322(value, name) {
  if (!(value instanceof Uint8Array) || value.length !== 32) {
    throw new TypeError(`${name} must be 32 bytes`);
  }
  decodeField(value);
  return value;
}
function uint32(value, name) {
  if (!Number.isSafeInteger(value) || value < 0 || value > MAX_INDEX2) {
    throw new RangeError(`${name} is not a uint32`);
  }
  const out = new Uint8Array(4);
  new DataView(out.buffer).setUint32(0, value, true);
  return out;
}
function concat2(...parts) {
  const out = new Uint8Array(parts.reduce((n, part) => n + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}
function poolTreeNode(left, right) {
  return encodeField(poseidonPermutation([
    0n,
    decodeField(bytes322(left, "left")),
    decodeField(bytes322(right, "right"))
  ])[0]);
}
function poolIndexedLeaf(kind, value, nextValue, nextIndex) {
  if (kind !== "cm" && kind !== "nf") throw new TypeError("indexed kind must be cm or nf");
  return poseidonBytes(concat2(
    encoder2.encode(`NIP043/${kind}leaf`),
    encodeField(value),
    encodeField(nextValue),
    uint32(nextIndex, "next index")
  ));
}

// src/c7-transaction.js
var C7_FORMS = ["D0", "D1", "T1", "T2", "T3", "W_partial_no_change", "W_partial_change", "W_full_no_change", "J2"];
var ZERO = new Uint8Array(32);
var MAX = 2100000000000000000n;
var QUANTUM = 10000000000n;
var c7Hex = (b) => Array.from(b, (v) => v.toString(16).padStart(2, "0")).join("");
function c7Unhex(s) {
  need(typeof s === "string" && /^(?:[0-9a-f]{2})*$/.test(s), "canonical hex");
  return Uint8Array.from(s.match(/../g) ?? [], (v) => parseInt(v, 16));
}
var eq = (a, b) => c7Hex(a) === c7Hex(b);
var text = (s) => new TextEncoder().encode(s);
function c7Cat(...parts) {
  const b = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let i = 0;
  for (const p of parts) {
    b.set(p, i);
    i += p.length;
  }
  return b;
}
function need(ok, msg) {
  if (!ok) throw Error("C7 transaction: " + msg);
}
function c7LE(n, size) {
  n = BigInt(n);
  need(n >= 0n, "unsigned");
  const b = new Uint8Array(size);
  for (let i = 0; i < size; i++, n >>= 8n) b[i] = Number(n & 255n);
  need(n === 0n, "overflow");
  return b;
}
var compact = (n) => n < 253 ? c7LE(n, 1) : n <= 65535 ? c7Cat(Uint8Array.of(253), c7LE(n, 2)) : c7Cat(Uint8Array.of(254), c7LE(n, 4));
var tagged = (s, b) => {
  const h = sha256(text(s));
  return sha256(c7Cat(h, h, b));
};
function c7Outpoint(point2) {
  need(/^[0-9a-f]{64}:[0-9]+$/.test(point2), "outpoint");
  const [id, v] = point2.split(":");
  need(Number(v) <= 4294967295 && String(Number(v)) === v, "vout");
  return c7Cat(c7Unhex(id).reverse(), c7LE(v, 4));
}
var point = (b) => c7Hex(b.slice(0, 32).reverse()) + ":" + new DataView(b.buffer, b.byteOffset + 32, 4).getUint32(0, true);
function scriptNum(n) {
  n = BigInt(n);
  if (!n) return new Uint8Array();
  const b = [];
  for (; n; n >>= 8n) b.push(Number(n & 255n));
  if (b.at(-1) & 128) b.push(0);
  return Uint8Array.from(b);
}
function push(b) {
  need(b.length <= 75, "guard constant");
  return c7Cat(Uint8Array.of(b.length), b);
}
function c7Manifest(manifest) {
  need(manifest?.profile === C7_PROFILE, "C7 manifest required");
  return manifest;
}
function c7ReserveGuard(manifest) {
  need(typeof manifest.identity === "string" && /^[A-Z0-9_#./!~-]{1,64}$/.test(manifest.identity), "state identity");
  return c7Cat(c7Unhex("0052c420"), c7Unhex(manifest.commitment), c7Unhex("880051cf"), push(text(manifest.identity)), c7Unhex("880051ce"), push(text(manifest.identity)), c7Unhex("8800d50052c48851"));
}
function c7ReserveScript(manifest) {
  return c7Cat(c7Unhex("5120"), tagged("NeuraiAuthScript", c7Cat(Uint8Array.of(1, 0), sha256(c7ReserveGuard(manifest)))));
}
var EMPTY;
var empties = () => {
  if (!EMPTY) {
    EMPTY = [ZERO];
    for (let i = 0; i < 32; i++) EMPTY.push(poolTreeNode(EMPTY[i], EMPTY[i]));
  }
  return EMPTY;
};
var Sparse = class _Sparse {
  constructor(under = null) {
    this.under = under;
    this.empty = empties();
    this.layers = Array.from({ length: 33 }, () => /* @__PURE__ */ new Map());
  }
  get(i, n) {
    return this.layers[i].get(n) ?? (this.under ? this.under.get(i, n) : this.empty[i]);
  }
  get root() {
    return this.get(32, 0);
  }
  path(n) {
    const p = [];
    for (let i = 0; i < 32; i++) {
      p.push(this.get(i, n % 2 ? n - 1 : n + 1));
      n = Math.floor(n / 2);
    }
    return p;
  }
  set(n, value) {
    need(Number.isInteger(n) && n >= 0 && n <= 4294967295, "tree slot");
    decodeField(value);
    this.layers[0].set(n, value);
    for (let i = 0; i < 32; i++) {
      n = Math.floor(n / 2);
      this.layers[i + 1].set(n, poolTreeNode(this.get(i, n * 2), this.get(i, n * 2 + 1)));
    }
  }
  /** The tree with `leaves` in its first slots, hashed level by level: about one hash per leaf, where set() takes 32. */
  static of(leaves) {
    const tree = new _Sparse();
    let row = leaves;
    for (let i = 0; row.length; i++) {
      row.forEach((value, n) => tree.layers[i].set(n, value));
      if (i === 32) break;
      const above = [];
      for (let n = 0; n < row.length; n += 2) above.push(poolTreeNode(row[n], row[n + 1] ?? tree.empty[i]));
      row = above;
    }
    return tree;
  }
};
var Indexed = class _Indexed {
  constructor(kind, under = null) {
    this.kind = kind;
    this.under = under;
    this.first = under ? under.count : 0;
    this.entries = [];
    this.order = [];
    this.linked = /* @__PURE__ */ new Map();
    this.tree = new Sparse(under?.tree);
    if (!under) {
      this.entries.push([0n, 0n, 0]);
      this.order.push(0);
      this.tree.set(0, poolIndexedLeaf(kind, 0n, 0n, 0));
    }
  }
  get count() {
    return this.first + this.entries.length;
  }
  entry(i) {
    return i >= this.first ? this.entries[i - this.first] : this.linked.get(i) ?? this.under.entry(i);
  }
  // The index of the entry with the largest value below `value`, here or under, and the place of `value` in `order`.
  before(value) {
    let at = 0, end = this.order.length;
    while (at < end) {
      const middle = at + end >>> 1;
      if (this.entry(this.order[middle])[0] < value) at = middle + 1;
      else end = middle;
    }
    need(at === this.order.length || this.entry(this.order[at])[0] !== value, "indexed duplicate/range");
    const own = at ? this.order[at - 1] : -1, deep = this.under ? this.under.before(value)[0] : -1;
    return [deep >= 0 && (own < 0 || this.under.entry(deep)[0] > this.entry(own)[0]) ? deep : own, at];
  }
  insert(value) {
    need(value > 0n && this.count < 4294967295, "indexed duplicate/range");
    encodeField(value);
    const [index, at] = this.before(value), [pv, nv, ni] = this.entry(index), next = this.count;
    need(nv === 0n || value < nv, "indexed ordering");
    const predPath = this.tree.path(index);
    if (index >= this.first) this.entries[index - this.first] = [pv, value, next];
    else this.linked.set(index, [pv, value, next]);
    this.tree.set(index, poolIndexedLeaf(this.kind, pv, value, next));
    const emptyPath = this.tree.path(next);
    this.entries.push([value, nv, ni]);
    this.order.splice(at, 0, next);
    this.tree.set(next, poolIndexedLeaf(this.kind, value, nv, ni));
    return c7Cat(c7LE(index, 4), encodeField(pv), encodeField(nv), c7LE(ni, 4), ...predPath, ...emptyPath);
  }
  /** The tree that inserting `values` one after another gives, built at once: sorting links the entries, and the
   * tree is hashed level by level. */
  static of(kind, values) {
    need(values.length < 4294967295 && values.every((v) => typeof v === "bigint" && v > 0n), "indexed duplicate/range");
    const made = new _Indexed(kind), value = (i) => i ? values[i - 1] : 0n, order = Array.from({ length: values.length + 1 }, (_, i) => i);
    order.sort((a, b) => value(a) < value(b) ? -1 : value(a) > value(b) ? 1 : 0);
    const entries = new Array(order.length);
    order.forEach((index, at) => {
      const next = order[at + 1];
      need(next === void 0 || value(next) !== value(index), "indexed duplicate/range");
      entries[index] = [value(index), next === void 0 ? 0n : value(next), next ?? 0];
    });
    made.entries = entries;
    made.order = order;
    made.tree = Sparse.of(entries.map(([v, nv, ni]) => poolIndexedLeaf(kind, v, nv, ni)));
    return made;
  }
};
var C7PublicWorld = class _C7PublicWorld {
  constructor() {
    this.notes = new Sparse();
    this.history = new Sparse();
    this.nfs = new Indexed("nf");
    this.seen = new Indexed("cm");
    this.noteCount = 0;
    this.roots = [];
    this.mode = 0;
  }
  opening() {
    return c7Cat(this.notes.root, this.nfs.tree.root, this.seen.tree.root, c7LE(this.noteCount, 4), c7LE(this.nfs.count, 4), c7LE(this.seen.count, 4), Uint8Array.of(this.mode), this.history.root, c7LE(this.roots.length, 4));
  }
  transition({ form, cms, nfs, rootIndex }) {
    need(C7_FORMS.includes(form), "form");
    const dep = form[0] === "D", join = form === "J2", old = this.opening(), parts = [];
    const count = dep || join || form === "W_partial_change" ? 1 : form[0] === "T" ? Number(form[1]) : 0;
    need(cms.length === count && nfs.length === (dep ? 0 : join ? 2 : 1), "transition shape");
    need(this.mode === Number(form !== "D0"), "mode");
    if (!dep) {
      need(Number.isInteger(rootIndex) && rootIndex >= 0 && rootIndex < this.roots.length, "historical root");
      parts.push(c7LE(rootIndex, 4), ...this.history.path(rootIndex));
    }
    need(new Set(nfs.map(c7Hex)).size === nfs.length, "duplicate nullifiers");
    for (const nf of nfs) parts.push(this.nfs.insert(decodeField(nf)));
    for (const cm of cms) {
      need(this.noteCount <= 4294967293 && decodeField(cm) > 0n, "note capacity/value");
      parts.push(...this.notes.path(this.noteCount));
      this.notes.set(this.noteCount++, cm);
      parts.push(this.seen.insert(decodeField(cm)));
    }
    if (cms.length) {
      need(this.roots.length < 4294967295, "historical capacity");
      parts.push(...this.history.path(this.roots.length));
      this.history.set(this.roots.length, this.notes.root);
      this.roots.push(this.notes.root);
    }
    this.mode = Number(form !== "W_full_no_change");
    const raw = c7Cat(Uint8Array.of(join ? 3 : 2, C7_FORMS.indexOf(form)), old, this.opening(), ...dep ? [ZERO] : nfs, ...cms, ...parts);
    need(raw.length <= 15360, "transcript capacity");
    return raw;
  }
  /** The place of a root among the historical ones, the newest looked at first, or -1. */
  historyIndexOf(root) {
    return rootAt(this.roots, root);
  }
  /** A world on top of this one, for a transition that is not confirmed: this one is read and stays as it is. */
  fork() {
    const next = Object.create(_C7PublicWorld.prototype);
    return Object.assign(next, {
      notes: new Sparse(this.notes),
      history: new Sparse(this.history),
      nfs: new Indexed("nf", this.nfs),
      seen: new Indexed("cm", this.seen),
      noteCount: this.noteCount,
      roots: this.roots.slice(),
      mode: this.mode
    });
  }
  /** The world after `events` ({form, cms, nfs} with hex values), built at once and not one transition after
   * another: the same trees for about one hash per leaf, where a transition takes some 200. Nothing is checked of an
   * event but its values: the caller compares the opening with the one of the state. */
  static after(events) {
    const world = new _C7PublicWorld(), cms = [], nfs = [];
    for (const e of events) {
      need(C7_FORMS.includes(e.form) && Array.isArray(e.cms) && Array.isArray(e.nfs), "form");
      cms.push(...e.cms.map(c7Unhex));
      nfs.push(...e.nfs.map(c7Unhex));
    }
    for (let i = 0, n = 0; i < events.length; i++) {
      const made = events[i].cms.length;
      for (let k = 0; k < made; k++, n++) world.notes.set(n, cms[n]);
      if (made) world.roots.push(world.notes.root);
    }
    world.noteCount = cms.length;
    world.history = Sparse.of(world.roots);
    world.nfs = Indexed.of("nf", nfs.map(decodeField));
    world.seen = Indexed.of("cm", cms.map(decodeField));
    world.mode = events.length ? Number(events.at(-1).form !== "W_full_no_change") : 0;
    return world;
  }
};
var BIRTH;
var birth = () => BIRTH ??= c7Hex(new C7PublicWorld().opening());
var rootAt = (roots, root) => {
  for (let i = roots.length - 1; i >= 0; i--) if (roots[i].every((v, k) => v === root[k])) return i;
  return -1;
};
function readC7Packet(raw, { kind = "xna", manifest } = {}) {
  need(kind === "xna", "C7 pools hold XNA");
  c7Manifest(manifest);
  need(raw instanceof Uint8Array && raw.length <= 4800, "packet size");
  let at = 0;
  const take = (n) => {
    need(at + n <= raw.length, "truncated packet");
    const b = raw.slice(at, at + n);
    at += n;
    return b;
  };
  const magic = c7Hex(take(8)), join = magic === "4e4336504b540200";
  need(join || magic === "4e4336504b540100", "packet version");
  const network = take(32), pool = take(32), op = take(1)[0], count = take(1)[0], operations = ["D", "T1", "T2", "T3", "W", "J2"];
  need(join ? op === 5 && count === 7 : op < 5 && count === [5, 6, 7, 8, 8][op], "packet op/count");
  const operation = operations[op];
  const publics = Array.from({ length: count }, () => {
    const b = take(32);
    decodeField(b);
    return b;
  }), proof = take(128), len = take(2), publication = take(len[0] + len[1] * 256), payout = take(take(1)[0]), funding = take(take(1)[0]);
  need(at === raw.length, "trailing packet");
  need(funding.length === (op === 0 ? 36 : 0), "funding");
  const fee = decodeField(publics[op === 5 ? 5 : 4]);
  need(fee <= MAX, "fee range");
  const dep = op === 0, withdraw = op === 4, change = withdraw && decodeField(publics[6]) !== 0n;
  let cms = [], nfs = dep ? [] : join ? publics.slice(2, 4) : [publics[2]];
  need(nfs.every((n) => decodeField(n) > 0n) && new Set(nfs.map(c7Hex)).size === nfs.length, "nullifiers");
  if (!withdraw || change) {
    need(publication.length === 4096, "publication size");
    let digest2;
    if (join) {
      need(c7Hex(publication.slice(0, 2)) === "0301" && publication[98] === 2 && publication.slice(328).every((b) => b === 0), "J2 publication");
      cms = [publication.slice(66, 98)];
      need(nfs.every((n, i) => eq(n, publication.slice(2 + i * 32, 34 + i * 32))) && eq(cms[0], publics[6]), "J2 fields");
      digest2 = poseidonBytes(c7Cat(poseidonBytes(c7Cat(poseidonBytes(text("NeuraiPoolC6/J2/data")), publication.slice(0, 2048))), publication.slice(2048)));
    } else {
      const p = decodeC7Publication(dep ? "D0" : withdraw ? "T1" : operation, publication);
      cms = p.cms;
      need(dep || eq(p.nf, nfs[0]), "publication nf");
      digest2 = c7PublicationHash(dep ? "D0" : withdraw ? "T1" : operation, publication);
      if (!dep) need(cms.every((cm, i) => eq(cm, publics[withdraw ? 6 : 5 + i])), "publication cm");
    }
    need(eq(digest2, publics[dep ? 2 : withdraw ? 7 : join ? 4 : 3]), "publication digest");
  } else need(publication.length === 0 && c7Hex(publics[7]) === "04bf938a28af8bc7ab2810e0adf3cbbb55aa4feb79827feed2722c5123baac15", "no-publication domain");
  if (dep) {
    const amount = decodeField(publics[3]);
    need(amount > 0n && amount <= MAX && amount % QUANTUM === 0n && eq(publics[1], poseidonBytes(c7Cat(text("NIP045/dep"), c7LE(amount, 8), cms[0]))), "deposit binding");
  }
  need(withdraw ? payout.length === 25 && c7Hex(payout.slice(0, 3)) === "76a914" && c7Hex(payout.slice(-2)) === "88ac" || payout.length === 34 && [82, 83].includes(payout[0]) && payout[1] === 32 : payout.length === 0, "payout shape");
  if (withdraw) {
    const amount = decodeField(publics[3]);
    need(amount > 0n && amount <= MAX && (amount < QUANTUM && !change || amount % QUANTUM === 0n), "withdrawal quantum");
    need(eq(publics[5], poseidonBytes(c7Cat(text("NeuraiPoolC6/pay"), compact(payout.length), payout))), "payout binding");
  }
  return { network, pool, operation, publics, proof, publication, payout, funding, cms, nfs, fee, packetId: c7Hex(sha256(c7Cat(c7Cat(text("NeuraiC6Packet"), Uint8Array.of(join ? 2 : 1)), raw))) };
}
function controls(leaves, C) {
  const names = leaves.map((l) => l.form).sort(), map = Object.fromEntries(leaves.map((l) => [l.form, l]));
  need(new Set(names).size === names.length, "duplicate forms");
  function tree(ns) {
    if (ns.length === 1) {
      const s = c7Unhex(map[ns[0]].script);
      return [tagged("NeuraiAuthLeaf", c7Cat(Uint8Array.of(1), compact(s.length), s)), { [ns[0]]: [] }];
    }
    let cut = 1;
    while (cut * 2 < ns.length) cut *= 2;
    const [a, pa] = tree(ns.slice(0, cut)), [b, pb] = tree(ns.slice(cut));
    return [tagged("NeuraiAuthBranch", c7Hex(a) < c7Hex(b) ? c7Cat(a, b) : c7Cat(b, a)), Object.fromEntries([...Object.entries(pa).map(([n, p]) => [n, [...p, b]]), ...Object.entries(pb).map(([n, p]) => [n, [...p, a]])])];
  }
  const [root, paths] = tree(names);
  need(c7Hex(tagged("NeuraiAuthScript", c7Cat(Uint8Array.of(4, 0), root))) === C, "MAST pin");
  return paths;
}
async function buildC7Transaction({ packet, scan, manifest, deployment, funding }) {
  const d = validateC7Deployment(deployment), p = readC7Packet(packet, { manifest });
  need(c7Hex(p.network) === manifest.network && c7Hex(p.pool) === manifest.commitment && manifest.commitment === d.commitment && c7Hex(p.publics[0]) === manifest.context, "instance pins");
  need(manifest.fees?.[p.operation]?.some((f) => String(f) === String(p.fee)), "fee level");
  const vk = c7Unhex(manifest.vks?.[p.operation] ?? "");
  need(vk.length > 0 && c7Hex(sha256(vk)) === manifest.vk_sha256?.[p.operation], "VK integrity");
  need(birth() === d.anchor.opening, "empty birth");
  need(typeof scan?.opening === "string", "state opening");
  const confirmed = scan.pool ? await scan.pool.publicWorld(scan.opening) : C7PublicWorld.after(scan.events ?? []);
  need(c7Hex(confirmed.opening()) === scan.opening, "state opening");
  const world = confirmed.fork();
  const reserve = BigInt(scan.reserveAtomic);
  need(reserve >= 0n && reserve <= MAX && !!reserve === !!world.mode, "reserve/mode");
  const paths = controls(d.leaves, d.commitment), guard = c7ReserveGuard(manifest), guardScript = c7ReserveScript(manifest), dep = p.operation === "D", withdraw = p.operation === "W";
  const points = [c7Outpoint(scan.statePoint)];
  if (reserve) {
    need(scan.reservePoint === scan.statePoint.split(":")[0] + ":1" && scan.reserveScript === c7Hex(guardScript), "reserve UTXO");
    points.push(c7Outpoint(scan.reservePoint));
  }
  let amount = 0n, left = reserve - p.fee, form = p.operation, rootIndex = null;
  if (dep) {
    amount = decodeField(p.publics[3]);
    left = reserve + amount;
    form = reserve ? "D1" : "D0";
    need(funding && funding.point === point(p.funding) && BigInt(funding.valueAtomic) === amount + p.fee, "funding binding");
    const s = c7Unhex(funding.script);
    need(s.length === 25 && c7Hex(s.slice(0, 3)) === "76a914" && c7Hex(s.slice(-2)) === "88ac" || s.length === 34 && [82, 83].includes(s[0]) && s[1] === 32, "funding destination");
    points.push(p.funding);
  } else {
    rootIndex = await world.historyIndexOf(p.publics[1]);
    need(rootIndex >= 0, "historical root absent");
    if (withdraw) {
      amount = decodeField(p.publics[3]);
      left = reserve - amount - p.fee;
      need(left > 0n || decodeField(p.publics[6]) === 0n, "full withdrawal change");
      form = left === 0n ? "W_full_no_change" : decodeField(p.publics[6]) !== 0n ? "W_partial_change" : "W_partial_no_change";
    } else need(left > 0n, "transfer reserve");
  }
  need(left >= 0n && left <= MAX && new Set(points.map(c7Hex)).size === points.length, "reserve/prevouts");
  const transcript = await world.transition({ form, cms: p.cms, nfs: p.nfs, rootIndex }), stateScript = c7Cat(c7Unhex(d.anchor.script.slice(0, -66)), poseidonBytes(world.opening()), Uint8Array.of(117));
  const outputs = [{ valueAtomic: "0", script: c7Hex(stateScript) }];
  if (left) outputs.push({ valueAtomic: String(left), script: c7Hex(guardScript) });
  if (withdraw) outputs.push({ valueAtomic: String(amount), script: c7Hex(p.payout) });
  const values = { proof: p.proof, vk, prevouts: c7Cat(...points), nf: p.nfs[0] ?? ZERO, R: p.publics[1], amount: scriptNum(amount), chunk1: p.publication.slice(0, 2048), chunk2: p.publication.slice(2048) };
  for (let i = 0; i < 5; i++) values["tree" + i] = transcript.slice(i * 3072, (i + 1) * 3072);
  const leaf = d.leaves.find((l) => l.form === form);
  need(leaf, "missing leaf");
  const stack = [Uint8Array.of(16), ...leaf.args.map((n) => {
    need(values[n] instanceof Uint8Array, "missing witness argument");
    return values[n];
  }), c7Unhex(leaf.script), c7Cat(Uint8Array.of(1), ...paths[form])];
  const stacks = [stack, ...reserve ? [[Uint8Array.of(0), guard]] : [], ...dep ? [[]] : []], blob = (b) => c7Cat(compact(b.length), b);
  const body = c7Cat(compact(points.length), ...points.map((p2) => c7Cat(p2, Uint8Array.of(0), c7Unhex("ffffffff"))), compact(outputs.length), ...outputs.map((o) => c7Cat(c7LE(o.valueAtomic, 8), blob(c7Unhex(o.script)))));
  const raw = c7Hex(c7Cat(c7LE(3, 4), Uint8Array.of(0, 1), body, ...stacks.map((w) => c7Cat(compact(w.length), ...w.map(blob))), new Uint8Array(4))), tx = readC7RawTransaction(raw);
  return { raw, txid: tx.txid, packetId: p.packetId, poolSequence: Number.isSafeInteger(scan.sequence) ? scan.sequence : null, form, feeAtomic: String(p.fee), amountAtomic: String(amount), reserveAtomic: String(left), inputPoints: tx.inputs.map((i) => ({ txid: i.txid, vout: i.vout })), funding: dep ? { index: points.length - 1, ...funding } : null, intent: c7Intent(raw, d), transcript: c7Hex(transcript) };
}

// src/c7-private-journal.js
var TYPE = "neurai-c6-private-journal-v1";
var hash = (v) => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
var birthOk = (b) => b === void 0 || b === null || Number.isSafeInteger(b?.height) && b.height >= 0 && hash(b.hash) && Object.keys(b).length === 2;
var fail = () => {
  throw Error("C7 private journal: invalid or mismatched history");
};
var C7PrivateJournal = class {
  constructor({ identity, genesis, commitment, read, compareAndSwap, assertLive = () => {
  }, packetOptions = {} }) {
    if (!hash(genesis) || !hash(commitment) || !identity || !read || !compareAndSwap) fail();
    Object.assign(this, { identity, genesis, commitment, read, compareAndSwap, assertLive, packetOptions: structuredClone(packetOptions) });
    this.key = identity.checkpointStoreId() + ":" + genesis + ":" + commitment;
    this.cipher = null;
    this.value = null;
  }
  validate(value) {
    if (value?.type !== TYPE || value.genesis !== this.genesis || value.commitment !== this.commitment || !Number.isSafeInteger(value.revision) || value.revision < 0 || !Array.isArray(value.operations) || value.operations.length > 256 || !birthOk(value.birth) || JSON.stringify(value).length > 4e6) fail();
    const ids = /* @__PURE__ */ new Set();
    for (const op of value.operations) {
      if (!hash(op.id) || ids.has(op.id) || !["deposit", "transfer", "withdraw", "join"].includes(op.action) || !["draft", "prepared"].includes(op.phase) || !Array.isArray(op.resources) || op.resources.length > 2) fail();
      ids.add(op.id);
      for (const r of op.resources) if (!hash(r.cm) || !hash(r.nf)) fail();
      if (op.funding && !/^[0-9a-f]{64}:[0-9]+$/.test(op.funding)) fail();
      if (op.phase === "prepared") {
        if (!hash(op.packetId) || !op.proof || !Array.isArray(op.publicSignals) || !op.transaction) fail();
        const p = readC7Packet(c7Unhex(op.packet), this.packetOptions);
        if (p.packetId !== op.packetId || c7Hex(p.network) !== this.genesis || c7Hex(p.pool) !== this.commitment) fail();
      }
    }
    return value;
  }
  /** Opens the history kept in the store, or the encrypted backup when there is none, or with `create` a new one.
   * `birth` ({height, hash}) goes into a new history only: the block the application made the wallet words after. */
  async open({ create = false, backup, birth: birth2 = null } = {}) {
    if (!birthOk(birth2)) throw Error("C7 private journal: birth block");
    this.assertLive();
    const cipher = await this.read(this.key);
    this.assertLive();
    if (cipher !== null) {
      if (backup) throw Error("C7 private journal: refusing to replace existing history");
      this.value = this.validate(this.identity.openCheckpoint(cipher));
      this.cipher = cipher;
      return;
    }
    if (backup) {
      this.value = this.validate(this.identity.openCheckpoint(backup));
      this.cipher = null;
      await this.write(this.value);
      return;
    }
    if (!create) throw Error("C6 private journal missing: restore the encrypted backup or explicitly create a new history");
    this.cipher = null;
    await this.write({ type: TYPE, genesis: this.genesis, commitment: this.commitment, revision: 0, issued: 0, operations: [], ...birth2 ? { birth: { height: birth2.height, hash: birth2.hash } } : {} });
  }
  async reload() {
    this.assertLive();
    const cipher = await this.read(this.key);
    this.assertLive();
    if (cipher === null) throw Error("C7 private journal disappeared; restore history before operating");
    this.value = this.validate(this.identity.openCheckpoint(cipher));
    this.cipher = cipher;
    return this.value;
  }
  async write(value) {
    this.assertLive();
    this.validate(value);
    const replacement = this.identity.sealCheckpoint(value), expected = this.cipher;
    const changed = await this.compareAndSwap(this.key, expected, replacement);
    this.assertLive();
    if (!changed) throw Error("C7 private journal changed in another tab; rescan before retrying");
    this.cipher = replacement;
    this.value = structuredClone(value);
  }
  async edit(fn) {
    await this.reload();
    const value = structuredClone(this.value);
    fn(value);
    value.revision++;
    await this.write(value);
  }
  reservations() {
    if (!this.value) throw Error("C7 private journal must be opened");
    return this.value.operations.filter((o) => !o.outcome).flatMap((o) => o.resources);
  }
  async reserve({ action, resources, funding }) {
    const id = c7Hex(sha256(crypto.getRandomValues(new Uint8Array(32))));
    await this.edit((v) => {
      const live = v.operations.filter((o) => !o.outcome);
      if (live.some((o) => resources.some((r) => o.resources.some((s) => s.cm === r.cm || s.nf === r.nf)) || funding && o.funding === funding)) throw Error("C7 private journal: note or funding coin already reserved");
      v.operations.push({ id, action, phase: "draft", resources: structuredClone(resources), ...funding ? { funding } : {}, attempts: [] });
    });
    return id;
  }
  async prepared(id, result) {
    await this.edit((v) => {
      const op = v.operations.find((o) => o.id === id);
      if (!op || op.phase !== "draft") fail();
      Object.assign(op, { phase: "prepared", packet: c7Hex(result.packet), packetId: result.packetId, proof: result.proof, publicSignals: result.publicSignals, transaction: result.transaction });
      const since = result.transaction?.poolSequence;
      if (Number.isSafeInteger(since) && since >= 0) op.since = since;
    });
  }
  async releaseDraft(id) {
    await this.edit((v) => {
      const i = v.operations.findIndex((o) => o.id === id);
      if (i < 0 || v.operations[i].phase !== "draft") throw Error("An exposed C7 packet cannot be cancelled locally");
      v.operations.splice(i, 1);
    });
  }
  /** Marks each operation confirmed, conflicted (a note it spends was spent by another transition) or pending, from
   * a scan of the pool (scanC7Pool). */
  async reconcile(scan) {
    const stale = /* @__PURE__ */ Symbol("stale");
    for (let attempt = 0; ; attempt++) {
      const found = /* @__PURE__ */ new Map(), slot = (op) => op.id + "/" + (op.packetId ?? "");
      for (const op of (await this.reload()).operations) {
        const from = Number.isSafeInteger(op.since) ? op.since : 0;
        let confirmed = null, spent = false;
        if (op.transaction) {
          const p = readC7Packet(c7Unhex(op.packet), this.packetOptions);
          confirmed = await scan.transitionWith({ nfs: p.nfs.map(c7Hex), cms: p.cms.map(c7Hex), from });
        }
        if (!confirmed) {
          for (const r of op.resources) if (await scan.spentNullifier(r.nf, { from })) {
            spent = true;
            break;
          }
        }
        found.set(slot(op), { confirmed, spent });
        this.assertLive();
      }
      try {
        await this.edit((v) => {
          for (const op of v.operations) {
            const f = found.get(slot(op));
            if (!f) throw stale;
            const before = op.outcome === "confirmed" ? op.confirmedBy ?? null : null;
            op.outcome = f.confirmed ? "confirmed" : f.spent ? "conflicted" : null;
            op.confirmedBy = f.confirmed ? f.confirmed.txid ?? before : null;
          }
        });
        return;
      } catch (e) {
        if (e !== stale || attempt >= 3) throw e;
      }
    }
  }
  operation(id) {
    const op = this.value?.operations.find((o) => o.id === id);
    if (!op || op.phase !== "prepared" || op.outcome) throw Error("C7 operation is unavailable or already confirmed");
    return structuredClone(op);
  }
  summaries() {
    return this.value.operations.map((o) => ({ id: o.id, action: o.action, phase: o.phase, outcome: o.outcome ?? null, confirmedBy: o.confirmedBy ?? null, txid: o.signed?.txid ?? o.transaction?.txid ?? null }));
  }
  /** The block the wallet words were made after ({height, hash}), or null when the history does not know it. */
  get birth() {
    return this.value?.birth ? { ...this.value.birth } : null;
  }
  /** Forgets the birth block: the notes of the wallet are looked for in the whole pool history again. */
  async forgetBirth() {
    await this.edit((v) => {
      delete v.birth;
    });
  }
  backup() {
    if (!this.cipher) throw Error("C7 journal not open");
    return { type: TYPE, genesis: this.genesis, commitment: this.commitment, cipher: this.cipher };
  }
};

// src/c7-pool-tree.js
var C7_SUBTREE_HEIGHT = 10;
var C7_SUBTREE_LEAVES = 1 << C7_SUBTREE_HEIGHT;
var SUB = C7_SUBTREE_LEAVES;
var need2 = (ok, why) => {
  if (!ok) throw Error("C7 pool tree: " + why);
};
var EMPTY2;
function c7EmptyRoots() {
  if (!EMPTY2) {
    EMPTY2 = [new Uint8Array(32)];
    for (let i = 0; i < 32; i++) EMPTY2.push(poolTreeNode(EMPTY2[i], EMPTY2[i]));
  }
  return EMPTY2;
}
var C7Values = class {
  constructor(bytes3 = new Uint8Array(0), count = bytes3.length / 32) {
    this.bytes = bytes3;
    this.count = count;
  }
  at(i) {
    return this.bytes.subarray(32 * i, 32 * i + 32);
  }
  push(value) {
    if (32 * (this.count + 1) > this.bytes.length) {
      const next = new Uint8Array(Math.max(1024, 2 * this.bytes.length, 32 * (this.count + 1)));
      next.set(this.bytes.subarray(0, 32 * this.count));
      this.bytes = next;
    }
    this.bytes.set(value, 32 * this.count++);
  }
  append(values) {
    const n = values.length / 32;
    if (32 * (this.count + n) > this.bytes.length) {
      const next = new Uint8Array(Math.max(1024, 2 * this.bytes.length, 32 * (this.count + n)));
      next.set(this.bytes.subarray(0, 32 * this.count));
      this.bytes = next;
    }
    this.bytes.set(values, 32 * this.count);
    this.count += n;
  }
  truncate(count) {
    need2(count <= this.count, "truncate");
    this.count = count;
  }
  range(from, to) {
    return this.bytes.subarray(32 * from, 32 * to);
  }
  get used() {
    return this.bytes.subarray(0, 32 * this.count);
  }
};
function c7SubtreeLevels(leaves) {
  const E = c7EmptyRoots(), levels = [leaves];
  let row = leaves, width = leaves.length / 32;
  need2(width >= 1 && width <= SUB && Number.isInteger(width), "subtree width");
  for (let level = 0; level < C7_SUBTREE_HEIGHT; level++) {
    const above = Math.ceil(width / 2), next = new Uint8Array(32 * above);
    for (let k = 0; k < above; k++) {
      const left = row.subarray(64 * k, 64 * k + 32), right = 2 * k + 1 < width ? row.subarray(64 * k + 32, 64 * k + 64) : E[level];
      next.set(poolTreeNode(left, right), 32 * k);
    }
    levels.push(next);
    row = next;
    width = above;
  }
  return levels;
}
var C7AppendTree = class _C7AppendTree {
  /** `frontier` is {count, ommers}: for each set bit L of count, from the lowest, the root of the complete subtree of
   * 2^L leaves to the left of the next leaf. `caps` holds the roots of the complete subtrees of 1024 leaves from
   * subtree `capsFrom` on (all of them by default). With `capsFrom` above 0 the older roots are not loaded: the
   * tree appends and gives its root, and loadCaps() completes it before it gives a path. */
  constructor(frontier = { count: 0, ommers: [] }, caps = new C7Values(), capsFrom = 0) {
    need2(Number.isSafeInteger(frontier.count) && frontier.count >= 0 && frontier.count < 2 ** 32, "frontier count");
    this.count = frontier.count;
    this.left = new Array(33);
    let n = this.count, k = 0;
    for (let level = 0; level < 32; level++, n = Math.floor(n / 2)) if (n % 2) {
      need2(frontier.ommers[k]?.length === 32, "frontier node");
      this.left[level] = frontier.ommers[k++];
    }
    need2(k === frontier.ommers.length, "frontier shape");
    const complete = Math.floor(this.count / SUB);
    need2(caps instanceof C7Values && Number.isSafeInteger(capsFrom) && capsFrom >= 0 && capsFrom <= complete && caps.count >= complete - capsFrom, "subtree roots");
    this.capsFrom = capsFrom;
    this.caps = new C7Values(caps.bytes.slice(0, 32 * (complete - capsFrom)), complete - capsFrom);
    this.upper = null;
  }
  get capsLoaded() {
    return this.capsFrom === 0;
  }
  /** Gives the roots of the subtrees before the ones this tree has: `all` from subtree 0, at least up to here. */
  loadCaps(all) {
    if (this.capsFrom === 0) return;
    need2(all instanceof C7Values && all.count >= this.capsFrom, "subtree roots");
    const merged = new C7Values(new Uint8Array(32 * (this.capsFrom + this.caps.count)), 0);
    merged.append(all.range(0, this.capsFrom));
    merged.append(this.caps.used);
    this.caps = merged;
    this.capsFrom = 0;
    this.upper = null;
  }
  /** The tree with `count` leaves, from the roots of its complete subtrees and the leaves of the last one. */
  static async at(count, caps, leaves) {
    const complete = Math.floor(count / SUB), rest = count - complete * SUB;
    need2(caps instanceof C7Values && caps.count >= complete, "subtree roots");
    const top = new _C7AppendTree();
    for (let i = 0; i < complete; i++) top.append(caps.at(i));
    const low = new _C7AppendTree();
    if (rest) {
      const values = await leaves(complete * SUB, count);
      need2(values.length === 32 * rest, "subtree leaves");
      for (let i = 0; i < rest; i++) low.append(values.subarray(32 * i, 32 * i + 32));
    }
    const ommers = [];
    for (let level = 0; level < 32; level++) {
      const bit = Math.floor(count / 2 ** level) % 2;
      if (bit) ommers.push(level < C7_SUBTREE_HEIGHT ? low.left[level] : top.left[level - C7_SUBTREE_HEIGHT]);
    }
    return new _C7AppendTree({ count, ommers }, caps, 0);
  }
  get frontier() {
    const ommers = [];
    for (let level = 0, n = this.count; level < 32; level++, n = Math.floor(n / 2)) if (n % 2) ommers.push(this.left[level]);
    return { count: this.count, ommers };
  }
  /** Another tree at the same point, that appends without changing this one. */
  copy() {
    return new _C7AppendTree(this.frontier, this.caps, this.capsFrom);
  }
  /** The roots of the complete subtrees, from subtree `capsFrom`. */
  get subtreeRoots() {
    return this.caps;
  }
  append(leaf) {
    need2(leaf instanceof Uint8Array && leaf.length === 32 && this.count < 4294967295, "append");
    let node = leaf, n = this.count, level = 0;
    for (; ; ) {
      if (level === C7_SUBTREE_HEIGHT) this.caps.push(node);
      if (n % 2 === 0) {
        this.left[level] = node;
        break;
      }
      node = poolTreeNode(this.left[level], node);
      this.left[level] = void 0;
      n = (n - 1) / 2;
      level++;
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
    need2(this.capsFrom === 0, "subtree roots not loaded");
    if (this.upper?.count === count) return this.upper.levels;
    const E = c7EmptyRoots(), complete = Math.floor(count / SUB);
    let row = this.caps.range(0, complete).slice(), width = complete;
    if (count % SUB) {
      const root = lastRoot ?? c7SubtreeLevels(await leaves(complete * SUB, count))[C7_SUBTREE_HEIGHT];
      const grown = new Uint8Array(row.length + 32);
      grown.set(row);
      grown.set(root, row.length);
      row = grown;
      width++;
    }
    const levels = [row];
    for (let level = C7_SUBTREE_HEIGHT; level < 32; level++) {
      const above = Math.ceil(width / 2), next = new Uint8Array(32 * above);
      for (let k = 0; k < above; k++) next.set(poolTreeNode(row.subarray(64 * k, 64 * k + 32), 2 * k + 1 < width ? row.subarray(64 * k + 32, 64 * k + 64) : E[level]), 32 * k);
      levels.push(next);
      row = next;
      width = above;
    }
    this.upper = { count, levels };
    return levels;
  }
  /** The path of leaf `index` in the tree as it was with `count` leaves, and its root then. `leaves(from, to)` gives
   * the leaves in [from, to) as 32-byte values one after another; it is asked for at most two subtrees. */
  async pathAt(index, count, leaves) {
    need2(Number.isSafeInteger(index) && index >= 0 && index < count && count <= this.count, "leaf position");
    const E = c7EmptyRoots(), s = Math.floor(index / SUB), from = s * SUB, to = Math.min(count, from + SUB);
    const own = await leaves(from, to);
    need2(own instanceof Uint8Array && own.length === 32 * (to - from), "subtree leaves");
    const inner = c7SubtreeLevels(own), path = [];
    for (let level = 0, i = index - from; level < C7_SUBTREE_HEIGHT; level++, i = Math.floor(i / 2)) {
      const sibling = i ^ 1, row = inner[level];
      path.push(32 * sibling < row.length ? row.slice(32 * sibling, 32 * sibling + 32) : E[level]);
    }
    const last = Math.floor((count - 1) / SUB), levels = await this.#levelsAt(count, leaves, s === last && count % SUB ? inner[C7_SUBTREE_HEIGHT] : void 0);
    for (let level = C7_SUBTREE_HEIGHT, p = s; level < 32; level++, p = Math.floor(p / 2)) {
      const sibling = p ^ 1, row = levels[level - C7_SUBTREE_HEIGHT];
      path.push(32 * sibling < row.length ? row.slice(32 * sibling, 32 * sibling + 32) : E[level]);
    }
    return { path, root: levels[32 - C7_SUBTREE_HEIGHT].slice(0, 32) };
  }
};

// src/c7-pool-format.js
var C7_COMPACT_FORMAT = "c7-compact-v2";
var C7_COMPACT_FORMAT_V1 = "c7-compact-v1";
var C7_POOL_FORMS = ["D0", "D1", "T1", "T2", "T3", "W_partial_no_change", "W_partial_change", "W_full_no_change", "J2"];
var C7_FORM_CREATED = Uint8Array.of(1, 1, 1, 2, 3, 0, 1, 0, 1);
var C7_FORM_SPENT = Uint8Array.of(0, 0, 1, 1, 1, 1, 1, 1, 2);
var C7_OPENING_BYTES = 145;
var C7_MAX_ROW_BYTES = 1 + 4 + 32 + 3 * 32 + 32 + 3 * C7_COMPACT_RECORD_BYTES;
var RECORD = C7_COMPACT_RECORD_BYTES;
var ascii = (text3) => Uint8Array.from(text3, (c) => c.charCodeAt(0));
var MAGIC = { state: ascii("NPS2"), records: ascii("NPR2"), index: ascii("NPX1"), caps: ascii("NPK1"), tail: ascii("NPT1") };
var ZERO32 = new Uint8Array(32);
function c7PoolFail(why) {
  throw Error("C7 pool data: " + why);
}
var demand = (ok, why) => {
  if (!ok) c7PoolFail(why);
};
var c7HexOf = (b) => {
  let s = "";
  for (let i = 0; i < b.length; i++) s += (b[i] < 16 ? "0" : "") + b[i].toString(16);
  return s;
};
function c7BytesOf(text3, length) {
  demand(typeof text3 === "string" && text3.length % 2 === 0 && /^[0-9a-f]*$/.test(text3) && (length === void 0 || text3.length === 2 * length), "canonical hex");
  const out = new Uint8Array(text3.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(text3.substr(2 * i, 2), 16);
  return out;
}
var shown = (b) => c7HexOf(b.slice().reverse());
var serialized = (id) => c7BytesOf(id, 32).reverse();
var c7Sha256Hex = (bytes3) => c7HexOf(sha256(bytes3));
var isHash = (v) => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
function canonical(b, at) {
  if (b[at] < 48) return true;
  try {
    decodeField(b.subarray(at, at + 32));
    return true;
  } catch {
    return false;
  }
}
function nonzero(b, at) {
  for (let i = at; i < at + 32; i++) if (b[i]) return true;
  return false;
}
var sameBytes = (a, ai, b, bi, n) => {
  for (let i = 0; i < n; i++) if (a[ai + i] !== b[bi + i]) return false;
  return true;
};
var C7Writer = class {
  constructor(size = 1024) {
    this.bytes = new Uint8Array(size);
    this.length = 0;
  }
  #room(n) {
    if (this.length + n <= this.bytes.length) return;
    const next = new Uint8Array(Math.max(this.bytes.length * 2, this.length + n));
    next.set(this.bytes.subarray(0, this.length));
    this.bytes = next;
  }
  put(b) {
    this.#room(b.length);
    this.bytes.set(b, this.length);
    this.length += b.length;
    return this;
  }
  u8(n) {
    this.#room(1);
    this.bytes[this.length++] = n;
    return this;
  }
  u16(n) {
    this.#room(2);
    this.bytes[this.length++] = n & 255;
    this.bytes[this.length++] = n >>> 8 & 255;
    return this;
  }
  u32(n) {
    demand(Number.isSafeInteger(n) && n >= 0 && n <= 4294967295, "uint32");
    this.#room(4);
    const b = this.bytes, at = this.length;
    b[at] = n & 255;
    b[at + 1] = n >>> 8 & 255;
    b[at + 2] = n >>> 16 & 255;
    b[at + 3] = n >>> 24;
    this.length += 4;
    return this;
  }
  done() {
    return this.bytes.slice(0, this.length);
  }
};
var C7Reader = class {
  constructor(bytes3, what) {
    this.b = bytes3;
    this.at = 0;
    this.what = what;
    this.view = new DataView(bytes3.buffer, bytes3.byteOffset, bytes3.byteLength);
  }
  need(n) {
    demand(this.at + n <= this.b.length, this.what + " truncated");
  }
  u8() {
    this.need(1);
    return this.b[this.at++];
  }
  u16() {
    this.need(2);
    const v = this.view.getUint16(this.at, true);
    this.at += 2;
    return v;
  }
  u32() {
    this.need(4);
    const v = this.view.getUint32(this.at, true);
    this.at += 4;
    return v;
  }
  take(n) {
    this.need(n);
    const v = this.b.subarray(this.at, this.at + n);
    this.at += n;
    return v;
  }
  magic(m) {
    demand(sameBytes(this.take(m.length), 0, m, 0, m.length), this.what + " magic");
  }
  end() {
    demand(this.at === this.b.length, this.what + " length");
  }
};
function c7RowShape(f, format = C7_COMPACT_FORMAT) {
  const created = C7_FORM_CREATED[f], spent = C7_FORM_SPENT[f], head = f < 2 ? 1 : 5;
  const before = head + 32 * (spent + created), state = before + (format === C7_COMPACT_FORMAT && created ? 32 : 0);
  return { created, spent, head, before, state, full: state + RECORD * created };
}
function decodeC7CompactRow(row, format = C7_COMPACT_FORMAT, { records = true } = {}) {
  demand(format === C7_COMPACT_FORMAT || format === C7_COMPACT_FORMAT_V1, "compact row format");
  demand(row instanceof Uint8Array && row.length >= 1 && row[0] < C7_POOL_FORMS.length, "compact row form");
  const f = row[0], s = c7RowShape(f, format);
  demand(row.length === (records ? s.full : s.state), "compact row length");
  let at = s.head;
  const take = (n) => row.slice(at, at += n), list = (count, n) => Array.from({ length: count }, () => take(n));
  const rootIndex = f < 2 ? null : new DataView(row.buffer, row.byteOffset, row.byteLength).getUint32(1, true);
  const nfs = list(s.spent, 32), cms = list(s.created, 32), noteRoot = s.state > s.before ? take(32) : null;
  demand([...nfs, ...cms].every((v) => canonical(v, 0) && nonzero(v, 0)) && (!noteRoot || canonical(noteRoot, 0)), "compact row values");
  demand(s.spent < 2 || !sameBytes(nfs[0], 0, nfs[1], 0, 32), "compact row nullifiers");
  return { form: C7_POOL_FORMS[f], rootIndex, nfs, cms, noteRoot, records: records ? list(s.created, RECORD) : null };
}
function encodeC7CompactRow(row, { records = true, format = C7_COMPACT_FORMAT } = {}) {
  const f = typeof row.form === "number" ? row.form : C7_POOL_FORMS.indexOf(row.form), s = c7RowShape(f, format), w = new C7Writer(s.full);
  demand(f >= 0 && row.nfs.length === s.spent && row.cms.length === s.created, "row shape");
  w.u8(f);
  if (f >= 2) w.u32(row.rootIndex);
  for (const v of [...row.nfs, ...row.cms]) w.put(v);
  if (s.state > s.before) {
    demand(row.noteRoot?.length === 32, "row note root");
    w.put(row.noteRoot);
  }
  if (records) {
    demand(row.records?.length === s.created, "row records");
    for (const r of row.records) {
      demand(r.length === RECORD, "row record");
      w.put(r);
    }
  }
  return w.done();
}
var C7RowColumns = class {
  constructor(count) {
    this.count = count;
    this.forms = new Uint8Array(count);
    this.rootIndexes = new Uint32Array(count);
    this.nfEnd = new Uint32Array(count);
    this.cmEnd = new Uint32Array(count);
    this.rootEnd = new Uint32Array(count);
    this.nfs = null;
    this.cms = null;
    this.roots = null;
  }
  nfsOf(i) {
    return [i ? this.nfEnd[i - 1] : 0, this.nfEnd[i]];
  }
  cmsOf(i) {
    return [i ? this.cmEnd[i - 1] : 0, this.cmEnd[i]];
  }
  /** Row `i` as values: form name, rootIndex (null in a deposit), nullifiers, commitments and note root. */
  row(i) {
    const [n0, n1] = this.nfsOf(i), [c0, c1] = this.cmsOf(i), r = i ? this.rootEnd[i - 1] : 0;
    const slice = (b, a, z) => Array.from({ length: z - a }, (_, k) => b.slice(32 * (a + k), 32 * (a + k + 1)));
    return {
      form: C7_POOL_FORMS[this.forms[i]],
      rootIndex: this.forms[i] < 2 ? null : this.rootIndexes[i],
      nfs: slice(this.nfs, n0, n1),
      cms: slice(this.cms, c0, c1),
      noteRoot: this.rootEnd[i] > r ? this.roots.slice(32 * r, 32 * r + 32) : null
    };
  }
  get nfCount() {
    return this.count ? this.nfEnd[this.count - 1] : 0;
  }
  get cmCount() {
    return this.count ? this.cmEnd[this.count - 1] : 0;
  }
  get rootCount() {
    return this.count ? this.rootEnd[this.count - 1] : 0;
  }
};
function readStateRows(r, count) {
  const columns = new C7RowColumns(count), start = r.at, b = r.b;
  let nfs = 0, cms = 0, roots = 0;
  for (let i = 0; i < count; i++) {
    r.need(1);
    const f = b[r.at];
    demand(f < C7_POOL_FORMS.length, "row form");
    const s = c7RowShape(f);
    r.need(s.state);
    columns.forms[i] = f;
    columns.rootIndexes[i] = f < 2 ? 4294967295 : r.view.getUint32(r.at + 1, true);
    nfs += s.spent;
    cms += s.created;
    roots += s.created ? 1 : 0;
    columns.nfEnd[i] = nfs;
    columns.cmEnd[i] = cms;
    columns.rootEnd[i] = roots;
    r.at += s.state;
  }
  columns.nfs = new Uint8Array(32 * nfs);
  columns.cms = new Uint8Array(32 * cms);
  columns.roots = new Uint8Array(32 * roots);
  let at = start, n = 0, c = 0, k = 0;
  for (let i = 0; i < count; i++) {
    const s = c7RowShape(b[at]);
    at += s.head;
    for (let j = 0; j < s.spent; j++, at += 32, n++) {
      demand(canonical(b, at) && nonzero(b, at), "row nullifier");
      columns.nfs.set(b.subarray(at, at + 32), 32 * n);
    }
    if (s.spent === 2) demand(!sameBytes(b, at - 64, b, at - 32, 32), "row nullifiers");
    for (let j = 0; j < s.created; j++, at += 32, c++) {
      demand(canonical(b, at) && nonzero(b, at), "row commitment");
      columns.cms.set(b.subarray(at, at + 32), 32 * c);
    }
    if (s.created) {
      demand(canonical(b, at), "row note root");
      columns.roots.set(b.subarray(at, at + 32), 32 * k++);
      at += 32;
    }
  }
  return columns;
}
function writeStateRows(w, columns, from = 0, to = columns.count) {
  for (let i = from; i < to; i++) {
    const f = columns.forms[i], [n0, n1] = columns.nfsOf(i), [c0, c1] = columns.cmsOf(i), r = i ? columns.rootEnd[i - 1] : 0;
    w.u8(f);
    if (f >= 2) w.u32(columns.rootIndexes[i]);
    w.put(columns.nfs.subarray(32 * n0, 32 * n1)).put(columns.cms.subarray(32 * c0, 32 * c1));
    if (columns.rootEnd[i] > r) w.put(columns.roots.subarray(32 * r, 32 * r + 32));
  }
}
function decodeC7StatePart(bytes3) {
  demand(bytes3 instanceof Uint8Array, "state part bytes");
  const r = new C7Reader(bytes3, "state part");
  r.magic(MAGIC.state);
  const format = String.fromCharCode(...r.take(r.u8()));
  demand(format === C7_COMPACT_FORMAT, "state part format " + format);
  const poolId = shown(r.take(32)), index = r.u32(), previous = c7HexOf(r.take(32)), opening = r.take(C7_OPENING_BYTES).slice(), count = r.u32();
  demand(count >= 1 && count <= 65536, "state part rows");
  const columns = readStateRows(r, count);
  r.end();
  return { format, poolId, index, previous, opening, columns };
}
function encodeC7StatePart({ poolId, index, previous, opening, columns, from = 0, to = columns.count }) {
  demand(opening instanceof Uint8Array && opening.length === C7_OPENING_BYTES && isHash(previous), "state part header");
  const name = ascii(C7_COMPACT_FORMAT), w = new C7Writer(256 + 120 * (to - from));
  w.put(MAGIC.state).u8(name.length).put(name).put(serialized(poolId)).u32(index).put(c7BytesOf(previous, 32)).put(opening).u32(to - from);
  writeStateRows(w, columns, from, to);
  return w.done();
}
function decodeC7RecordsPart(bytes3) {
  demand(bytes3 instanceof Uint8Array, "records part bytes");
  const r = new C7Reader(bytes3, "records part");
  r.magic(MAGIC.records);
  const poolId = shown(r.take(32)), index = r.u32(), state = c7HexOf(r.take(32)), count = r.u32();
  demand(count >= 1 && count <= 65536, "records part rows");
  const heights = new Uint32Array(count), txids = new Array(count), recordEnd = new Uint32Array(count);
  let total = 0;
  const start = r.at;
  for (let i = 0; i < count; i++) {
    heights[i] = r.u32();
    txids[i] = shown(r.take(32));
    const n = r.u8();
    demand(n <= 3, "records part count");
    r.take(RECORD * n);
    total += n;
    recordEnd[i] = total;
  }
  r.end();
  const records = new Uint8Array(RECORD * total);
  for (let i = 0, at = start, k = 0; i < count; i++) {
    const n = recordEnd[i] - (i ? recordEnd[i - 1] : 0);
    at += 37;
    records.set(bytes3.subarray(at, at + RECORD * n), RECORD * k);
    at += RECORD * n;
    k += n;
  }
  return { poolId, index, state, count, heights, txids, recordEnd, records };
}
function c7CheckDescriptor(c, index) {
  demand(c && c.index === index && isHash(c.state) && (c.records === null || isHash(c.records)) && Number.isSafeInteger(c.first_height) && Number.isSafeInteger(c.last_height) && c.first_height >= 0 && c.last_height >= c.first_height && c.last_height <= 4294967295 && isHash(c.last_block), "chunk descriptor");
  return { index: c.index, state: c.state, records: c.records, first_height: c.first_height, last_height: c.last_height, last_block: c.last_block };
}
function encodeC7Frontier(w, frontier) {
  const bits = popcount(frontier.count);
  demand(frontier.ommers.length === bits, "frontier shape");
  w.u32(frontier.count);
  for (const o of frontier.ommers) w.put(o);
}
function decodeC7Frontier(r) {
  const count = r.u32(), ommers = [];
  for (let i = popcount(count); i > 0; i--) {
    const o = r.take(32).slice();
    demand(canonical(o, 0), "frontier node");
    ommers.push(o);
  }
  return { count, ommers };
}
function popcount(n) {
  let c = 0;
  for (; n; n = Math.floor(n / 2)) c += n & 1;
  return c;
}
function encodeC7ChunkIndex({ poolId, size, chunks }) {
  const w = new C7Writer(48 + 128 * chunks.length);
  w.put(MAGIC.index).put(serialized(poolId)).u32(size).u32(chunks.length);
  for (const c of chunks) {
    w.put(c7BytesOf(c.state, 32)).put(c.records ? c7BytesOf(c.records, 32) : ZERO32).u32(c.first_height).u32(c.last_height).put(c7BytesOf(c.last_block, 32));
    w.u32(c.start.notes).u32(c.start.nfs).u32(c.start.seen).u32(c.start.history).u32(c.start.sequence).u8(c.start.mode);
  }
  return w.done();
}
function decodeC7ChunkIndex(bytes3) {
  const r = new C7Reader(bytes3, "chunk index");
  r.magic(MAGIC.index);
  const poolId = shown(r.take(32)), size = r.u32(), count = r.u32(), chunks = [];
  demand(size >= 1 && size <= 65536, "chunk index size");
  for (let index = 0; index < count; index++) {
    const state = c7HexOf(r.take(32)), records = r.take(32), first_height = r.u32(), last_height = r.u32(), last_block = c7HexOf(r.take(32));
    const start = { notes: r.u32(), nfs: r.u32(), seen: r.u32(), history: r.u32(), sequence: r.u32(), mode: r.u8() };
    demand(start.sequence === index * size && start.mode < 2, "chunk index start");
    chunks.push({ ...c7CheckDescriptor({ index, state, records: nonzero(records, 0) ? c7HexOf(records) : null, first_height, last_height, last_block }, index), start });
  }
  r.end();
  return { poolId, size, chunks };
}
function encodeC7Caps({ notes, history }) {
  const w = new C7Writer(16 + notes.length + history.length);
  w.put(MAGIC.caps).u32(notes.length / 32).put(notes).u32(history.length / 32).put(history);
  return w.done();
}
function decodeC7Caps(bytes3) {
  const r = new C7Reader(bytes3, "subtree roots");
  r.magic(MAGIC.caps);
  const notes = r.take(32 * r.u32()).slice(), history = r.take(32 * r.u32()).slice();
  r.end();
  return { notes, history };
}
function encodeC7TailPiece({ poolId, first, rows, end }) {
  const w = new C7Writer(256 + 180 * rows.length);
  w.put(MAGIC.tail).put(serialized(poolId)).u32(first).u32(rows.length);
  for (const row of rows) {
    w.u32(row.height).put(row.block ? c7BytesOf(row.block, 32) : ZERO32).put(serialized(row.txid));
    w.put(encodeC7CompactRow(row, { records: false }));
  }
  encodeC7Frontier(w, end.notes);
  encodeC7Frontier(w, end.history);
  w.u32(end.nfs).u32(end.seen).u8(end.mode);
  return w.done();
}
function decodeC7TailPiece(bytes3) {
  const r = new C7Reader(bytes3, "tail piece");
  r.magic(MAGIC.tail);
  const poolId = shown(r.take(32)), first = r.u32(), count = r.u32(), rows = [];
  demand(count >= 1 && count <= 1 << 20, "tail piece rows");
  for (let i = 0; i < count; i++) {
    const height = r.u32(), hash2 = r.take(32), block = nonzero(hash2, 0) ? c7HexOf(hash2) : null, txid = shown(r.take(32));
    r.need(1);
    const f = r.b[r.at];
    demand(f < C7_POOL_FORMS.length, "tail piece form");
    const row = decodeC7CompactRow(r.take(c7RowShape(f).state), C7_COMPACT_FORMAT, { records: false });
    demand(row.cms.length === 0 || row.noteRoot, "tail piece note root");
    rows.push({ height, block, txid, form: row.form, rootIndex: row.rootIndex, nfs: row.nfs, cms: row.cms, noteRoot: row.noteRoot });
  }
  const end = { notes: decodeC7Frontier(r), history: decodeC7Frontier(r), nfs: r.u32(), seen: r.u32(), mode: r.u8() };
  demand(end.mode < 2, "tail piece mode");
  r.end();
  return { poolId, first, rows, end };
}
function concatBytes(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
var B64_INDEX = (() => {
  const t = new Int16Array(128).fill(-1);
  for (let i = 0; i < 64; i++) t[B64.charCodeAt(i)] = i;
  return t;
})();
function c7Base64(bytes3) {
  if (typeof bytes3.toBase64 === "function") return bytes3.toBase64();
  const parts = [];
  for (let at = 0; at < bytes3.length; at += 49152) {
    const end = Math.min(bytes3.length, at + 49152), codes = [];
    for (let i = at; i < end; i += 3) {
      const a = bytes3[i], b = i + 1 < end ? bytes3[i + 1] : 0, c = i + 2 < end ? bytes3[i + 2] : 0, n = a << 16 | b << 8 | c;
      codes.push(B64.charCodeAt(n >>> 18), B64.charCodeAt(n >>> 12 & 63), i + 1 < end ? B64.charCodeAt(n >>> 6 & 63) : 61, i + 2 < end ? B64.charCodeAt(n & 63) : 61);
    }
    parts.push(String.fromCharCode.apply(null, codes));
  }
  return parts.join("");
}
function c7FromBase64(text3) {
  if (typeof text3 !== "string" || text3.length % 4) return null;
  if (typeof Uint8Array.fromBase64 === "function") {
    try {
      return Uint8Array.fromBase64(text3);
    } catch {
      return null;
    }
  }
  const pad = text3.endsWith("==") ? 2 : text3.endsWith("=") ? 1 : 0, out = new Uint8Array(text3.length / 4 * 3 - pad);
  for (let i = 0, o = 0; i < text3.length; i += 4) {
    const last = i + 4 === text3.length, code = (k) => {
      const c2 = text3.charCodeAt(i + k);
      return c2 < 128 ? B64_INDEX[c2] : -1;
    };
    const a = code(0), b = code(1), c = last && pad === 2 ? 0 : code(2), d = last && pad ? 0 : code(3);
    if (a < 0 || b < 0 || c < 0 || d < 0) return null;
    const n = a << 18 | b << 12 | c << 6 | d;
    out[o++] = n >>> 16;
    if (o < out.length) out[o++] = n >>> 8 & 255;
    if (o < out.length) out[o++] = n & 255;
  }
  return out;
}

// src/c7-pool-indexed.js
var C7_INDEXED_LOW = 3;
var C7_INDEXED_PAGE_HEIGHT = 14;
var LOW = C7_INDEXED_LOW;
var GROUP = 1 << LOW;
var TOP = LOW + C7_INDEXED_PAGE_HEIGHT;
var PAGE_NODES = 1 << C7_INDEXED_PAGE_HEIGHT;
var MAGIC2 = [78, 73, 76, 49];
var STEP = 256;
var ZERO2 = new Uint8Array(32);
var need3 = (ok, why) => {
  if (!ok) throw Error("C7 indexed tree: " + why);
};
var compare = (a, ai, b, bi) => {
  for (let k = 0; k < 32; k++) {
    const d = a[ai + k] - b[bi + k];
    if (d) return d;
  }
  return 0;
};
var prefix = (b, a) => ((((b[a] * 256 + b[a + 1]) * 256 + b[a + 2]) * 256 + b[a + 3]) * 256 + b[a + 4]) * 256 + b[a + 5];
var le32 = (n) => {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, n, true);
  return b;
};
var concat3 = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};
var TAGS = { nf: new TextEncoder().encode("NIP043/nfleaf"), cm: new TextEncoder().encode("NIP043/cmleaf") };
var asBytes = (value) => typeof value === "bigint" ? encodeField(value) : (need3(value instanceof Uint8Array && value.length === 32, "value"), value);
var c7IndexedRoom = (count) => count + (count >> 4) + 64;
var Grow = class {
  constructor(width, capacity = 64, bytes3 = null, count = 0) {
    this.width = width;
    this.bytes = bytes3 ?? new Uint8Array(width * capacity);
    this.count = count;
  }
  reserve(count) {
    if (count * this.width <= this.bytes.length) return;
    const next = new Uint8Array(Math.max(count, Math.ceil(1.25 * this.bytes.length / this.width), 64) * this.width);
    next.set(this.bytes.subarray(0, this.count * this.width));
    this.bytes = next;
  }
  at(i) {
    return this.bytes.subarray(this.width * i, this.width * i + this.width);
  }
  set(i, value) {
    need3(i <= this.count, "level slot");
    this.reserve(i + 1);
    this.bytes.set(value, this.width * i);
    if (i === this.count) this.count++;
  }
};
var IndexedBase = class {
  constructor(kind) {
    need3(kind === "nf" || kind === "cm", "kind");
    this.kind = kind;
    this.tag = TAGS[kind];
    this.empty = c7EmptyRoots();
  }
  /** Number of stored nodes of level `l` (from LOW): the ones over at least one leaf. */
  nodesAt(l) {
    return Math.ceil(this.count / 2 ** l);
  }
  leaf(i) {
    if (i >= this.count) return ZERO2;
    const next = this.nextOf(i);
    return poseidonBytes(concat3(this.tag, this.value(i), this.value(next), le32(next)));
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
  node(l, k) {
    return k < this.nodesAt(l) ? this.stored(l, k) : this.empty[l];
  }
  get root() {
    return this.node(32, 0);
  }
  /** The siblings of leaf `i` from the leaves up, copied: later changes do not reach them. */
  path(i) {
    need3(Number.isInteger(i) && i >= 0 && i <= 4294967295, "tree slot");
    const rows = this.group(Math.floor(i / GROUP)), out = [];
    for (let l = 0; l < LOW; l++) out.push(rows[l][(i >>> l ^ 1) & GROUP / 2 ** l - 1].slice());
    for (let l = LOW; l < 32; l++) out.push(this.node(l, Math.floor(i / 2 ** l) ^ 1).slice());
    return out;
  }
  /** The nodes of level `l` + 1 over the nodes `dirty` of level `l` (sorted), hashed again; their places. */
  levelUp(l, dirty) {
    const up = [];
    for (const k of dirty) {
      const p = Math.floor(k / 2);
      if (up.at(-1) !== p) up.push(p);
    }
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
    for (let l = LOW; l < 32; l++) {
      dirty = this.levelUp(l, dirty);
      if (pace && dirty.length >= STEP) await pace();
    }
  }
  /** The entry before `value` (32 bytes, canonical) in value order, the one after it, and the index of the new leaf. */
  link(value) {
    need3(this.count < 4294967295 && compare(value, 0, ZERO2, 0) > 0, "indexed duplicate/range");
    const index = this.before(value), nextIndex = this.nextOf(index);
    need3(nextIndex === 0 || compare(value, 0, this.value(nextIndex), 0) < 0, "indexed ordering");
    return { index, nextIndex, n: this.count };
  }
  /** Inserts one value and returns its part of the transcript: the entry before it, its path, and the path of the
   * new leaf after the entry before changed. That path does not depend on the new leaf, so it is taken after both
   * changes. */
  insert(value) {
    const v = asBytes(value), { index, nextIndex, n } = this.link(v);
    const entry = concat3(le32(index), this.value(index), this.value(nextIndex), le32(nextIndex)), beforePath = this.path(index);
    this.setNext(index, n);
    this.append(v, nextIndex);
    let dirty = [.../* @__PURE__ */ new Set([Math.floor(index / GROUP), Math.floor(n / GROUP)])].sort((a, b) => a - b);
    for (const g of dirty) this.store(LOW, g, this.group(g)[LOW][0]);
    for (let l = LOW; l < 32; l++) dirty = this.levelUp(l, dirty);
    return concat3(entry, ...beforePath, ...this.path(n));
  }
  /** Inserts values one after another, a list or 32-byte values one after another, and hashes the changed nodes
   * once, at the end. `pace` as in rehash. */
  async insertMany(values, pace) {
    const list = values instanceof Uint8Array ? (need3(values.length % 32 === 0, "values"), Array.from({ length: values.length / 32 }, (_, i) => values.subarray(32 * i, 32 * i + 32))) : values;
    const groups = [];
    for (const value of list) {
      const v = asBytes(value), { index, nextIndex, n } = this.link(v);
      this.setNext(index, n);
      this.append(v, nextIndex);
      groups.push(Math.floor(index / GROUP), Math.floor(n / GROUP));
    }
    if (groups.length) await this.rehash(groups, pace);
  }
  /** A layer over this tree, for transitions that this tree must not keep. */
  fork() {
    return new C7IndexedLayer(this);
  }
};
var C7IndexedTree = class _C7IndexedTree extends IndexedBase {
  /** The tree of value 0 alone. */
  constructor(kind) {
    super(kind);
    this.values = new Grow(32);
    this.values.set(0, ZERO2);
    this.next = new Uint32Array(64);
    this.count = 1;
    this.levels = [];
    for (let l = LOW; l <= 32; l++) this.levels[l] = new Grow(32);
    this.order = Uint32Array.of(0);
    this.recent = [];
    this.store(LOW, 0, this.group(0)[LOW][0]);
    let dirty = [0];
    for (let l = LOW; l < 32; l++) dirty = this.levelUp(l, dirty);
  }
  value(i) {
    return this.values.at(i);
  }
  nextOf(i) {
    return this.next[i];
  }
  setNext(i, j) {
    this.next[i] = j;
  }
  stored(l, k) {
    return this.levels[l].at(k);
  }
  store(l, k, bytes3) {
    this.levels[l].set(k, bytes3);
  }
  append(value, next) {
    const n = this.count;
    this.values.set(n, value);
    if (n >= this.next.length) {
      const grown = new Uint32Array(Math.ceil(1.25 * this.next.length) + 64);
      grown.set(this.next);
      this.next = grown;
    }
    this.next[n] = next;
    this.count++;
    let lo = 0, hi = this.recent.length;
    while (lo < hi) {
      const mid = lo + hi >>> 1;
      if (compare(this.values.bytes, 32 * this.recent[mid], value, 0) < 0) lo = mid + 1;
      else hi = mid;
    }
    this.recent.splice(lo, 0, n);
    if (this.recent.length > 4096) this.merge();
  }
  merge() {
    const order = new Uint32Array(this.order.length + this.recent.length), v = this.values.bytes;
    let a = 0, b = 0, o = 0;
    while (a < this.order.length || b < this.recent.length) {
      if (b >= this.recent.length || a < this.order.length && compare(v, 32 * this.order[a], v, 32 * this.recent[b]) < 0) order[o++] = this.order[a++];
      else order[o++] = this.recent[b++];
    }
    this.order = order;
    this.recent = [];
  }
  /** The index of the largest value below `value`; a value already there is refused. */
  before(value) {
    const v = this.values.bytes;
    const below = (list) => {
      let lo = 0, hi = list.length;
      while (lo < hi) {
        const mid = lo + hi >>> 1;
        if (compare(v, 32 * list[mid], value, 0) < 0) lo = mid + 1;
        else hi = mid;
      }
      need3(lo === list.length || compare(v, 32 * list[lo], value, 0) !== 0, "indexed duplicate/range");
      return lo ? list[lo - 1] : -1;
    };
    const a = below(this.order), b = below(this.recent);
    return b >= 0 && (a < 0 || compare(v, 32 * b, v, 32 * a) > 0) ? b : a;
  }
  /** The tree of `values` (32-byte canonical values, one after another) inserted one after another into the tree of
   * value 0, built at once: see fromValues. */
  static async build(kind, values, options = {}) {
    need3(values instanceof Uint8Array && values.length % 32 === 0 && values.length / 32 < 4294967295, "values");
    const count = values.length / 32 + 1, bytes3 = new Uint8Array(32 * c7IndexedRoom(count));
    bytes3.set(values, 32);
    return _C7IndexedTree.fromValues(kind, bytes3, count, options);
  }
  /** The tree whose values, in the order they were inserted, are the first `count` of `bytes`: value 0 first, then
   * the others. `bytes` is kept, not copied, and the room after the values takes later insertions. Sorting links
   * the values, and the tree is hashed level by level, about one hash per leaf and one per node. With `pages`, the
   * saved pages of that tree (see `pages`), only the levels above the pages are hashed. `pace(done, total)`, when
   * given, is awaited every few groups and may throw to stop. */
  static async fromValues(kind, bytes3, count, { pages = null, pace } = {}) {
    need3(bytes3 instanceof Uint8Array && Number.isSafeInteger(count) && count >= 1 && count < 4294967295 && bytes3.length % 32 === 0 && bytes3.length >= 32 * count && compare(bytes3, 0, ZERO2, 0) === 0, "values");
    const tree = new _C7IndexedTree(kind), room = bytes3.length / 32;
    tree.values = new Grow(32, 0, bytes3, count);
    tree.count = count;
    tree.next = new Uint32Array(Math.max(64, room));
    const keys = new Float64Array(count), order = new Uint32Array(count);
    for (let i = 0; i < count; i++) {
      keys[i] = prefix(bytes3, 32 * i);
      order[i] = i;
    }
    order.sort((x, y) => keys[x] - keys[y] || compare(bytes3, 32 * x, bytes3, 32 * y));
    need3(order[0] === 0, "indexed duplicate/range");
    for (let k = 0; k + 1 < count; k++) {
      need3(compare(bytes3, 32 * order[k], bytes3, 32 * order[k + 1]) !== 0, "indexed duplicate/range");
      tree.next[order[k]] = order[k + 1];
    }
    tree.next[order[count - 1]] = 0;
    tree.order = order;
    tree.recent = [];
    for (let l = LOW; l <= 32; l++) tree.levels[l] = new Grow(32, Math.max(1, Math.ceil(room / 2 ** l)));
    const groups = Math.ceil(count / GROUP);
    if (pages) tree.readPages(pages);
    else for (let g = 0; g < groups; g++) {
      tree.levels[LOW].set(g, tree.group(g)[LOW][0]);
      if (pace && g % STEP === STEP - 1) await pace(g + 1, groups);
    }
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
      const parts = [Uint8Array.from(MAGIC2), Uint8Array.of(this.kind === "nf" ? 0 : 1), le32(this.count), le32(j)];
      for (let l = LOW; l <= TOP; l++) {
        const width = PAGE_NODES >>> l - LOW, first = j * width, end = Math.min(first + width, this.nodesAt(l));
        parts.push(this.levels[l].bytes.subarray(32 * first, 32 * end));
      }
      out.push(concat3(...parts));
    }
    return out;
  }
  /** Takes the levels LOW to TOP from saved pages of a tree with these values. A page of another tree is refused. */
  readPages(pages) {
    need3(Array.isArray(pages) && pages.length === this.nodesAt(TOP), "indexed page count");
    pages.forEach((bytes3, j) => {
      need3(bytes3 instanceof Uint8Array && bytes3.length >= 13 && MAGIC2.every((b, i) => bytes3[i] === b), "indexed page magic");
      const view = new DataView(bytes3.buffer, bytes3.byteOffset, bytes3.length);
      need3(bytes3[4] === (this.kind === "nf" ? 0 : 1) && view.getUint32(5, true) === this.count && view.getUint32(9, true) === j, "indexed page header");
      let at = 13;
      for (let l = LOW; l <= TOP; l++) {
        const width = PAGE_NODES >>> l - LOW, first = j * width, end = Math.min(first + width, this.nodesAt(l)), level = this.levels[l];
        need3(level.count === first && at + 32 * (end - first) <= bytes3.length, "indexed page length");
        level.reserve(end);
        level.bytes.set(bytes3.subarray(at, at + 32 * (end - first)), 32 * first);
        level.count = end;
        at += 32 * (end - first);
      }
      need3(at === bytes3.length, "indexed page length");
    });
  }
};
var C7IndexedLayer = class extends IndexedBase {
  constructor(under) {
    super(under.kind);
    this.under = under;
    this.first = under.count;
    this.count = under.count;
    this.added = [];
    this.links = /* @__PURE__ */ new Map();
    this.nodes = Array.from({ length: 33 }, () => /* @__PURE__ */ new Map());
    this.sorted = [];
  }
  value(i) {
    return i < this.first ? this.under.value(i) : this.added[i - this.first].value;
  }
  nextOf(i) {
    const own = this.links.get(i);
    return own !== void 0 ? own : i < this.first ? this.under.nextOf(i) : this.added[i - this.first].next;
  }
  setNext(i, j) {
    this.links.set(i, j);
  }
  stored(l, k) {
    return this.nodes[l].get(k) ?? this.under.node(l, k);
  }
  store(l, k, bytes3) {
    this.nodes[l].set(k, bytes3);
  }
  append(value, next) {
    const n = this.count;
    this.added.push({ value: value.slice(), next });
    this.count++;
    let lo = 0, hi = this.sorted.length;
    while (lo < hi) {
      const mid = lo + hi >>> 1;
      if (compare(this.value(this.sorted[mid]), 0, value, 0) < 0) lo = mid + 1;
      else hi = mid;
    }
    this.sorted.splice(lo, 0, n);
  }
  before(value) {
    const deep = this.under.before(value);
    let lo = 0, hi = this.sorted.length;
    while (lo < hi) {
      const mid = lo + hi >>> 1;
      if (compare(this.value(this.sorted[mid]), 0, value, 0) < 0) lo = mid + 1;
      else hi = mid;
    }
    need3(lo === this.sorted.length || compare(this.value(this.sorted[lo]), 0, value, 0) !== 0, "indexed duplicate/range");
    const own = lo ? this.sorted[lo - 1] : -1;
    return own >= 0 && compare(this.value(own), 0, this.value(deep), 0) > 0 ? own : deep;
  }
};

// src/c7-pool-state.js
var need4 = (ok, why) => {
  if (!ok) throw Error("C7 pool state: " + why);
};
var ZERO3 = new Uint8Array(32);
var C7_SETTLED_CONFIRMATIONS = 10;
var C7_LEVELS_EVERY = 1024;
var PARTS_KEPT = 64;
var le322 = (n) => Uint8Array.of(n & 255, n >>> 8 & 255, n >>> 16 & 255, n >>> 24);
function c7OpeningCounts(opening) {
  const b = typeof opening === "string" ? Uint8Array.from(opening.match(/../g) ?? [], (v2) => parseInt(v2, 16)) : opening;
  need4(b instanceof Uint8Array && b.length === C7_OPENING_BYTES, "opening");
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  return {
    notes: v.getUint32(96, true),
    nfs: v.getUint32(100, true),
    seen: v.getUint32(104, true),
    mode: b[108],
    history: v.getUint32(141, true),
    notesRoot: b.slice(0, 32),
    nfsRoot: b.slice(32, 64),
    seenRoot: b.slice(64, 96),
    historyRoot: b.slice(109, 141)
  };
}
var C7MemoryStore = class {
  #entries = /* @__PURE__ */ new Map();
  async read(key) {
    return this.#entries.get(key) ?? null;
  }
  async compareAndSwap(key, expected, replacement) {
    if ((this.#entries.get(key) ?? null) !== expected) return false;
    this.#entries.set(key, replacement);
    return true;
  }
  async remove(key) {
    this.#entries.delete(key);
  }
  keys() {
    return [...this.#entries.keys()];
  }
};
var prefix2 = (b, a) => ((((b[a] * 256 + b[a + 1]) * 256 + b[a + 2]) * 256 + b[a + 3]) * 256 + b[a + 4]) * 256 + b[a + 5];
function c7Compare(a, ai, b, bi) {
  for (let k = 0; k < 32; k++) {
    const d = a[ai + k] - b[bi + k];
    if (d) return d;
  }
  return 0;
}
function c7SortedOrder(values) {
  const n = values.length / 32, keys = new Float64Array(n), order = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    keys[i] = prefix2(values, 32 * i);
    order[i] = i;
  }
  order.sort((x, y) => keys[x] - keys[y] || c7Compare(values, 32 * x, values, 32 * y));
  return order;
}
function c7LowerBound(values, order, value) {
  let lo = 0, hi = order.length;
  while (lo < hi) {
    const mid = lo + hi >>> 1;
    if (c7Compare(values, 32 * order[mid], value, 0) < 0) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
var C7StatePart = class {
  constructor(bytes3) {
    const p = decodeC7StatePart(bytes3);
    this.index = p.index;
    this.opening = p.opening;
    this.previous = p.previous;
    this.poolId = p.poolId;
    this.columns = p.columns;
    this.size = bytes3.length;
    this.nfOrder = null;
    this.cmOrder = null;
  }
  get nfSorted() {
    return this.nfOrder ??= c7SortedOrder(this.columns.nfs);
  }
  get cmSorted() {
    return this.cmOrder ??= c7SortedOrder(this.columns.cms);
  }
};
var C7PoolState = class {
  constructor() {
    this.memoryStore = new C7MemoryStore();
    this.levelsEvery = C7_LEVELS_EVERY;
    this.clear();
  }
  /** Forgets everything: the next scan reads the pool again, from the store or from the node. */
  clear() {
    this.binding = null;
    this.store = null;
    this.size = null;
    this.chunkCount = 0;
    this.chunks = [];
    this.indexName = null;
    this.capsName = null;
    this.parts = /* @__PURE__ */ new Map();
    this.sealedCounts = { notes: 0, nfs: 1, seen: 1, history: 0, mode: 0 };
    this.sealedFrontiers = { notes: { count: 0, ommers: [] }, history: { count: 0, ommers: [] } };
    this.sealedPoint = null;
    this.pieces = [];
    this.tailRows = [];
    this.fresh = [];
    this.notes = new C7AppendTree();
    this.history = new C7AppendTree();
    this.nfs = 1;
    this.seen = 1;
    this.mode = 0;
    this.point = null;
    this.pointBlock = null;
    this.bound = null;
    this.publications = [];
    this.sealAt = null;
    this.capsCounts = null;
    this.cipher = null;
    this.world = null;
    this.levels = [];
    this.levelsPending = false;
    this.dropped = [];
    this.settled = 0;
    this.fetchState = null;
  }
  /** Ties this object to one account and pool. Another one clears it. */
  attach(binding, store) {
    if (this.binding !== binding) {
      this.clear();
      this.binding = binding;
    }
    this.store = store;
  }
  get tailCount() {
    return this.pieces.reduce((n, p) => n + p.count, 0) + this.fresh.length;
  }
  get sealedSequence() {
    return this.chunkCount * (this.size ?? 0);
  }
  get sequence() {
    return this.sealedSequence + this.tailCount;
  }
  /** Counts as in an opening, at the end of the tail. */
  get counts() {
    return { notes: this.notes.count, nfs: this.nfs, seen: this.seen, mode: this.mode, history: this.history.count };
  }
  get tail() {
    need4(this.tailRows, "tail not read");
    return this.tailRows.length ? this.fresh.length ? [...this.tailRows, ...this.fresh] : this.tailRows : this.fresh;
  }
  /* --- Pages read when needed. --- */
  async loadIndex() {
    if (this.chunks) return this.chunks;
    need4(this.indexName, "chunk index");
    const bytes3 = await this.store.readPage(this.indexName);
    if (!bytes3) throw Object.assign(Error("C7 pool state: the chunk index is missing or damaged"), { code: "C7_PAGE_MISSING" });
    const index = decodeC7ChunkIndex(bytes3);
    need4(index.size === this.size && index.chunks.length === this.chunkCount, "chunk index shape");
    this.chunks = index.chunks;
    return this.chunks;
  }
  async loadCaps() {
    if (this.notes.capsLoaded && this.history.capsLoaded) return;
    let caps = { notes: new C7Values(), history: new C7Values() };
    if (this.capsName) {
      const bytes3 = await this.store.readPage(this.capsName);
      if (!bytes3) throw Object.assign(Error("C7 pool state: the subtree roots are missing or damaged"), { code: "C7_PAGE_MISSING" });
      const c = decodeC7Caps(bytes3);
      caps = { notes: new C7Values(c.notes), history: new C7Values(c.history) };
    }
    this.notes.loadCaps(caps.notes);
    this.history.loadCaps(caps.history);
  }
  async loadTail() {
    if (this.tailRows) return this.tail;
    const rows = [];
    for (const piece of this.pieces) {
      const bytes3 = await this.store.readPage(piece.name);
      if (!bytes3) throw Object.assign(Error("C7 pool state: a tail piece is missing or damaged"), { code: "C7_PAGE_MISSING" });
      const p = decodeC7TailPiece(bytes3);
      need4(p.first === this.sealedSequence + rows.length && p.rows.length === piece.count, "tail piece place");
      p.rows.forEach((row, i) => rows.push({ ...row, sequence: p.first + i + 1 }));
      piece.end = p.end;
    }
    this.tailRows = rows;
    return this.tail;
  }
  /* --- Parts. --- */
  async readPart(name) {
    return this.store.readState(name);
  }
  async keepPart(name, bytes3) {
    await this.store.writeState(name, bytes3);
  }
  /** The state part of chunk `k`, from memory or from the store. Kept in memory among the ones used last, unless
   * `keep` is false. */
  async part(k, { keep = true } = {}) {
    let part = this.parts.get(k);
    if (part) {
      this.parts.delete(k);
      this.parts.set(k, part);
      return part;
    }
    const chunk = (await this.loadIndex())[k];
    need4(chunk, "chunk " + k);
    let bytes3 = await this.readPart(chunk.state);
    if (!bytes3 && this.fetchState) {
      bytes3 = await this.fetchState(k, chunk.state);
      if (bytes3) await this.keepPart(chunk.state, bytes3);
    }
    if (!bytes3) throw Object.assign(Error("C7 pool state: the state part of chunk " + k + " is missing or damaged; scan again"), { code: "C7_PART_MISSING", chunk: k });
    part = new C7StatePart(bytes3);
    need4(part.columns.count === this.size && part.index === k, "stored state part");
    if (keep) {
      this.parts.set(k, part);
      if (this.parts.size > PARTS_KEPT) this.parts.delete(this.parts.keys().next().value);
    }
    return part;
  }
  /** The chunk that holds the value of ordinal `i` of a kind ('notes', 'nfs', 'history'), or -1 when the tail does. */
  async chunkOf(kind, i) {
    const chunks = await this.loadIndex();
    const first = (c) => kind === "nfs" ? c.start.nfs - 1 : c.start[kind];
    const end = kind === "nfs" ? this.sealedCounts.nfs - 1 : this.sealedCounts[kind];
    if (!chunks.length || i >= end) return -1;
    let lo = 0, hi = chunks.length - 1;
    while (lo < hi) {
      const mid = lo + hi + 1 >>> 1;
      if (first(chunks[mid]) <= i) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }
  /** The values of ordinals [from, to) of one kind, 'notes' (commitments) or 'history' (note roots), one after
   * another, from the parts and the tail. */
  async leaves(kind, from, to) {
    need4(kind === "notes" || kind === "history", "leaf kind");
    const out = new Uint8Array(32 * (to - from));
    let i = from;
    while (i < to) {
      const k = await this.chunkOf(kind, i);
      if (k < 0) break;
      const part = await this.part(k), first = this.chunks[k].start[kind], values = kind === "notes" ? part.columns.cms : part.columns.roots;
      const n = Math.min(to - i, first + values.length / 32 - i);
      out.set(values.subarray(32 * (i - first), 32 * (i - first + n)), 32 * (i - from));
      i += n;
    }
    if (i < to) {
      let ordinal = this.sealedCounts[kind];
      for (const row of await this.loadTail()) {
        const list = kind === "notes" ? row.cms : row.noteRoot ? [row.noteRoot] : [];
        for (const v of list) {
          if (ordinal >= i && ordinal < to) out.set(v, 32 * (ordinal - from));
          ordinal++;
        }
        if (ordinal >= to) break;
      }
      need4(ordinal >= to, "leaves past the end");
    }
    return out;
  }
  /** Transition `sequence` (1 for the first) as {sequence, form, rootIndex, nfs, cms, noteRoot}, with its height,
   * block and txid when the tail holds it. */
  async transition(sequence) {
    need4(Number.isSafeInteger(sequence) && sequence >= 1 && sequence <= this.sequence, "transition");
    if (sequence > this.sealedSequence) return (await this.loadTail())[sequence - this.sealedSequence - 1];
    const k = Math.floor((sequence - 1) / this.size), part = await this.part(k);
    return { sequence, ...part.columns.row(sequence - 1 - k * this.size) };
  }
  /** The transition that inserted `value` (32 bytes) of a kind, 'nfs' or 'notes': {sequence}, or null. Searches the
   * tail and then the parts, newest first, down to the transition after `from`. */
  async find(kind, value, { from = 0 } = {}) {
    need4(kind === "nfs" || kind === "notes", "value kind");
    const tail = await this.loadTail();
    for (let t = tail.length - 1; t >= 0 && tail[t].sequence > from; t--)
      for (const v of kind === "nfs" ? tail[t].nfs : tail[t].cms) if (c7Compare(v, 0, value, 0) === 0) return { sequence: tail[t].sequence };
    for (let k = this.chunkCount - 1; k >= 0 && (k + 1) * this.size > from; k--) {
      const part = await this.part(k), columns = part.columns, values = kind === "nfs" ? columns.nfs : columns.cms;
      const order = kind === "nfs" ? part.nfSorted : part.cmSorted, at = c7LowerBound(values, order, value);
      if (at < order.length && c7Compare(values, 32 * order[at], value, 0) === 0) {
        const local = order[at], ends = kind === "nfs" ? columns.nfEnd : columns.cmEnd;
        let lo = 0, hi = columns.count - 1;
        while (lo < hi) {
          const mid = lo + hi >>> 1;
          if (ends[mid] > local) hi = mid;
          else lo = mid + 1;
        }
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
    return this.notes.pathAt(position, count, (a, b) => this.leaves("notes", a, b));
  }
  /** How many nullifiers and commitments transitions 1 to `s` inserted. */
  async #countsAt(s) {
    if (s >= this.sealedSequence) {
      let nfs = this.sealedCounts.nfs - 1, cms = this.sealedCounts.seen - 1;
      if (s > this.sealedSequence) for (const row of (await this.loadTail()).slice(0, s - this.sealedSequence)) {
        nfs += row.nfs.length;
        cms += row.cms.length;
      }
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
    need4(Number.isSafeInteger(from) && from >= 0 && from <= to && to <= this.sequence, "transitions");
    const a = await this.#countsAt(from), b = await this.#countsAt(to), lead = tree ? 1 : 0;
    const count = { nfs: lead + b.nfs - a.nfs, cms: lead + b.cms - a.cms };
    const out = { count, nfs: new Uint8Array(32 * (tree ? c7IndexedRoom(count.nfs) : count.nfs)), cms: new Uint8Array(32 * (tree ? c7IndexedRoom(count.cms) : count.cms)) };
    const at = { nfs: 32 * lead, cms: 32 * lead };
    let s = from;
    while (s < to && s < this.sealedSequence) {
      const k = Math.floor(s / this.size), first = k * this.size, c = (await this.part(k, { keep: false })).columns;
      const i0 = s - first, i1 = Math.min(to, first + this.size) - first;
      for (const [key, values, [v0], [, v1]] of [["nfs", c.nfs, c.nfsOf(i0), c.nfsOf(i1 - 1)], ["cms", c.cms, c.cmsOf(i0), c.cmsOf(i1 - 1)]]) {
        out[key].set(values.subarray(32 * v0, 32 * v1), at[key]);
        at[key] += 32 * (v1 - v0);
      }
      s = first + i1;
      onProgress?.({ phase: "values", chunk: k + 1, chunks: this.chunkCount });
    }
    if (s < to) for (const row of (await this.loadTail()).slice(s - this.sealedSequence, to - this.sealedSequence)) {
      for (const v of row.nfs) {
        out.nfs.set(v, at.nfs);
        at.nfs += 32;
      }
      for (const v of row.cms) {
        out.cms.set(v, at.cms);
        at.cms += 32;
      }
    }
    need4(at.nfs === 32 * count.nfs && at.cms === 32 * count.cms, "indexed values");
    return out;
  }
  /** The public world at the end of the tail, which must have the opening `opening`, for the transactions built on
   * it. Its indexed trees are a base at a settled transition and a layer over it to the end of the tail. The base
   * comes from memory, from a saved level set (the newest first) or from the values of the pool, in that order: a
   * source whose trees do not give the opening is dropped and the next one is tried. The base moves to the last
   * settled transition when it is levelsEvery transitions behind it; the scanner then keeps its levels (levelPages).
   * `onProgress(p)` is told how far it went; `pace()`, awaited between steps of hashing, may throw to stop. */
  async publicWorld(opening, { onProgress, pace } = {}) {
    const expected = typeof opening === "string" ? opening : c7HexOf(opening);
    await this.loadCaps();
    const target = this.sequence, settled = Math.min(target, Math.max(this.settled, this.sealedSequence));
    for (const source of ["memory", ...this.levels.filter((set) => set.sequence <= target), "values"]) {
      if (source === "memory" && !(this.world && this.world.base.sequence <= target)) continue;
      const trees = await this.#indexed(source, target, settled, { onProgress, pace });
      if (!trees) continue;
      const world = new C7PoolWorld(this, { notes: this.notes, history: this.history, nfs: trees.nfs, seen: trees.seen, mode: this.mode });
      if (c7HexOf(world.opening()) === expected) return world;
      this.world = null;
      this.levelsPending = false;
      if (typeof source === "object") this.#dropLevels(source);
    }
    need4(false, "state opening");
  }
  /** The layer of the indexed trees at transition `target`, from `source`: 'memory', a level set or 'values'. Null
   * when a level set cannot be read: it is dropped. */
  async #indexed(source, target, settled, { onProgress, pace }) {
    let w = source === "memory" ? this.world : null;
    const step = (phase) => async (done, total) => {
      onProgress?.({ phase, done, total });
      await pace?.();
    };
    if (!w) {
      const set = typeof source === "object" ? source : null;
      let pages = null;
      if (set) {
        onProgress?.({ phase: "levels" });
        pages = await this.#readLevels(set);
        if (!pages) {
          this.#dropLevels(set);
          return null;
        }
      }
      const at = set ? set.sequence : settled, values = await this.indexedValues(0, at, { tree: true, onProgress });
      const build = (kind, key) => C7IndexedTree.fromValues(kind, values[key], values.count[key], { pages: pages?.[key] ?? null, pace: step("indexed-trees") });
      let base;
      try {
        base = { nfs: await build("nf", "nfs"), seen: await build("cm", "cms"), sequence: at };
      } catch (e) {
        if (set && /indexed page/.test(e?.message)) {
          this.#dropLevels(set);
          return null;
        }
        throw e;
      }
      w = this.world = { base, layer: null };
      this.levelsPending = !set;
    }
    let moving = true;
    try {
      if (settled - w.base.sequence >= this.levelsEvery) {
        const v = await this.indexedValues(w.base.sequence, settled, { onProgress });
        w.layer = null;
        await w.base.nfs.insertMany(v.nfs, step("settling"));
        await w.base.seen.insertMany(v.cms, step("settling"));
        w.base.sequence = settled;
        this.levelsPending = true;
      }
      moving = false;
      if (w.layer && w.layer.sequence > target) w.layer = null;
      w.layer ??= { nfs: w.base.nfs.fork(), seen: w.base.seen.fork(), sequence: w.base.sequence };
      if (w.layer.sequence < target) {
        const v = await this.indexedValues(w.layer.sequence, target, { onProgress });
        await w.layer.nfs.insertMany(v.nfs, step("applying"));
        await w.layer.seen.insertMany(v.cms, step("applying"));
        w.layer.sequence = target;
      }
    } catch (e) {
      if (moving) {
        this.world = null;
        this.levelsPending = false;
      } else w.layer = null;
      throw e;
    }
    return w.layer;
  }
  /** The pages of a level set, or null when one is missing or damaged. */
  async #readLevels(set) {
    const read = async (names) => {
      const out = [];
      for (const name of names) {
        const bytes3 = await this.store.readPage(name);
        if (!bytes3) return null;
        out.push(bytes3);
      }
      return out;
    };
    const nfs = await read(set.nfs), cms = nfs && await read(set.seen);
    if (nfs && cms) return { nfs, cms };
    if (await this.store.headChanged()) throw Object.assign(Error("C7 pool state: the pool state changed in another tab; retry"), { code: "C7_HEAD_RACE" });
    return null;
  }
  #dropLevels(set) {
    if (!this.levels.includes(set)) return;
    this.levels = this.levels.filter((s) => s !== set);
    this.dropped.push(...set.nfs, ...set.seen);
  }
  /** When the base has levels that no saved set holds: their pages, as [name, bytes], and the names of the pages let
   * go. The saved sets become the new one and, of the ones before it, the newest at or below the sealed point, or
   * else the newest. Null when there is nothing to save. */
  levelPages() {
    const base = this.world?.base;
    if (!this.levelsPending || !base) return null;
    const pages = [], names = (tree) => tree.pages().map((bytes3) => {
      const name = c7Sha256Hex(bytes3);
      pages.push([name, bytes3]);
      return name;
    });
    const set = { sequence: base.sequence, nfs: names(base.nfs), seen: names(base.seen) };
    const older = this.levels.filter((s) => s.sequence < set.sequence), keep = older.find((s) => s.sequence <= this.sealedSequence) ?? older[0];
    const dropped = this.levels.filter((s) => s !== keep).flatMap((s) => [...s.nfs, ...s.seen]);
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
    const names = this.levels.flatMap((s) => [...s.nfs, ...s.seen]);
    this.world = null;
    this.levelsPending = false;
    this.levels = [];
    return names;
  }
};
var C7PoolWorld = class _C7PoolWorld {
  constructor(pool, { notes, history, nfs, seen, mode }) {
    Object.assign(this, { pool, notes, history, nfs, seen, mode });
    this.added = [];
  }
  get noteCount() {
    return this.notes.count;
  }
  opening() {
    return concatBytes(
      this.notes.root,
      this.nfs.root,
      this.seen.root,
      le322(this.notes.count),
      le322(this.nfs.count),
      le322(this.seen.count),
      Uint8Array.of(this.mode),
      this.history.root,
      le322(this.history.count)
    );
  }
  /** A world on top of this one: this one is read and stays as it is. */
  fork() {
    return new _C7PoolWorld(this.pool, { notes: this.notes.copy(), history: this.history.copy(), nfs: this.nfs.fork(), seen: this.seen.fork(), mode: this.mode });
  }
  historyIndexOf(root) {
    return this.pool.historyIndexOf(root);
  }
  async #historyPath(index) {
    const known = this.pool.history.count;
    return (await this.history.pathAt(index, this.history.count, async (a, b) => {
      const out = new Uint8Array(32 * (b - a)), inPool = Math.min(b, known);
      if (inPool > a) out.set(await this.pool.leaves("history", a, inPool), 0);
      for (let i = Math.max(a, known); i < b; i++) out.set(this.added[i - known], 32 * (i - a));
      return out;
    })).path;
  }
  /** The transcript of a transition, as C7PublicWorld.transition gives it, applied to this world. */
  async transition({ form, cms, nfs, rootIndex }) {
    need4(C7_FORMS.includes(form), "form");
    const f = C7_FORMS.indexOf(form), dep = f < 2, join = form === "J2", old = this.opening(), parts = [];
    need4(cms.length === C7_FORM_CREATED[f] && nfs.length === C7_FORM_SPENT[f], "transition shape");
    need4(this.mode === Number(form !== "D0"), "mode");
    if (!dep) {
      need4(Number.isInteger(rootIndex) && rootIndex >= 0 && rootIndex < this.history.count, "historical root");
      parts.push(le322(rootIndex), ...await this.#historyPath(rootIndex));
    }
    need4(new Set(nfs.map(c7HexOf)).size === nfs.length, "duplicate nullifiers");
    for (const nf of nfs) parts.push(this.nfs.insert(decodeField(nf)));
    for (const cm of cms) {
      need4(this.notes.count <= 4294967293 && decodeField(cm) > 0n, "note capacity/value");
      parts.push(...this.notes.nextPath());
      this.notes.append(cm);
      parts.push(this.seen.insert(decodeField(cm)));
    }
    if (cms.length) {
      need4(this.history.count < 4294967295, "historical capacity");
      const root = this.notes.root;
      parts.push(...this.history.nextPath());
      this.history.append(root);
      this.added.push(root);
    }
    this.mode = Number(form !== "W_full_no_change");
    const raw = concatBytes(Uint8Array.of(join ? 3 : 2, f), old, this.opening(), ...dep ? [ZERO3] : nfs, ...cms, ...parts);
    need4(raw.length <= 15360, "transcript capacity");
    return raw;
  }
};

// src/c7-operations.js
var OPS = ["D", "T1", "T2", "T3", "W"];
var MAX_MONEY = 2100000000000000000n;
var QUANTUM2 = 10000000000n;
var EMPTY_W_DATA = "04bf938a28af8bc7ab2810e0adf3cbbb55aa4feb79827feed2722c5123baac15";
var utf82 = (s) => new TextEncoder().encode(s);
var hex3 = (b) => Array.from(b, (v) => v.toString(16).padStart(2, "0")).join("");
var same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
function require2(ok, reason) {
  if (!ok) throw new Error("C7: " + reason);
}
function bytes(value, length, label) {
  require2(value instanceof Uint8Array && value.length === length, label + " length");
  return value;
}
function unhex2(value, length) {
  require2(typeof value === "string" && /^[0-9a-f]*$/.test(value) && value.length === length * 2, "canonical hex");
  return Uint8Array.from(value.match(/../g) ?? [], (v) => parseInt(v, 16));
}
function concat4(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}
function le(value, length) {
  let n = BigInt(value);
  require2(n >= 0n, "unsigned integer");
  const out = new Uint8Array(length);
  for (let i = 0; i < length; i++, n >>= 8n) out[i] = Number(n & 255n);
  require2(n === 0n, "integer overflow");
  return out;
}
function money(value, zero = false) {
  require2(typeof value === "bigint" || typeof value === "string" && /^(0|[1-9][0-9]*)$/.test(value), "exact atomic amount required");
  const n = BigInt(value);
  require2(n >= (zero ? 0n : 1n) && n <= MAX_MONEY, "money range");
  return n;
}
function decimal(value) {
  if (typeof value === "bigint") return String(value);
  if (Array.isArray(value)) return value.map(decimal);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, decimal(v)]));
  return value;
}
function destination(script) {
  require2(script instanceof Uint8Array && (script.length === 25 && hex3(script.slice(0, 3)) === "76a914" && hex3(script.slice(-2)) === "88ac" || script.length === 34 && [82, 83].includes(script[0]) && script[1] === 32), "payout must be Legacy or strict PQ/ECDSA");
  return script;
}
function member(cm, index, path) {
  require2(Number.isInteger(index) && index >= 0 && index <= 4294967295 && Array.isArray(path) && path.length === 32, "Merkle shape");
  let value = decodeField(cm), at = BigInt(index);
  for (const sibling of path) {
    const other = decodeField(bytes(sibling, 32, "sibling"));
    value = poseidonPermutation(at & 1n ? [0n, other, value] : [0n, value, other])[0];
    at >>= 1n;
  }
  return encodeField(value);
}
function descriptor(note) {
  return { domain: hex3(note.domain), asset_id: hex3(note.assetId), owner: hex3(note.owner), view_pub: hex3(note.viewPub) };
}
function seal(recipient, amount, domain, assetId) {
  require2(recipient && recipient.domain === hex3(domain) && recipient.asset_id === hex3(assetId), "recipient instance");
  require2(isC7Descriptor(recipient), "a C7 pool needs a version 3 private address");
  return sealC7Note({ descriptor: recipient, amountAtomic: amount });
}
function changeOf(request, note) {
  const own = descriptor(note);
  const change = request.change;
  require2(isC7Descriptor(change) && change.owner === own.owner && change.view_pub === own.view_pub && change.domain === own.domain && change.asset_id === own.asset_id, "C7 change address must hold the spent note");
  return change;
}
function c7ProofBytes(proof) {
  const fp = 21888242871839275222246405745257275088696311157297823662689037894645226208583n;
  const g1 = (p) => {
    const x = BigInt(p[0]), y = BigInt(p[1]);
    require2(x >= 0n && x < fp && y > 0n && y < fp && (y * y - x * x * x - 3n) % fp === 0n, "G1 encoding");
    return le(x | (y > fp - y ? 1n : 0n) << 255n, 32);
  };
  const g2 = (p) => {
    const x = p[0].map(BigInt), y = p[1].map(BigInt), neg = y.map((v) => (fp - v) % fp);
    require2(x.length === 2 && y.length === 2 && [...x, ...y].every((v) => v >= 0n && v < fp), "G2 encoding");
    const sign = y[1] > neg[1] || y[1] === neg[1] && y[0] > neg[0];
    return concat4(le(x[0], 32), le(x[1] | (sign ? 1n : 0n) << 255n, 32));
  };
  return concat4(g1(proof.pi_a), g2(proof.pi_b), g1(proof.pi_c));
}
function createC7OperationWallet({ expectedGenesis, expectedCommitment, kind = "xna" } = {}) {
  if (kind !== "xna") throw Error("C7 pools hold XNA");
  const network = unhex2(expectedGenesis, 32), pool = unhex2(expectedCommitment, 32);
  const intents = /* @__PURE__ */ new WeakMap();
  const fingerprint = (p) => hex3(sha256(utf82(JSON.stringify(p))));
  function context(request, op) {
    const { manifest } = request;
    require2(manifest?.profile === C7_PROFILE, "unsupported manifest profile");
    require2(manifest.network === expectedGenesis && manifest.commitment === expectedCommitment, "manifest differs from pinned instance");
    const D = bytes(request.domain, 32, "domain"), AID = bytes(request.assetId, 32, "asset");
    const unit = 1n;
    const ctx = c7PublicationContext({ domain: D, assetId: AID, unit });
    require2(hex3(ctx) === manifest.context && decodeField(ctx) !== 0n, "domain/asset context mismatch");
    const fee = money(request.fee, true), levels = manifest.fees?.[op];
    require2(Array.isArray(levels) && levels.length > 0, "missing operation fee levels");
    const approved = levels.map((v) => {
      if (typeof v === "number") require2(Number.isSafeInteger(v) && v >= 0, "unsafe manifest fee");
      return money(typeof v === "number" ? String(v) : v, true);
    });
    require2(approved.includes(fee), "unapproved fee");
    return { D, AID, ctx, fee, unit, quantum: QUANTUM2, input: { ctx: decodeField(ctx), D: Array.from(D), AID: Array.from(AID), unit, registryRoot: Array(32).fill(0), fee } };
  }
  function spent(request, state) {
    const row = request.spent;
    require2(row && row.note instanceof Uint8Array, "spent note required");
    const note = bytes(row.note, 169, "spent note"), sk = bytes(row.spendSecret, 32, "spend secret");
    const decoded = decodeNote(note), cm = noteCommitment(note), nf = noteNullifier(note, sk);
    const root = bytes(request.root, 32, "historical root");
    require2(decodeField(root) !== 0n && same(decoded.domain, state.D) && same(decoded.assetId, state.AID), "spent note instance/root");
    require2(same(member(cm, row.index, row.path), root), "spent note membership");
    money(decoded.amountAtomic);
    Object.assign(state.input, {
      R: decodeField(root),
      nf: decodeField(nf),
      sk: Array.from(sk),
      spentNote: Array.from(note),
      spentCm: decodeField(cm),
      spentAmount: decoded.amountAtomic,
      spentIndex: row.index,
      spentPath: row.path.map(decodeField)
    });
    return { decoded, cm, nf, root, resource: { cm: hex3(cm), nf: hex3(nf) } };
  }
  function finish(op, state, created, blob, publics, resources, payout = new Uint8Array(), funding = new Uint8Array()) {
    const prepared = {
      operation: op,
      input: decimal(state.input),
      publics: publics.map(String),
      created,
      blob,
      resources,
      payout: payout.slice(),
      funding: funding.slice(),
      network: network.slice(),
      pool: pool.slice()
    };
    intents.set(prepared, fingerprint(prepared));
    return prepared;
  }
  function prepareDeposit(request) {
    const state = context(request, "D"), amount = money(request.amountAtomic);
    require2(amount % state.quantum === 0n, "deposit must be a multiple of 100 XNA");
    const funding = bytes(request.funding, 36, "funding outpoint");
    require2(money(request.fundingValue) === money(amount + state.fee), "funding must equal amount plus fee");
    const created = seal(request.recipient, amount, state.D, state.AID);
    const blob = encodeC7Publication("D0", { cms: [created.cm], records: [created.record] });
    const data = c7PublicationHash("D0", blob), dep = poseidonBytes(concat4(utf82("NIP045/dep"), le(amount, 8), created.cm));
    Object.assign(state.input, { note: Array.from(created.note), cm: decodeField(created.cm), amount, dep: decodeField(dep), data_hash: decodeField(data) });
    return finish("D", state, [created], blob, [decodeField(state.ctx), decodeField(dep), decodeField(data), amount, state.fee], [], void 0, funding);
  }
  function prepareTransfer(request) {
    require2(["T1", "T2", "T3"].includes(request.operation), "transfer operation");
    const state = context(request, request.operation), input = spent(request, state);
    require2(Array.isArray(request.outputs) && request.outputs.length === Number(request.operation[1]), "transfer output count");
    let total = state.fee, changes = 0;
    const flags = [], created = request.outputs.map((output) => {
      require2(output && (output.isChange === void 0 || typeof output.isChange === "boolean"), "change flag must be Boolean");
      const amount = money(output.amountAtomic), change = output.isChange === true;
      if (change) changes++;
      else require2(amount % state.quantum === 0n, "recipient amount must be a multiple of 100 XNA");
      const own = changeOf(request, input.decoded);
      if (change && output.recipient) require2(Object.keys(own).every((k) => output.recipient[k] === own[k]), "change must preserve owner and viewing key");
      total = money(total + amount);
      flags.push(change ? 1 : 0);
      return seal(change ? own : output.recipient, amount, state.D, state.AID);
    });
    require2(changes <= 1 && total === input.decoded.amountAtomic, "transfer conservation or duplicate change");
    require2(created.every((row) => !same(row.cm, input.cm)) && new Set(created.map((row) => hex3(row.cm))).size === created.length, "fresh distinct outputs");
    const blob = encodeC7Publication(request.operation, { cms: created.map((row) => row.cm), records: created.map((row) => row.record), nf: input.nf });
    const data = c7PublicationHash(request.operation, blob);
    Object.assign(state.input, {
      data_hash: decodeField(data),
      notes: created.map((row) => Array.from(row.note)),
      amounts: created.map((row) => decodeNote(row.note).amountAtomic),
      cms: created.map((row) => decodeField(row.cm)),
      changeFlags: flags
    });
    return finish(request.operation, state, created, blob, [decodeField(state.ctx), decodeField(input.root), decodeField(input.nf), decodeField(data), state.fee, ...state.input.cms], [input.resource]);
  }
  function prepareWithdrawal(request) {
    const state = context(request, "W"), input = spent(request, state), amount = money(request.amountAtomic);
    const payout = destination(request.payoutScript);
    const left = input.decoded.amountAtomic - amount - state.fee;
    require2(left >= 0n, "withdrawal conservation");
    if (amount >= QUANTUM2) require2(amount % state.quantum === 0n, "withdrawal must be a multiple of 100 XNA");
    else require2(left === 0n, "small recovery must consume the entire note");
    const created = left ? [seal(changeOf(request, input.decoded), money(left), state.D, state.AID)] : [];
    const dummy = encodeNote({
      domain: state.D,
      assetId: state.AID,
      owner: encodeField(1n),
      viewPub: Uint8Array.of(9, ...Array(31).fill(0)),
      amountAtomic: state.unit,
      rho: new Uint8Array(32)
    });
    const blob = left ? encodeC7Publication("T1", { cms: [created[0].cm], records: [created[0].record], nf: input.nf }) : new Uint8Array();
    const data = left ? c7PublicationHash("T1", blob) : unhex2(EMPTY_W_DATA, 32);
    const pay = poseidonBytes(concat4(utf82("NeuraiPoolC6/pay"), Uint8Array.of(payout.length), payout));
    const cm = left ? decodeField(created[0].cm) : 0n;
    Object.assign(state.input, {
      amount,
      pay: decodeField(pay),
      cm_change: cm,
      data_hash: decodeField(data),
      has_change: left ? 1 : 0,
      changeNote: Array.from(created[0]?.note ?? dummy),
      changeAmount: left || state.unit
    });
    return finish("W", state, created, blob, [decodeField(state.ctx), decodeField(input.root), decodeField(input.nf), amount, state.fee, decodeField(pay), cm, decodeField(data)], [input.resource], payout);
  }
  async function prove(prepared, { api, wasm, zkey, vk, signal, stage = () => {
  } }) {
    const expected = intents.get(prepared);
    const check = () => {
      require2(!signal?.aborted, "aborted locally; an exposed packet remains valid on chain");
      require2(expected !== void 0 && intents.get(prepared) === expected && fingerprint(prepared) === expected, "wallet intent changed after preparation");
    };
    check();
    const stable = structuredClone(prepared);
    require2(fingerprint(stable) === expected, "wallet intent changed after preparation");
    stage("Compute witness");
    check();
    const witness = { type: "mem" };
    await api.wtns.calculate(structuredClone(stable.input), wasm, witness);
    check();
    stage("Generate " + stable.operation + " proof");
    check();
    const result = structuredClone(await api.groth16.prove(zkey, witness, void 0, { singleThread: true }));
    check();
    require2(JSON.stringify(result.publicSignals.map(String)) === JSON.stringify(stable.publics), "public signals differ from wallet intent");
    stage("Verify " + stable.operation + " proof");
    check();
    require2(await api.groth16.verify(vk, structuredClone(result.publicSignals), structuredClone(result.proof)), "invalid generated proof");
    check();
    const packet = concat4(
      unhex2("4e4336504b540100", 8),
      stable.network,
      stable.pool,
      Uint8Array.of(OPS.indexOf(stable.operation), stable.publics.length),
      ...stable.publics.map((v) => encodeField(BigInt(v))),
      c7ProofBytes(result.proof),
      le(stable.blob.length, 2),
      stable.blob,
      Uint8Array.of(stable.payout.length),
      stable.payout,
      Uint8Array.of(stable.funding.length),
      stable.funding
    );
    require2(packet.length <= 4800, "packet size");
    return { packet, packetId: hex3(sha256(concat4(utf82("NeuraiC6Packet"), packet))), proof: result.proof, publicSignals: result.publicSignals };
  }
  return { prepareDeposit, prepareTransfer, prepareWithdrawal, prove };
}

// src/c7-join.js
var hex4 = (b) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
var unhex3 = (s) => {
  if (typeof s !== "string" || !/^([0-9a-f]{2})*$/.test(s)) throw Error("Canonical hex required");
  return Uint8Array.from(s.match(/../g) ?? [], (x) => parseInt(x, 16));
};
var text2 = (s) => new TextEncoder().encode(s);
var cat = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, x) => n + x.length, 0));
  let at = 0;
  for (const x of parts) {
    out.set(x, at);
    at += x.length;
  }
  return out;
};
var same2 = (a, b) => hex4(a) === hex4(b);
var decimal2 = (x) => typeof x === "bigint" ? String(x) : Array.isArray(x) ? x.map(decimal2) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, decimal2(v)])) : x;
var LE = (value, length) => {
  let n = BigInt(value);
  if (n < 0n) throw Error("Negative unsigned integer");
  const out = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    out[i] = Number(n & 255n);
    n >>= 8n;
  }
  if (n) throw Error("Integer overflow");
  return out;
};
var MAX_MONEY2 = 2100000000000000000n;
var money2 = (n, zero = false) => {
  if (typeof n !== "bigint" && !(typeof n === "string" && /^(0|[1-9][0-9]*)$/.test(n))) throw Error("Exact atomic amount required");
  n = BigInt(n);
  if (n < (zero ? 0n : 1n) || n > MAX_MONEY2) throw Error("Money range");
  return n;
};
var bytes2 = (value, length) => {
  if (!(value instanceof Uint8Array) || value.length !== length) throw Error("Byte length");
  return value;
};
var num = (b) => {
  const value = BigInt("0x" + hex4(bytes2(b, 32)));
  if (value >= 21888242871839275222246405745257275088548364400416034343698204186575808495617n) throw Error("Noncanonical Fr");
  return value;
};
var merkle = (leaf, index, path) => {
  if (!Number.isInteger(index) || index < 0 || index > 4294967295 || path.length !== 32) throw Error("Merkle shape");
  let value = num(leaf), i = BigInt(index);
  for (const sibling of path) {
    const other = num(sibling);
    value = poseidonPermutation(i & 1n ? [0n, other, value] : [0n, value, other])[0];
    i >>= 1n;
  }
  return encodeField(value);
};
function createC7JoinWallet({ expectedGenesis, expectedCommitment, kind = "xna" } = {}) {
  if (kind !== "xna") throw Error("C7 pools hold XNA");
  const pin = (value) => typeof value === "string" && /^[0-9a-f]{64}$/.test(value);
  if (!pin(expectedGenesis) || !pin(expectedCommitment)) throw Error("C7 J2 needs independently pinned genesis and commitment");
  const intents = /* @__PURE__ */ new WeakMap();
  let ready = false;
  const fingerprint = (p) => hex4(sha256(cat(
    text2(JSON.stringify({ input: p.input, publics: p.publics, resources: p.resources })),
    p.blob,
    p.network,
    p.pool,
    p.created.note,
    p.created.cm,
    p.created.record
  )));
  function prepare({ manifest, domain, assetId, root, notes, fee, change }) {
    if (manifest?.profile !== C7_PROFILE) throw Error("Unsupported C7 J2 manifest profile");
    if (manifest.network !== expectedGenesis || manifest.commitment !== expectedCommitment) throw Error("C7 J2 manifest differs from pinned instance");
    const D = bytes2(domain, 32), AID = bytes2(assetId, 32), R = bytes2(root, 32), ctx = unhex3(manifest.context);
    if (hex4(poseidonBytes(cat(text2("NeuraiPoolCtx"), D, AID, LE(1n, 8), new Uint8Array(32)))) !== manifest.context) throw Error("C7 J2 domain/asset context mismatch");
    ready = true;
    if (num(R) === 0n || num(ctx) === 0n || notes?.length !== 2) throw Error("Join context");
    if (!Array.isArray(manifest.fees?.J2) || !manifest.fees.J2.some((v) => money2(String(v), true) === money2(fee, true))) throw Error("Manifest J2 fee level");
    fee = money2(fee, true);
    const opened = notes.map((row) => {
      const note = bytes2(row.note, 169), sk = bytes2(row.spendSecret, 32), decoded = decodeNote(note), cm = noteCommitment(note), nf = noteNullifier(note, sk);
      if (!same2(decoded.domain, D) || !same2(decoded.assetId, AID) || !same2(merkle(cm, row.index, row.path), R)) throw Error("Note instance or membership");
      return { note: note.slice(), sk: sk.slice(), decoded, cm, nf, index: row.index, path: row.path.map((x) => x.slice()) };
    });
    if (opened[0].index === opened[1].index || same2(opened[0].cm, opened[1].cm) || same2(opened[0].nf, opened[1].nf)) throw Error("Distinct real notes required");
    const total = money2(opened[0].decoded.amountAtomic + opened[1].decoded.amountAtomic), amount = money2(total - fee);
    const first = opened[0].decoded, own = { domain: hex4(D), asset_id: hex4(AID), owner: hex4(first.owner), view_pub: hex4(first.viewPub) };
    if (!(isC7Descriptor(change) && Object.keys(own).every((k) => change[k] === own[k]))) throw Error("C7 J2 needs the address of note 0");
    const created = sealC7Note({ descriptor: change, amountAtomic: amount });
    if (opened.some((x) => same2(x.cm, created.cm))) throw Error("Fresh output required");
    const blob = new Uint8Array(4096);
    blob.set([3, 1]);
    blob.set(opened[0].nf, 2);
    blob.set(opened[1].nf, 34);
    blob.set(created.cm, 66);
    blob.set(created.record.slice(0, 230), 98);
    if (blob[98] !== 2) throw Error("Note record framing");
    const P = poseidonBytes, dh = P(cat(P(cat(P(text2("NeuraiPoolC6/J2/data")), blob.slice(0, 2048))), blob.slice(2048)));
    const publics = [num(ctx), num(R), ...opened.map((x) => num(x.nf)), num(dh), fee, num(created.cm)];
    const input = {
      ctx: num(ctx),
      D: Array.from(D),
      AID: Array.from(AID),
      unit: 1n,
      registryRoot: Array(32).fill(0),
      R: num(R),
      nf_0: publics[2],
      nf_1: publics[3],
      data_hash: publics[4],
      fee,
      cm: publics[6],
      sk: opened.map((x) => Array.from(x.sk)),
      spentNote: opened.map((x) => Array.from(x.note)),
      spentCm: opened.map((x) => num(x.cm)),
      spentAmount: opened.map((x) => x.decoded.amountAtomic),
      spentIndex: opened.map((x) => x.index),
      spentPath: opened.map((x) => x.path.map(num)),
      note: Array.from(created.note),
      amount
    };
    const prepared = {
      input: decimal2(input),
      publics: publics.map(String),
      blob,
      created,
      resources: opened.map((x) => ({ cm: hex4(x.cm), nf: hex4(x.nf) })),
      network: unhex3(manifest.network),
      pool: unhex3(manifest.commitment)
    };
    bytes2(prepared.network, 32);
    bytes2(prepared.pool, 32);
    intents.set(prepared, fingerprint(prepared));
    return prepared;
  }
  async function proveJoin(prepared, { api, wasm, zkey, vk, stage = () => {
  }, signal }) {
    const abort = () => {
      if (signal?.aborted) throw Error("Aborted locally; an exposed packet is not cancelled on chain");
    };
    const expected = intents.get(prepared);
    const checkIntent = () => {
      abort();
      if (expected === void 0 || fingerprint(prepared) !== expected) throw Error("Wallet intent changed after preparation");
    };
    checkIntent();
    const stable = structuredClone(prepared);
    if (fingerprint(stable) !== expected) throw Error("Wallet intent changed after preparation");
    stage("Compute witness");
    checkIntent();
    const witness = { type: "mem" };
    await api.wtns.calculate(structuredClone(stable.input), wasm, witness);
    checkIntent();
    stage("Generate J2 proof");
    checkIntent();
    const result = structuredClone(await api.groth16.prove(zkey, witness, void 0, { singleThread: true }));
    checkIntent();
    if (JSON.stringify(result.publicSignals.map(String)) !== JSON.stringify(stable.publics)) throw Error("Public signals differ from wallet intent");
    stage("Verify J2 proof");
    checkIntent();
    if (!await api.groth16.verify(vk, structuredClone(result.publicSignals), structuredClone(result.proof))) throw Error("Invalid generated proof");
    checkIntent();
    const proof = c7ProofBytes(result.proof), fields = result.publicSignals.map((v) => encodeField(BigInt(v)));
    bytes2(stable.network, 32);
    bytes2(stable.pool, 32);
    const packet = cat(unhex3("4e4336504b540200"), stable.network, stable.pool, Uint8Array.of(5, 7), ...fields, proof, LE(4096, 2), stable.blob, Uint8Array.of(0, 0));
    if (packet.length !== 4526) throw Error("J2 packet length");
    return { packet, packetId: hex4(sha256(cat(text2("NeuraiC6Packet"), packet))), proof: result.proof, publicSignals: result.publicSignals };
  }
  return { prepare, prove: (...args) => {
    if (!ready) throw Error("Prepare a pinned J2 first");
    return proveJoin(...args);
  } };
}

// src/c7-pool-store.js
var C7_POOL_HEAD_TYPE = "neurai-c7-pool-head-v1";
var digest = (text3) => c7HexOf(sha256(new TextEncoder().encode(text3)));
var isName = (v) => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
var C7PoolStore = class {
  #store;
  #identity;
  /** `store` is the application's store; `identity` seals and opens the head. */
  constructor({ store, identity, deployment, assertLive = () => {
  } }) {
    if (!store?.read || !store?.compareAndSwap || !identity?.sealCheckpoint || !identity?.openCheckpoint || !identity?.checkpointStoreId) throw Error("C7 pool store: an encrypted compare-and-swap store is required");
    this.#store = store;
    this.#identity = identity;
    this.assertLive = assertLive;
    this.deployment = deployment;
    this.scope = digest(JSON.stringify(deployment));
    this.account = digest(identity.checkpointStoreId() + ":" + this.scope);
    this.headKey = "c7-pool-head-v1:" + this.account;
    this.cipher = null;
    this.damaged = /* @__PURE__ */ new Map();
    this.stats = { reads: 0, readBytes: 0, writes: 0, writtenBytes: 0, removed: 0 };
  }
  stateKey(name) {
    return "c7-pool-state-v1:" + name;
  }
  pageKey(name) {
    return "c7-pool-page-v1:" + this.account + ":" + name;
  }
  get canRemove() {
    return typeof this.#store.remove === "function";
  }
  /** The head, or null when there is none or it cannot be opened: a damaged head is a wallet without pool state. */
  async readHead() {
    this.assertLive();
    const cipher = await this.#store.read(this.headKey);
    this.assertLive();
    this.cipher = cipher;
    if (cipher === null) return null;
    this.stats.reads++;
    this.stats.readBytes += cipher.length;
    try {
      const value = this.#identity.openCheckpoint(cipher);
      return value?.type === C7_POOL_HEAD_TYPE && value.scope === this.scope ? value : null;
    } catch {
      return null;
    }
  }
  /** True when the head in the store is not the one read or published last: another tab or process published. */
  async headChanged() {
    this.assertLive();
    const cipher = await this.#store.read(this.headKey);
    this.assertLive();
    return cipher !== this.cipher;
  }
  /** Swaps the head read last for `value`. False when another tab or process published first. */
  async publish(value) {
    const replacement = this.#identity.sealCheckpoint({ ...value, type: C7_POOL_HEAD_TYPE, scope: this.scope });
    this.assertLive();
    const written = await this.#store.compareAndSwap(this.headKey, this.cipher, replacement);
    this.assertLive();
    if (written) {
      this.cipher = replacement;
      this.stats.writes++;
      this.stats.writtenBytes += replacement.length;
    }
    return written;
  }
  async #read(key, name) {
    if (!isName(name)) throw Error("C7 pool store: entry name");
    this.assertLive();
    const text3 = await this.#store.read(key);
    this.assertLive();
    if (text3 === null) return null;
    this.stats.reads++;
    this.stats.readBytes += text3.length;
    const bytes3 = c7FromBase64(text3);
    if (bytes3 && c7Sha256Hex(bytes3) === name) return bytes3;
    this.damaged.set(key, text3);
    return null;
  }
  async #write(key, name, bytes3) {
    if (c7Sha256Hex(bytes3) !== name) throw Error("C7 pool store: an entry is named by its SHA-256");
    const text3 = c7Base64(bytes3);
    this.assertLive();
    let written = await this.#store.compareAndSwap(key, null, text3);
    this.assertLive();
    if (written) {
      this.stats.writes++;
      this.stats.writtenBytes += text3.length;
      return;
    }
    const current = await this.#store.read(key);
    this.assertLive();
    if (current === null) {
      written = await this.#store.compareAndSwap(key, null, text3);
      this.assertLive();
    } else {
      const bytesThere = c7FromBase64(current);
      if (bytesThere && c7Sha256Hex(bytesThere) === name) return;
      written = await this.#store.compareAndSwap(key, current, text3);
      this.assertLive();
    }
    if (!written) throw Error("C7 pool store: an entry changed while it was written; retry");
    this.damaged.delete(key);
    this.stats.writes++;
    this.stats.writtenBytes += text3.length;
  }
  /** The state part named `name` (the SHA-256 the node lists), or null when it is not kept or is damaged. */
  readState(name) {
    return this.#read(this.stateKey(name), name);
  }
  writeState(name, bytes3) {
    return this.#write(this.stateKey(name), name, bytes3);
  }
  readPage(name) {
    return this.#read(this.pageKey(name), name);
  }
  writePage(name, bytes3) {
    return this.#write(this.pageKey(name), name, bytes3);
  }
  /** The keys of the scan caches of versions before 0.5.0, which the pool state replaces. */
  get legacyKeys() {
    const id = this.#identity.checkpointStoreId(), d = this.deployment;
    return ["c6-scan-state-v2:" + digest(id + ":" + this.scope), "c6-scan-prefix-v1:" + digest(id + ":" + d.genesis + ":" + d.commitment)];
  }
  /** Removes those caches, once the pool state is kept. False when they stay. */
  async removeLegacy() {
    if (!this.canRemove) return false;
    for (const key of this.legacyKeys) {
      this.assertLive();
      let removed;
      try {
        removed = await this.#store.remove(key);
      } catch {
        this.assertLive();
        return false;
      }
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
      try {
        removed = await this.#store.remove(this.pageKey(name));
      } catch {
        this.assertLive();
        return false;
      }
      this.assertLive();
      if (removed === false) return true;
      this.stats.removed++;
    }
    return true;
  }
};

// src/c7-scan.js
var hex5 = c7HexOf;
function demand2(ok, why) {
  if (!ok) throw Error("C7 scan: " + why);
}
function agree(ok, why) {
  if (!ok) throw Object.assign(Error("C7 scan: " + why), { code: "C7_KEPT_MISMATCH" });
}
var moved = () => Object.assign(Error("C7 scan: chain changed during scan; retry"), { code: "C7_CHAIN_MOVED" });
function unhex4(s) {
  demand2(typeof s === "string" && /^(?:[0-9a-f]{2})*$/.test(s), "canonical hex");
  return c7BytesOf(s);
}
function concat5(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
var same3 = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
var isHash2 = (v) => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
var ZERO_HASH = "00".repeat(32);
function compactSize(n) {
  if (n < 253) return Uint8Array.of(n);
  return Uint8Array.of(253, n & 255, n >> 8);
}
function tagged2(tag, value) {
  const t = sha256(new TextEncoder().encode(tag));
  return sha256(concat5(t, t, value));
}
function control(script, raw, C) {
  const path = unhex4(raw);
  demand2(path[0] === 1 && path.length >= 1 && (path.length - 1) % 32 === 0 && path.length <= 1 + 32 * 128, "MAST control shape");
  const bytes3 = unhex4(script);
  let root = tagged2("NeuraiAuthLeaf", concat5(Uint8Array.of(1), compactSize(bytes3.length), bytes3));
  for (let at = 1; at < path.length; at += 32) {
    const other = path.slice(at, at + 32);
    root = tagged2("NeuraiAuthBranch", hex5(root) < hex5(other) ? concat5(root, other) : concat5(other, root));
  }
  demand2(hex5(tagged2("NeuraiAuthScript", concat5(Uint8Array.of(4, 0), root))) === C, "MAST commitment");
}
function c7PoolTransportId(genesis, outpoint) {
  demand2(/^[0-9a-f]{64}$/.test(genesis) && /^[0-9a-f]{64}:\d{1,10}$/.test(outpoint), "pool transport id inputs");
  const [txid, vout] = outpoint.split(":"), tag = new TextEncoder().encode("Neurai/privacy-pool/transport/v1"), n = Number(vout);
  demand2(n <= 4294967295, "pool transport id inputs");
  const body = concat5(Uint8Array.of(tag.length), tag, unhex4(genesis).reverse(), unhex4(txid).reverse(), Uint8Array.of(n & 255, n >>> 8 & 255, n >>> 16 & 255, n >>> 24));
  return hex5(sha256(sha256(body)).reverse());
}
var MAX_C7_POOL_CHUNK_BYTES = 1048576;
function c7PoolChunkFiles({ baseUrl, fetchChunk, maxBytes = MAX_C7_POOL_CHUNK_BYTES } = {}) {
  demand2(typeof fetchChunk === "function" || typeof baseUrl === "string", "chunk files location");
  demand2(Number.isSafeInteger(maxBytes) && maxBytes > 0, "chunk files limit");
  const get = fetchChunk ?? ((name) => fetch(new URL(name, baseUrl)));
  return async ({ hash: name }) => {
    const response = await get(name + ".bin");
    if (!response?.ok) return null;
    if (!response.body?.getReader) {
      const whole = new Uint8Array(await response.arrayBuffer());
      return whole.length <= maxBytes ? whole : null;
    }
    const reader = response.body.getReader(), parts = [];
    let size = 0;
    for (; ; ) {
      const { value, done } = await reader.read();
      if (done) break;
      if ((size += value.length) > maxBytes) {
        await reader.cancel();
        return null;
      }
      parts.push(value);
    }
    return concat5(...parts);
  };
}
var BURN = { mainnet: "NbURNXXXXXXXXXXXXXXXXXXXXXXXT65Gdr", testnet: "tBURNXXXXXXXXXXXXXXXXXXXXXXXVZLroy", regtest: "tBURNXXXXXXXXXXXXXXXXXXXXXXXVZLroy" };
function checkC7Birth(tx, d, network) {
  demand2(/^[0-9a-f]{64}:\d{1,10}$/.test(d.emission), "C7 emission");
  const [txid, vout] = d.emission.split(":");
  demand2(tx.vin?.some((i) => i.txid === txid && i.vout === Number(vout)), "C7 birth must spend the emission");
  const identity = tx.vout?.[0]?.scriptPubKey?.asset?.name;
  demand2(typeof identity === "string" && identity.includes("#"), "C7 birth state carries the identity");
  const owner = identity.slice(0, identity.indexOf("#")) + "!";
  demand2(tx.vout.some((o) => o.scriptPubKey?.asset?.name === owner && JSON.stringify(o.scriptPubKey?.addresses) === JSON.stringify([BURN[network]])), "C7 birth must burn " + owner);
}
function statement(tx, d) {
  const w = tx.inputs[0]?.witness;
  demand2(w?.[0] === "10", "NoAuth MAST witness");
  const leaf = d.leaves.find((l) => l.script === w.at(-2));
  demand2(leaf && w.length === leaf.args.length + 3, "leaf/witness layout");
  control(leaf.script, w.at(-1), d.commitment);
  const args = Object.fromEntries(leaf.args.map((name, i) => [name, w[i + 1]]));
  const raw = unhex4([0, 1, 2, 3, 4].map((i) => args["tree" + i]).join(""));
  const form = leaf.form, join = form === "J2", deposit = form.startsWith("D");
  const count = deposit || join || form === "W_partial_change" ? 1 : /^T[1-3]$/.test(form) ? Number(form[1]) : 0;
  const length = join ? 9824 : 324 + 32 * count + 3144 * count + 1024 * Number(count > 0) + (deposit ? 0 : 3148);
  demand2(raw.length === length && raw[0] === (join ? 3 : 2) && raw[1] === C7_POOL_FORMS.indexOf(form), "transcript profile/form/length");
  const old = hex5(raw.slice(2, 147)), next = hex5(raw.slice(147, 292));
  const nfs = deposit ? [] : [raw.slice(292, 324), ...join ? [raw.slice(324, 356)] : []];
  demand2(nfs.every((v) => decodeField(v) !== 0n) && new Set(nfs.map(hex5)).size === nfs.length, "distinct nonzero nullifiers");
  let cms = [], records = [];
  if (count) {
    const blob = unhex4(args.chunk1 + args.chunk2);
    if (join) {
      demand2(blob.length === 4096 && blob[0] === 3 && blob[1] === 1 && blob[98] === 2 && blob.slice(328).every((v) => v === 0), "J2 publication");
      demand2(nfs.every((nf, i) => same3(nf, blob.slice(2 + 32 * i, 34 + 32 * i))), "J2 publication nullifiers");
      cms = [blob.slice(66, 98)];
      records = [blob.slice(98, 328)];
    } else {
      const parsed = decodeC7Publication(deposit ? "D0" : form === "W_partial_change" ? "T1" : form, blob);
      cms = parsed.cms;
      records = parsed.records;
      demand2(deposit || same3(parsed.nf, nfs[0]), "publication nullifier");
    }
    const offset = join ? 356 : 324;
    demand2(cms.every((cm, i) => decodeField(cm) !== 0n && same3(cm, raw.slice(offset + 32 * i, offset + 32 * (i + 1)))), "publication commitment");
  }
  const rootIndex = deposit ? null : new DataView(raw.buffer, raw.byteOffset, raw.byteLength).getUint32(join ? 388 : 324 + 32 * count, true);
  return { form, old, next, cms, records, nfs, rootIndex, transcript: hex5(raw), root: deposit ? null : unhex4(args.R) };
}
var SEAL = 150;
var SIZE = 1024;
var MAX_PIECES = 8;
var MAX_GARBAGE = 256;
var SUB2 = C7_SUBTREE_LEAVES;
var frontierOut = (f) => ({ count: f.count, ommers: f.ommers.map(hex5) });
function frontierIn(j) {
  demand2(j && Number.isSafeInteger(j.count) && j.count >= 0 && j.count < 2 ** 32 && Array.isArray(j.ommers) && j.ommers.length === popcount(j.count) && j.ommers.every(isHash2), "saved frontier");
  return { count: j.count, ommers: j.ommers.map((o) => c7BytesOf(o, 32)) };
}
var countsOk = (c) => !!c && ["notes", "nfs", "seen", "history"].every((k) => Number.isSafeInteger(c[k]) && c[k] >= 0 && c[k] < 2 ** 32) && (c.mode === 0 || c.mode === 1);
var blockOk = (b) => !!b && Number.isSafeInteger(b.height) && b.height >= 0 && isHash2(b.hash);
var pointOk = (p) => typeof p === "string" && /^[0-9a-f]{64}:\d{1,10}$/.test(p);
var noteOut = (n) => ({
  position: n.position,
  sequence: n.sequence,
  height: n.height,
  txid: n.txid,
  block: n.block,
  cm: hex5(n.cm),
  note: hex5(n.note),
  nf: hex5(n.nf),
  amountAtomic: n.amountAtomic,
  address: n.address,
  spent: n.spent
});
function noteIn(j) {
  demand2(j && Number.isSafeInteger(j.position) && j.position >= 0 && Number.isSafeInteger(j.sequence) && j.sequence >= 1 && (j.height === null || Number.isSafeInteger(j.height)) && (j.txid === null || isHash2(j.txid)) && (j.block === null || isHash2(j.block)) && isHash2(j.cm) && isHash2(j.nf) && typeof j.note === "string" && /^(?:[0-9a-f]{2})+$/.test(j.note) && /^[1-9][0-9]*$/.test(j.amountAtomic) && j.address && Number.isSafeInteger(j.address.chain) && Number.isSafeInteger(j.address.index) && (j.spent === null || Number.isSafeInteger(j.spent.sequence) && j.spent.sequence > j.sequence && (j.spent.txid === null || isHash2(j.spent.txid))), "saved note");
  return { ...j, cm: c7BytesOf(j.cm, 32), nf: c7BytesOf(j.nf, 32), note: c7BytesOf(j.note), address: { chain: j.address.chain, index: j.address.index } };
}
function readHead(h, poolId) {
  demand2(h.version === 1 && h.pool === poolId && (h.size === null || Number.isSafeInteger(h.size) && h.size >= 1 && h.size <= 65536), "saved pool");
  const s = h.sealed, e = h.end;
  demand2(s && Number.isSafeInteger(s.chunks) && s.chunks >= 0 && (s.chunks === 0 || h.size !== null) && countsOk(s.counts) && s.chunks === 0 === (h.index === null) && (h.index === null || isHash2(h.index)) && (h.caps === null || isHash2(h.caps)), "saved sealed point");
  demand2(s.point === null || blockOk(s.point.block) && (s.point.point === null || pointOk(s.point.point)), "saved sealed block");
  demand2(Array.isArray(h.pieces) && h.pieces.length <= 64 && h.pieces.every((p) => isHash2(p.name) && Number.isSafeInteger(p.count) && p.count >= 1), "saved tail");
  demand2(e && countsOk(e.counts) && (e.point === null || pointOk(e.point)) && (e.block === null || blockOk(e.block)) && Array.isArray(e.publications) && e.publications.length <= 3 && (e.sealAt === null || Number.isSafeInteger(e.sealAt)), "saved end");
  for (const p of e.publications) demand2(Number.isSafeInteger(p.height) && Number.isSafeInteger(p.notes) && Number.isSafeInteger(p.history) && isHash2(p.root), "saved publication");
  demand2(h.bound === null || typeof h.bound.opening === "string" && h.bound.opening.length === 290 && typeof h.bound.stateScript === "string" && (h.bound.reserve === null || /^[0-9]+$/.test(h.bound.reserve.atomic) && typeof h.bound.reserve.script === "string" && pointOk(h.bound.reserve.point)), "saved state");
  demand2(h.detection && Array.isArray(h.detection.chunks) && h.detection.chunks.every((r) => Array.isArray(r) && r.length === 2 && Number.isSafeInteger(r[0]) && r[1] >= r[0]), "saved detection");
  demand2(Array.isArray(h.notes) && Array.isArray(h.garbage) && h.garbage.every(isHash2), "saved notes");
  demand2(h.capsCounts && Number.isSafeInteger(h.capsCounts.notes) && Number.isSafeInteger(h.capsCounts.history), "saved subtree roots");
  demand2(Array.isArray(h.levels) && h.levels.length <= 2 && h.levels.every((s2) => s2 && Number.isSafeInteger(s2.sequence) && s2.sequence >= 0 && [s2.nfs, s2.seen].every((names) => Array.isArray(names) && names.length >= 1 && names.length <= 32768 && names.every(isHash2))), "saved levels");
  const st = h.detection.status;
  demand2(st == null || typeof st.complete === "boolean" && Number.isSafeInteger(st.from) && (st.birth === null || Number.isSafeInteger(st.birth)) && Number.isSafeInteger(st.chunks), "saved detection status");
  return { ...h, detection: { chunks: h.detection.chunks, status: st ?? null }, notes: h.notes.map(noteIn), sealedFrontiers: { notes: frontierIn(s.notes), history: frontierIn(s.history) }, endFrontiers: { notes: frontierIn(e.notes), history: frontierIn(e.history) } };
}
var ranges = {
  has: (list, k) => list.some(([a, b]) => k >= a && k <= b),
  add(list, k) {
    if (ranges.has(list, k)) return list;
    const out = [...list, [k, k]].sort((x, y) => x[0] - y[0]), merged = [];
    for (const r of out) {
      const last = merged.at(-1);
      if (last && r[0] <= last[1] + 1) last[1] = Math.max(last[1], r[1]);
      else merged.push([...r]);
    }
    return merged;
  },
  below: (list, k) => list.flatMap(([a, b]) => a >= k ? [] : [[a, Math.min(b, k - 1)]])
};
async function syncPool(o) {
  const {
    rpc,
    deployment,
    identity,
    reserved = [],
    signal,
    onProgress,
    onState,
    strategy,
    checkpointStore,
    chunkSource,
    historyPageLimit = 20,
    rowsPageLimit = 1e3,
    fallback = false,
    birthHeight = null,
    detectionBudgetMs = Infinity,
    until = "ready",
    viewTags
  } = o;
  const d = validateC7Deployment(deployment);
  demand2(Number.isSafeInteger(historyPageLimit) && historyPageLimit >= 1 && historyPageLimit <= 1e3, "history page limit");
  demand2(Number.isSafeInteger(rowsPageLimit) && rowsPageLimit >= 1 && rowsPageLimit <= 1e3, "rows page limit");
  demand2(chunkSource === void 0 || typeof chunkSource === "function", "chunk source");
  demand2(birthHeight === null || Number.isSafeInteger(birthHeight) && birthHeight >= 0, "birth height");
  demand2(detectionBudgetMs === Infinity || Number.isFinite(detectionBudgetMs) && detectionBudgetMs >= 0, "detection budget");
  demand2(until === "ready" || until === "provisional", "scan goal");
  demand2(viewTags === void 0 || viewTags === null || typeof viewTags.matches === "function", "view tags");
  demand2(o.pool === void 0 || o.pool instanceof C7PoolState, "pool state");
  const { sealRows = SIZE, sealConfirmations = SEAL, levelsEvery = C7_LEVELS_EVERY } = o;
  demand2(Number.isSafeInteger(sealRows) && sealRows >= 1 && sealRows <= 65536 && Number.isSafeInteger(sealConfirmations) && sealConfirmations >= 1, "sealing");
  demand2(Number.isSafeInteger(levelsEvery) && levelsEvery >= 1, "level sets");
  const check = () => {
    demand2(!signal?.aborted, "cancelled");
  };
  check();
  identity.recipient();
  demand2(identity.generation === "c7", "C7 pool needs a C7 wallet identity");
  const progress = (p) => onProgress?.(p);
  const capability = await rpc("getblockchaininfo");
  demand2(capability?.zk_portable_tree?.active_for_next_block === true, "portable public-tree rules inactive");
  demand2(await rpc("getblockhash", [0]) === d.genesis, "wrong genesis");
  const height = await rpc("getblockcount"), tip = await rpc("getblockhash", [height]);
  demand2(Number.isSafeInteger(height) && height >= d.anchor.height && isHash2(tip), "tip");
  const poolId = c7PoolTransportId(d.genesis, d.anchor.outpoint), [birthTxid, birthVout] = d.anchor.outpoint.split(":"), pool = { txid: birthTxid, vout: Number(birthVout) };
  const anchors = /* @__PURE__ */ new Map([[height, tip]]);
  const remember = (h, hash2) => {
    if (anchors.has(h) && anchors.get(h) !== hash2) throw moved();
    anchors.set(h, hash2);
  };
  const S = o.pool ?? new C7PoolState();
  const store = new C7PoolStore({ store: checkpointStore ?? S.memoryStore, identity, deployment: d, assertLive: check });
  S.attach(store.account + "|" + poolId, store);
  S.levelsEvery = levelsEvery;
  const initial = c7OpeningCounts(d.anchor.opening);
  demand2(initial.notes === 0 && initial.history === 0 && same3(initial.notesRoot, new C7AppendTree().root) && same3(initial.historyRoot, new C7AppendTree().root), "zero-note birth required");
  let head = await store.readHead();
  if (head) {
    try {
      head = readHead(head, poolId);
    } catch {
      head = null;
    }
  }
  const own = /* @__PURE__ */ new Map(), ownByNf = /* @__PURE__ */ new Map();
  let tested = [], garbage = [], indexChanged = false;
  let dropped = [];
  if (head && o.ignoreKept) {
    dropped = [...head.garbage, head.index, head.caps, ...head.pieces.map((p) => p.name), ...head.levels.flatMap((s) => [...s.nfs, ...s.seen])].filter(Boolean);
    head = null;
  }
  const fetched = /* @__PURE__ */ new Map();
  let detectionStatus = head?.detection?.status ?? null;
  const addOwn = (n) => {
    own.set(n.position, n);
    ownByNf.set(hex5(n.nf), n);
  };
  function startFresh() {
    S.clear();
    S.attach(store.account + "|" + poolId, store);
    S.cipher = store.cipher;
    S.sealedCounts = { notes: 0, nfs: initial.nfs, seen: initial.seen, history: 0, mode: initial.mode };
    S.nfs = initial.nfs;
    S.seen = initial.seen;
    S.mode = initial.mode;
    S.point = d.anchor.outpoint;
    S.pointBlock = { height: d.anchor.height, hash: d.anchor.hash };
    S.bound = { opening: d.anchor.opening, stateScript: d.anchor.script, reserve: null };
    S.capsCounts = { notes: 0, history: 0 };
  }
  if (!head) {
    demand2(await rpc("getblockhash", [d.anchor.height]) === d.anchor.hash, "birth reorganized");
    const birth2 = await rpc("getblock", [d.anchor.hash, 2]);
    demand2(birth2.hash === d.anchor.hash && birth2.height === d.anchor.height && birth2.tx?.find((tx) => tx.txid === birthTxid)?.vout?.[0]?.scriptPubKey?.hex === d.anchor.script, "birth UTXO");
    checkC7Birth(birth2.tx.find((tx) => tx.txid === birthTxid), d, identity.network);
    garbage = dropped;
    startFresh();
  } else {
    for (const n of head.notes) addOwn(n);
    tested = head.detection.chunks;
    garbage = head.garbage;
    if (S.cipher !== store.cipher) {
      const kept = { world: S.world, levelsPending: S.levelsPending };
      S.clear();
      S.attach(store.account + "|" + poolId, store);
      S.world = kept.world;
      S.levelsPending = kept.levelsPending;
      S.levels = head.levels.map((s) => ({ sequence: s.sequence, nfs: [...s.nfs], seen: [...s.seen] }));
      S.size = head.size;
      S.chunkCount = head.sealed.chunks;
      S.chunks = head.sealed.chunks ? null : [];
      S.indexName = head.index;
      S.capsName = head.caps;
      S.sealedCounts = head.sealed.counts;
      S.sealedFrontiers = head.sealedFrontiers;
      S.sealedPoint = head.sealed.point;
      S.pieces = head.pieces.map((p, i, all) => ({ name: p.name, count: p.count, first: S.sealedSequence + all.slice(0, i).reduce((n, q) => n + q.count, 0) }));
      S.tailRows = S.pieces.length ? null : [];
      S.fresh = [];
      const capsFrom = (f) => Math.floor(f.count / SUB2);
      S.notes = new C7AppendTree(head.endFrontiers.notes, new C7Values(), capsFrom(head.endFrontiers.notes));
      S.history = new C7AppendTree(head.endFrontiers.history, new C7Values(), capsFrom(head.endFrontiers.history));
      const c = head.end.counts;
      S.nfs = c.nfs;
      S.seen = c.seen;
      S.mode = c.mode;
      demand2(S.notes.count === c.notes && S.history.count === c.history, "saved end counts");
      S.point = head.end.point;
      S.pointBlock = head.end.block;
      S.bound = head.bound;
      S.publications = head.end.publications.map((p) => ({ ...p, root: c7BytesOf(p.root, 32) }));
      S.capsCounts = head.capsCounts;
      S.sealAt = head.end.sealAt;
      S.cipher = store.cipher;
    }
    if (garbage.length && await store.removePages(garbage)) garbage = [];
  }
  S.capsCounts ??= { notes: 0, history: 0 };
  S.fetchState = (k, name) => fetchPart(k, name, "state");
  let unsettled = 0, lastRow = null, lastRecords = null, needsBinding = !S.bound, changed = false;
  function forgetAfter(sequence) {
    for (const [position, n] of [...own]) if (n.sequence > sequence) {
      own.delete(position);
      ownByNf.delete(hex5(n.nf));
    }
    for (const n of own.values()) if (n.spent && n.spent.sequence > sequence) n.spent = null;
  }
  function notePublication(row, notes2, index, root) {
    const list = S.publications, last = list.at(-1), entry = { height: row.height, notes: notes2, history: index, root };
    if (last && last.height === row.height) list[list.length - 1] = entry;
    else {
      list.push(entry);
      if (list.length > 3) list.shift();
    }
  }
  function detectRow(kept, records, firstPosition) {
    if (!records?.length) return;
    const entries = records.map((record, i) => ({ record, cm: kept.cms[i] }));
    const found = typeof identity.scanRecords === "function" ? identity.scanRecords(entries) : entries.flatMap((e, position) => {
      const owned = identity.openRecord(e.record, e.cm);
      return owned ? [{ position, owned, address: owned.address }] : [];
    });
    for (const f of found) {
      const position = firstPosition + f.position;
      if (own.has(position)) continue;
      addOwn({
        position,
        sequence: kept.sequence,
        height: kept.height,
        txid: kept.txid,
        block: kept.block,
        cm: f.owned.cm.slice(),
        note: f.owned.note.slice(),
        nf: f.owned.nf.slice(),
        amountAtomic: String(f.owned.amountAtomic),
        address: f.address ?? f.owned.address,
        spent: null
      });
      changed = true;
    }
  }
  function spendRow(kept) {
    for (const nf of kept.nfs) {
      const n = ownByNf.get(hex5(nf));
      if (n && !n.spent) {
        n.spent = { sequence: kept.sequence, txid: kept.txid ?? null };
        changed = true;
      }
    }
  }
  function applyRow(row) {
    const f = C7_POOL_FORMS.indexOf(row.form);
    demand2(f >= 0 && S.mode === Number(f !== 0), "pool row mode");
    if (f >= 2) demand2(row.rootIndex < S.history.count, "historical root binding");
    const firstPosition = S.notes.count;
    for (const cm of row.cms) S.notes.append(cm);
    S.nfs += row.nfs.length;
    S.seen += row.cms.length;
    let root = null;
    if (row.cms.length) {
      root = row.noteRoot ?? S.notes.root;
      S.history.append(root);
    }
    S.mode = Number(f !== 7);
    const kept = { sequence: S.sequence + 1, height: row.height, block: row.block ?? null, txid: row.txid, form: row.form, rootIndex: row.rootIndex, nfs: row.nfs, cms: row.cms, noteRoot: root };
    S.fresh.push(kept);
    if (root) notePublication(kept, S.notes.count, S.history.count - 1, root);
    spendRow(kept);
    detectRow(kept, row.records, firstPosition);
    S.point = kept.txid + ":0";
    S.pointBlock = { height: kept.height, hash: kept.block };
    lastRow = kept;
    lastRecords = row.records ?? null;
    changed = true;
    return kept;
  }
  function applyPartRow(columns, i, sequence) {
    const f = columns.forms[i];
    demand2(S.mode === Number(f !== 0), "pool row mode");
    if (f >= 2) demand2(columns.rootIndexes[i] < S.history.count, "historical root binding");
    const [c0, c1] = columns.cmsOf(i), [n0, n1] = columns.nfsOf(i);
    for (let c = c0; c < c1; c++) S.notes.append(columns.cms.subarray(32 * c, 32 * c + 32));
    S.nfs += n1 - n0;
    S.seen += c1 - c0;
    if (c1 > c0) {
      const r = columns.rootEnd[i] - 1;
      S.history.append(columns.roots.subarray(32 * r, 32 * r + 32));
    }
    S.mode = Number(f !== 7);
    if (ownByNf.size) for (let n = n0; n < n1; n++) {
      const note = ownByNf.get(hex5(columns.nfs.subarray(32 * n, 32 * n + 32)));
      if (note && !note.spent) note.spent = { sequence, txid: null };
    }
  }
  async function cutTail(keep) {
    const tail = await S.loadTail();
    let at = 0, base = null;
    const pieces = [];
    for (const piece of S.pieces) {
      if (at + piece.count > keep) break;
      pieces.push(piece);
      at += piece.count;
      base = piece.end;
    }
    for (const piece of S.pieces.slice(pieces.length)) garbage.push(piece.name);
    const sc = S.sealedCounts, frontier = base ?? { notes: S.sealedFrontiers.notes, history: S.sealedFrontiers.history, nfs: sc.nfs, seen: sc.seen, mode: sc.mode };
    S.notes = new C7AppendTree(frontier.notes, new C7Values(), Math.floor(frontier.notes.count / SUB2));
    S.history = new C7AppendTree(frontier.history, new C7Values(), Math.floor(frontier.history.count / SUB2));
    S.nfs = frontier.nfs;
    S.seen = frontier.seen;
    S.mode = frontier.mode;
    S.pieces = pieces;
    S.tailRows = tail.slice(0, at);
    S.fresh = [];
    S.publications = [];
    let notes2 = S.sealedCounts.notes, history = S.sealedCounts.history;
    for (const row of S.tailRows) {
      notes2 += row.cms.length;
      if (row.noteRoot) notePublication(row, notes2, history++, row.noteRoot);
    }
    for (const row of tail.slice(at, keep)) {
      for (const cm of row.cms) S.notes.append(cm);
      S.nfs += row.nfs.length;
      S.seen += row.cms.length;
      if (row.noteRoot) {
        S.history.append(row.noteRoot);
        notePublication(row, S.notes.count, S.history.count - 1, row.noteRoot);
      }
      S.mode = Number(row.form !== "W_full_no_change");
      S.fresh.push(row);
    }
    const last = keep ? tail[keep - 1] : null;
    S.point = last ? last.txid + ":0" : S.sealedPoint?.point ?? (S.chunkCount ? null : d.anchor.outpoint);
    S.pointBlock = last ? { height: last.height, hash: last.block } : S.sealedPoint?.block ?? { height: d.anchor.height, hash: d.anchor.hash };
    S.bound = !last && !S.chunkCount ? { opening: d.anchor.opening, stateScript: d.anchor.script, reserve: null } : null;
    needsBinding = !!(last || S.chunkCount);
    lastRow = last;
    lastRecords = null;
    S.cutIndexed(S.sequence);
    S.capsCounts = { notes: -1, history: -1 };
    S.sealAt = null;
    forgetAfter(S.sequence);
    changed = true;
  }
  async function cutChunks(k) {
    if (k === 0) {
      const keep = { garbage: [...garbage, ...S.pieces.map((p) => p.name), ...S.indexName ? [S.indexName] : [], ...S.capsName ? [S.capsName] : [], ...S.dropIndexed(), ...S.dropped] };
      startFresh();
      own.clear();
      ownByNf.clear();
      tested = [];
      detectionStatus = null;
      garbage = keep.garbage;
      indexChanged = true;
      changed = true;
      return;
    }
    detectionStatus = null;
    const chunks = await S.loadIndex(), start = chunks[k].start;
    await S.loadCaps();
    const caps = { notes: S.notes.subtreeRoots, history: S.history.subtreeRoots };
    for (const piece of S.pieces) garbage.push(piece.name);
    S.chunks = chunks.slice(0, k);
    S.chunkCount = k;
    for (const key of [...S.parts.keys()]) if (key >= k) S.parts.delete(key);
    S.sealedCounts = { notes: start.notes, nfs: start.nfs, seen: start.seen, history: start.history, mode: start.mode };
    S.pieces = [];
    S.tailRows = [];
    S.fresh = [];
    S.notes = await C7AppendTree.at(start.notes, caps.notes, (a, b) => S.leaves("notes", a, b));
    S.history = await C7AppendTree.at(start.history, caps.history, (a, b) => S.leaves("history", a, b));
    S.sealedFrontiers = { notes: S.notes.frontier, history: S.history.frontier };
    S.nfs = start.nfs;
    S.seen = start.seen;
    S.mode = start.mode;
    S.sealedPoint = { point: null, block: { height: chunks[k - 1].last_height, hash: chunks[k - 1].last_block } };
    S.point = null;
    S.pointBlock = S.sealedPoint.block;
    S.bound = null;
    S.publications = [];
    S.cutIndexed(k * S.size);
    needsBinding = true;
    lastRow = null;
    lastRecords = null;
    S.capsCounts = { notes: -1, history: -1 };
    S.sealAt = null;
    tested = ranges.below(tested, k);
    forgetAfter(k * S.size);
    indexChanged = true;
    changed = true;
  }
  async function rewind() {
    demand2(await rpc("getblockhash", [d.anchor.height]) === d.anchor.hash, "birth reorganized");
    const sb = S.sealedPoint?.block;
    if (!S.chunkCount || sb && sb.height <= height && await rpc("getblockhash", [sb.height]) === sb.hash) {
      const tail = await S.loadTail(), known = [];
      tail.forEach((r, i) => {
        if (r.block && r.height <= height) known.push(i);
      });
      let lo2 = 0, hi2 = known.length;
      while (lo2 < hi2) {
        const mid = lo2 + hi2 >>> 1, r = tail[known[mid]];
        if (await rpc("getblockhash", [r.height]) === r.block) lo2 = mid + 1;
        else hi2 = mid;
      }
      let keep = 0;
      if (lo2) {
        const last = tail[known[lo2 - 1]];
        keep = known[lo2 - 1] + 1;
        while (keep < tail.length && tail[keep].height === last.height) tail[keep++].block = last.block;
      }
      progress({ phase: "reorganized", kept: S.sealedSequence + keep, dropped: tail.length - keep });
      await cutTail(keep);
      return;
    }
    const chunks = await S.loadIndex();
    let lo = 0, hi = chunks.length;
    while (lo < hi) {
      const mid = lo + hi >>> 1, c = chunks[mid];
      if (c.last_height <= height && await rpc("getblockhash", [c.last_height]) === c.last_block) lo = mid + 1;
      else hi = mid;
    }
    progress({ phase: "reorganized", kept: lo * S.size, dropped: S.sequence - lo * S.size });
    await cutChunks(lo);
  }
  if (head) {
    const b = S.pointBlock ?? S.sealedPoint?.block;
    if (b && (b.height > height || await rpc("getblockhash", [b.height]) !== b.hash)) await rewind();
    else if (b) remember(b.height, b.hash);
  }
  const cursorHere = () => ({
    version: 1,
    pool_id: poolId,
    position: { txid: S.point.split(":")[0], vout: Number(S.point.split(":")[1]) },
    sequence: S.sequence,
    anchor: { ...S.pointBlock },
    snapshot: { height, hash: tip },
    complete: false
  });
  const pageOf = (page, limit) => page && page.pool_id === poolId && page.genesis === d.genesis && page.commitment === d.commitment && page.snapshot?.height === height && page.snapshot?.hash === tip && typeof page.has_more === "boolean" && Array.isArray(page.updates) && page.updates.length <= limit;
  async function confirmLive(coin) {
    demand2(Number.isSafeInteger(coin.confirmations) && coin.confirmations >= 1 && coin.scriptPubKey?.hex === S.bound.stateScript, "indexed live state mismatch");
    const r = S.bound.reserve;
    if (r) {
      const [id, index] = r.point.split(":"), reserve = await rpc("gettxout", [id, Number(index), false]);
      demand2(reserve && reserve.confirmations >= 1 && reserve.scriptPubKey?.hex === r.script, "indexed live reserve mismatch");
    }
  }
  async function confirmEnd(page) {
    demand2(page.history_complete === true && page.continuation === "matching_state" && page.current_state?.txid + ":" + page.current_state?.vout === S.point && page.current_state.script === S.bound.stateScript, "pool history end");
    const [txid, index] = S.point.split(":"), coin = await rpc("gettxout", [txid, Number(index), false]);
    if (coin) await confirmLive(coin);
    else {
      const spent = await rpc("getspentinfo", [{ txid, index: Number(index) }]);
      demand2(Number.isSafeInteger(spent?.height) && spent.height > height, "pool history omitted a confirmed state spend");
    }
  }
  async function lastTransition() {
    if (lastRow) return lastRow;
    return S.transition(S.sequence);
  }
  async function settle() {
    const txid = S.point.split(":")[0], last = await lastTransition();
    const hexRaw = await rpc("getrawtransaction", [txid, false]), raw = readC7RawTransaction(hexRaw);
    demand2(raw.txid === txid && raw.version === 3 && raw.locktime === 0 && raw.refs.length === 0 && raw.inputs.every((i) => i.sequence === 4294967295), "transaction binding/fixed fields");
    const parsed = statement(raw, d), after = c7OpeningCounts(parsed.next), out = raw.outputs[0]?.script;
    demand2(out?.slice(0, -66) === d.anchor.script.slice(0, -66) && out.slice(-66, -2) === hex5(poseidonBytes(unhex4(parsed.next))), "state chain binding");
    demand2(parsed.form === last.form && parsed.rootIndex === last.rootIndex && parsed.nfs.map(hex5).join() === last.nfs.map(hex5).join() && parsed.cms.map(hex5).join() === last.cms.map(hex5).join() && (!last.noteRoot || same3(last.noteRoot, after.notesRoot)) && (last !== lastRow || !lastRecords || parsed.records.every((r, i) => same3(c7CompactRecord(r), lastRecords[i]))), "pool row disagrees with its transaction");
    demand2(after.notes === S.notes.count && same3(after.notesRoot, S.notes.root) && after.nfs === S.nfs && after.seen === S.seen && after.history === S.history.count && same3(after.historyRoot, S.history.root) && after.mode === S.mode, "public tree counters/root");
    S.bound = { opening: parsed.next, stateScript: out, reserve: after.mode ? { atomic: raw.outputs[1].valueAtomic, script: raw.outputs[1].script, point: txid + ":1" } : null };
    unsettled = 0;
    needsBinding = false;
  }
  async function listChunks() {
    let list;
    try {
      list = await rpc("getprivacypoolchunks", [pool, S.sealedSequence]);
    } catch {
      check();
      return null;
    }
    if (list?.format !== C7_COMPACT_FORMAT) return null;
    const size = list.rows_per_chunk;
    if (list.snapshot?.height !== height || list.snapshot?.hash !== tip) throw moved();
    demand2(list.pool_id === poolId && Number.isSafeInteger(size) && size >= 1 && size <= 65536 && Number.isSafeInteger(list.sealed) && list.sealed >= 0 && Number.isSafeInteger(list.first) && list.first >= 0 && Array.isArray(list.chunks) && list.chunks.length === Math.max(0, list.sealed - list.first) && Number.isSafeInteger(list.confirmations) && list.confirmations >= 1, "pool chunks list");
    const descriptors = list.chunks.map((c, i) => c7CheckDescriptor(c, list.first + i));
    for (let i = 0; i < descriptors.length; i++) {
      const c = descriptors[i];
      demand2(c.last_height <= height - list.confirmations + 1 && (i === 0 || c.first_height >= descriptors[i - 1].last_height), "pool chunks heights");
    }
    return { size, sealed: list.sealed, first: list.first, descriptors, tail: list.tail_cursor ?? null };
  }
  async function fetchPart(index, name, part) {
    let bytes3 = fetched.get(name) ?? null;
    if (bytes3) return bytes3;
    if (chunkSource) {
      try {
        bytes3 = await chunkSource({ index, hash: name, poolId, part });
      } catch {
        bytes3 = null;
      }
      check();
      if (!(bytes3 instanceof Uint8Array) || c7Sha256Hex(bytes3) !== name) bytes3 = null;
    }
    if (!bytes3) {
      let reply;
      try {
        reply = await rpc("getprivacypoolchunk", [pool, index, part]);
      } catch {
        check();
        return null;
      }
      demand2(reply && reply.index === index && reply.part === part && reply.hash === name && typeof reply.data === "string" && reply.data.length <= 2 * MAX_C7_POOL_CHUNK_BYTES, "pool chunk");
      bytes3 = unhex4(reply.data);
      demand2(c7Sha256Hex(bytes3) === name, "pool chunk hash");
    }
    return bytes3;
  }
  const sealedRoots = () => S.tailCount ? {
    notes: new C7AppendTree(S.sealedFrontiers.notes, new C7Values(), Math.floor(S.sealedFrontiers.notes.count / SUB2)).root,
    history: new C7AppendTree(S.sealedFrontiers.history, new C7Values(), Math.floor(S.sealedFrontiers.history.count / SUB2)).root
  } : { notes: S.notes.root, history: S.history.root };
  async function incorporate(desc, bytes3) {
    const k = desc.index, size = S.size, part = new C7StatePart(bytes3), previous = k ? (await S.loadIndex())[k - 1].state : ZERO_HASH;
    demand2(part.poolId === poolId && part.index === k && part.columns.count === size && (k > 0 || part.previous === previous), "pool chunk header");
    agree(part.previous === previous, "pool chunk header");
    const o2 = c7OpeningCounts(part.opening), sc = S.sealedCounts, roots = sealedRoots();
    agree(o2.notes === sc.notes && o2.nfs === sc.nfs && o2.seen === sc.seen && o2.history === sc.history && o2.mode === sc.mode && same3(o2.notesRoot, roots.notes) && same3(o2.historyRoot, roots.history), "pool chunk opening");
    const have = Math.min(S.tailCount, size), columns = part.columns;
    if (have) {
      const tail = await S.loadTail();
      for (let i = 0; i < have; i++) {
        const a = tail[i], b = columns.row(i);
        agree(a.form === b.form && a.rootIndex === b.rootIndex && a.nfs.map(hex5).join() === b.nfs.map(hex5).join() && a.cms.map(hex5).join() === b.cms.map(hex5).join() && (!b.noteRoot || same3(a.noteRoot, b.noteRoot)), "pool chunk disagrees with the rows read before");
      }
    }
    for (let i = have; i < size; i++) applyPartRow(columns, i, k * size + i + 1);
    const start = { sequence: k * size, notes: sc.notes, nfs: sc.nfs, seen: sc.seen, history: sc.history, mode: sc.mode };
    const end = { notes: sc.notes + columns.cmCount, nfs: sc.nfs + columns.nfCount, seen: sc.seen + columns.cmCount, history: sc.history + columns.rootCount, mode: Number(columns.forms[size - 1] !== 7) };
    if (have === size) {
      const notes2 = new C7AppendTree(S.sealedFrontiers.notes, new C7Values(), Math.floor(S.sealedFrontiers.notes.count / SUB2));
      const history = new C7AppendTree(S.sealedFrontiers.history, new C7Values(), Math.floor(S.sealedFrontiers.history.count / SUB2));
      for (let c = 0; c < columns.cmCount; c++) notes2.append(columns.cms.subarray(32 * c, 32 * c + 32));
      for (let r = 0; r < columns.rootCount; r++) history.append(columns.roots.subarray(32 * r, 32 * r + 32));
      S.sealedFrontiers = { notes: notes2.frontier, history: history.frontier };
      const tail = S.tail, last = tail[size - 1];
      S.sealedPoint = { point: last.txid + ":0", block: { height: last.height, hash: last.block ?? desc.last_block } };
      for (const piece of S.pieces) garbage.push(piece.name);
      S.pieces = [];
      S.tailRows = [];
      S.fresh = tail.slice(size);
      tested = ranges.add(tested, k);
    } else {
      S.sealedFrontiers = { notes: S.notes.frontier, history: S.history.frontier };
      for (const piece of S.pieces) garbage.push(piece.name);
      S.pieces = [];
      S.tailRows = [];
      S.fresh = [];
      S.sealedPoint = { point: null, block: { height: desc.last_height, hash: desc.last_block } };
      S.point = null;
      S.pointBlock = S.sealedPoint.block;
      lastRow = null;
      lastRecords = null;
      needsBinding = true;
      S.publications = [];
    }
    S.sealedCounts = end;
    S.sealAt = null;
    (await S.loadIndex()).push({ ...desc, start });
    S.chunkCount++;
    S.parts.set(k, part);
    await S.keepPart(desc.state, bytes3);
    indexChanged = true;
    changed = true;
  }
  let listed = null;
  async function takeChunks(list) {
    if (S.chunkCount && S.size !== list.size) await cutChunks(0);
    if (list.sealed < S.chunkCount) await cutChunks(list.sealed);
    if (!S.chunkCount) S.size = list.size;
    const fresh = list.descriptors.filter((c) => c.index >= S.chunkCount), total = list.sealed;
    let lastPublish = Date.now(), taken = null;
    for (const desc of fresh) {
      check();
      demand2(desc.index === S.chunkCount, "pool chunks order");
      const bytes3 = await S.readPart(desc.state) ?? await fetchPart(desc.index, desc.state, "state");
      if (!bytes3) break;
      try {
        await incorporate(desc, bytes3);
      } catch (e) {
        if (e.code === "C7_KEPT_MISMATCH") await drop(e);
        throw e;
      }
      taken = desc;
      progress({ phase: "state", chunk: desc.index + 1, chunks: total, height: desc.last_height, target: height });
      if (!S.tailCount && Date.now() - lastPublish > 5e3 && checkpointStore) {
        await publish({ partial: true });
        lastPublish = Date.now();
      }
    }
    if (taken) remember(taken.last_height, taken.last_block);
    if (S.point === null && S.chunkCount) {
      const last = (await S.loadIndex())[S.chunkCount - 1];
      if (S.chunkCount === list.sealed) {
        const t = list.tail;
        demand2(t && t.sequence === S.sealedSequence && /^[0-9a-f]{64}$/.test(t.position?.txid) && t.position.vout === 0 && t.anchor?.height === last.last_height && t.anchor.hash === last.last_block, "pool chunks cursor");
        S.point = t.position.txid + ":0";
      } else if (last.records) {
        const bytes3 = await fetchPart(last.index, last.records, "records");
        if (bytes3) {
          const rp = decodeC7RecordsPart(bytes3);
          demand2(rp.poolId === poolId && rp.index === last.index && rp.state === last.state && rp.count === S.size && rp.heights[rp.count - 1] === last.last_height, "pool chunk records header");
          S.point = rp.txids[rp.count - 1] + ":0";
          fetched.set(last.records, bytes3);
        }
      }
      if (S.point !== null) {
        S.pointBlock = { height: last.last_height, hash: last.last_block };
        S.sealedPoint = { ...S.sealedPoint, point: S.point };
      }
    }
    listed = list;
  }
  async function* compactRows() {
    let cursor = cursorHere(), served = false, last = S.pointBlock.height;
    for (; ; ) {
      check();
      let page;
      try {
        page = await rpc("getprivacypoolupdates", [pool, cursor, rowsPageLimit, { format: "compact" }]);
      } catch {
        check();
        if (unsettled || needsBinding) await settle();
        return false;
      }
      const format = page?.format;
      if (!served && format !== C7_COMPACT_FORMAT && format !== C7_COMPACT_FORMAT_V1) {
        if (unsettled || needsBinding) await settle();
        return false;
      }
      served = true;
      demand2(pageOf(page, rowsPageLimit) && (format === C7_COMPACT_FORMAT || format === C7_COMPACT_FORMAT_V1), "pool rows page");
      for (const u of page.updates) {
        check();
        demand2(u && u.sequence === S.sequence + 1 && isHash2(u.txid) && Number.isSafeInteger(u.height) && u.height >= last && u.height <= height && typeof u.row === "string" && u.row.length <= 2 * C7_MAX_ROW_BYTES && (u.blockhash === void 0 || isHash2(u.blockhash)), "pool rows update");
        last = u.height;
        const row = decodeC7CompactRow(unhex4(u.row), format);
        yield { row: { ...row, height: u.height, txid: u.txid, block: u.blockhash ?? null } };
      }
      const next = page.next_cursor;
      if (page.updates.length) {
        demand2(next && next.sequence === S.sequence && next.position?.txid + ":" + next.position?.vout === S.point && next.anchor?.height === last && isHash2(next.anchor.hash), "pool rows cursor");
        if (lastRow.block) demand2(lastRow.block === next.anchor.hash, "pool rows block");
        lastRow.block = next.anchor.hash;
        S.pointBlock = { height: last, hash: next.anchor.hash };
        remember(last, next.anchor.hash);
        progress({ phase: "rows", height: last, target: height, strategy: "pool-rows" });
      }
      if (page.has_more) {
        demand2(page.updates.length > 0, "pool rows progress");
        cursor = next;
        continue;
      }
      if (unsettled || needsBinding) await settle();
      await confirmEnd(page);
      return true;
    }
  }
  async function* historyPages() {
    let cursor = cursorHere(), options = [{ witness: false }], served = false;
    for (; ; ) {
      check();
      let page;
      try {
        page = await rpc("getprivacypoolupdates", [pool, cursor, historyPageLimit, ...options]);
      } catch {
        check();
        if (!served && options.length) {
          options = [];
          continue;
        }
        return false;
      }
      served = true;
      demand2(pageOf(page, historyPageLimit), "pool history page");
      for (const u of page.updates) {
        check();
        demand2(u && u.sequence === S.sequence + 1 && u.input_index === 0 && u.spent?.txid + ":" + u.spent?.vout === S.point && u.state?.txid === u.txid && u.state?.vout === 0 && isHash2(u.txid) && isHash2(u.blockhash) && Number.isSafeInteger(u.height) && u.height >= S.pointBlock.height && u.height <= height && typeof u.raw === "string", "pool history update");
        progress({ phase: "rows", height: u.height, target: height, strategy: "pool-history" });
        yield { tx: { txid: u.txid, vin: [{ txid: u.spent.txid, vout: u.spent.vout }] }, h: u.height, rawHex: u.raw, blockHash: u.blockhash };
      }
      if (page.has_more) {
        demand2(page.updates.length > 0 && page.next_cursor, "pool history progress");
        cursor = page.next_cursor;
        continue;
      }
      if (needsBinding) await settle();
      await confirmEnd(page);
      return true;
    }
  }
  async function* blockReplay() {
    const start = S.pointBlock.height;
    let previous = start > d.anchor.height ? await rpc("getblockhash", [start - 1]) : null;
    for (let h = start; h <= height; h++) {
      check();
      const hash2 = await rpc("getblockhash", [h]), block = await rpc("getblock", [hash2, 2]);
      demand2(block.hash === hash2 && block.height === h && (previous === null || block.previousblockhash === previous) && Array.isArray(block.tx), "active-chain continuity");
      for (const tx of block.tx) if (tx.vin?.some((i) => i.txid + ":" + i.vout === S.point)) yield { tx, h, blockHash: hash2 };
      previous = hash2;
      progress({ phase: "rows", height: h, target: height, strategy: "blocks" });
    }
    if (needsBinding) await settle();
    const [txid, index] = S.point.split(":"), coin = await rpc("gettxout", [txid, Number(index), false]);
    demand2(coin, "block replay ended at a spent state");
    await confirmLive(coin);
    return true;
  }
  async function* spentWalk() {
    const blocks = /* @__PURE__ */ new Map();
    let last = S.pointBlock.height;
    for (; ; ) {
      check();
      const [txid, index] = S.point.split(":");
      let spent = null, failed = false;
      try {
        spent = await rpc("getspentinfo", [{ txid, index: Number(index) }]);
      } catch {
        check();
        failed = true;
      }
      if (failed || spent === null || spent?.height === -1) {
        let coin;
        try {
          coin = await rpc("gettxout", [txid, Number(index), false]);
        } catch {
          check();
          throw Object.assign(Error("C7 scan: spent index unavailable; use block replay"), { code: "C7_INDEX_UNAVAILABLE" });
        }
        if (coin) {
          if (needsBinding) await settle();
          await confirmLive(coin);
          return true;
        }
        throw Object.assign(Error("C7 scan: spent index unavailable for consumed state; use block replay"), { code: "C7_INDEX_UNAVAILABLE" });
      }
      demand2(spent && Number.isSafeInteger(spent.height) && spent.height >= last && spent.index === 0 && isHash2(spent.txid), "invalid spent index entry");
      if (spent.height > height) {
        demand2(spent.height <= await rpc("getblockcount"), "spent index height exceeds active tip");
        if (needsBinding) await settle();
        return true;
      }
      const h = spent.height, hash2 = await rpc("getblockhash", [h]);
      let block = blocks.get(hash2);
      if (!block) {
        block = await rpc("getblock", [hash2, 2]);
        blocks.set(hash2, block);
      }
      demand2(block.hash === hash2 && block.height === h && Array.isArray(block.tx), "indexed block mismatch");
      const tx = block.tx.find((t) => t.txid === spent.txid);
      demand2(tx && tx.vin?.[0]?.txid + ":" + tx.vin?.[0]?.vout === S.point, "spent index disagrees with confirmed transaction");
      progress({ phase: "rows", height: h, target: height, strategy: "spent-index" });
      yield { tx, h, blockHash: hash2 };
      last = h;
    }
  }
  async function consume(source) {
    for (; ; ) {
      const { value: step, done } = await source.next();
      if (done) return step;
      check();
      if (step.row) {
        applyRow(step.row);
        unsettled++;
        continue;
      }
      if (unsettled || needsBinding) await settle();
      const { tx, h, rawHex, blockHash } = step;
      demand2(tx.vin[0].txid + ":" + tx.vin[0].vout === S.point, "state must be input zero");
      const hexRaw = rawHex ?? await rpc("getrawtransaction", [tx.txid, false]), raw = readC7RawTransaction(hexRaw);
      demand2(raw.txid === tx.txid && raw.inputs[0].txid + ":" + raw.inputs[0].vout === S.point && raw.version === 3 && raw.locktime === 0 && raw.refs.length === 0 && raw.inputs.every((i) => i.sequence === 4294967295), "transaction binding/fixed fields");
      const parsed = statement(raw, d), out = raw.outputs[0]?.script;
      demand2(parsed.old === S.bound.opening && out?.slice(0, -66) === d.anchor.script.slice(0, -66) && out.slice(-66, -2) === hex5(poseidonBytes(unhex4(parsed.next))), "state chain binding");
      if (parsed.rootIndex !== null) {
        demand2(parsed.rootIndex < S.history.count, "historical root binding");
        demand2(same3(parsed.root, await S.leaves("history", parsed.rootIndex, parsed.rootIndex + 1)), "historical root binding");
      }
      const after = c7OpeningCounts(parsed.next);
      applyRow({ form: parsed.form, rootIndex: parsed.rootIndex, nfs: parsed.nfs, cms: parsed.cms, noteRoot: null, records: parsed.records, height: h, block: blockHash, txid: tx.txid });
      demand2(after.notes === S.notes.count && same3(after.notesRoot, S.notes.root) && after.nfs === S.nfs && after.seen === S.seen && after.history === S.history.count && same3(after.historyRoot, S.history.root) && after.mode === S.mode, "public tree counters/root");
      S.bound = { opening: parsed.next, stateScript: out, reserve: after.mode ? { atomic: raw.outputs[1].valueAtomic, script: raw.outputs[1].script, point: tx.txid + ":1" } : null };
      S.point = tx.txid + ":0";
      S.pointBlock = { height: h, hash: blockHash };
    }
  }
  async function sealTail() {
    const size = S.size ?? sealRows;
    if (S.sealAt !== null && height < S.sealAt) return;
    while (S.tailCount >= size) {
      const tail = await S.loadTail(), rows2 = tail.slice(0, size), last = rows2.at(-1);
      if (height - last.height + 1 < sealConfirmations) {
        if (S.sealAt !== last.height + sealConfirmations - 1) {
          S.sealAt = last.height + sealConfirmations - 1;
          changed = true;
        }
        break;
      }
      check();
      const first = rows2[0], raw = readC7RawTransaction(await rpc("getrawtransaction", [first.txid, false])), parsed = statement(raw, d);
      demand2(raw.txid === first.txid && parsed.form === first.form && parsed.nfs.map(hex5).join() === first.nfs.map(hex5).join() && parsed.cms.map(hex5).join() === first.cms.map(hex5).join(), "pool row disagrees with its transaction");
      const columns = new C7RowColumns(rows2.length), nfs = [], cms = [], roots = [];
      rows2.forEach((r, i) => {
        columns.forms[i] = C7_POOL_FORMS.indexOf(r.form);
        columns.rootIndexes[i] = r.rootIndex ?? 4294967295;
        nfs.push(...r.nfs);
        cms.push(...r.cms);
        if (r.noteRoot) roots.push(r.noteRoot);
        columns.nfEnd[i] = nfs.length;
        columns.cmEnd[i] = cms.length;
        columns.rootEnd[i] = roots.length;
      });
      columns.nfs = concat5(...nfs);
      columns.cms = concat5(...cms);
      columns.roots = concat5(...roots);
      const k = S.chunkCount, previous = k ? (await S.loadIndex())[k - 1].state : ZERO_HASH;
      const bytes3 = encodeC7StatePart({ poolId, index: k, previous, opening: unhex4(parsed.old), columns });
      const blockHash = last.block ?? await rpc("getblockhash", [last.height]);
      const desc = { index: k, state: c7Sha256Hex(bytes3), records: null, first_height: first.height, last_height: last.height, last_block: blockHash };
      S.size = size;
      await incorporate(desc, bytes3);
      progress({ phase: "sealed", chunk: k + 1 });
    }
  }
  const rowsFirst = strategy === "pool-chunks" || strategy === "pool-rows", pages = rowsFirst || strategy === "pool-history";
  if (strategy === "pool-chunks") {
    const list = await listChunks();
    if (list) await takeChunks(list);
    else if (!fallback) throw Object.assign(Error("C7 scan: pool chunks unavailable; read the pool rows"), { code: "C7_CHUNKS_UNAVAILABLE" });
  }
  if (S.point === null) await cutChunks(0);
  let finished = false;
  if (rowsFirst) {
    finished = await consume(compactRows());
    if (!finished && !fallback) throw Object.assign(Error("C7 scan: pool rows unavailable; read the pool history"), { code: "C7_ROWS_UNAVAILABLE" });
  }
  if (!finished && pages) {
    finished = await consume(historyPages());
    if (!finished && !fallback) throw Object.assign(Error("C7 scan: pool history unavailable; use the spent index"), { code: "C7_HISTORY_UNAVAILABLE" });
  }
  if (!finished && strategy === "blocks") finished = await consume(blockReplay());
  if (!finished) finished = await consume(spentWalk());
  demand2(finished && S.bound && !unsettled && !needsBinding, "pool state not bound");
  remember(S.pointBlock.height, S.pointBlock.hash);
  if (!listed) await sealTail();
  async function drop(e) {
    check();
    await cutChunks(0);
    await publish();
    throw Object.assign(Error(e.message + (head ? "; the kept pool state was dropped and is read again" : "; the pool state read was dropped")), { code: "C7_STATE_DROPPED", retry: !!head });
  }
  async function publish({ partial = false } = {}) {
    const pages2 = [];
    if (S.fresh.length && !partial) {
      const merge = S.pieces.length + 1 > MAX_PIECES, rows2 = merge ? await S.loadTail() : S.fresh, first = merge ? S.sealedSequence : S.sequence - S.fresh.length;
      const end = { notes: S.notes.frontier, history: S.history.frontier, nfs: S.nfs, seen: S.seen, mode: S.mode };
      const bytes3 = encodeC7TailPiece({ poolId, first, rows: rows2, end }), name = c7Sha256Hex(bytes3);
      pages2.push([name, bytes3]);
      if (merge) {
        for (const p of S.pieces) garbage.push(p.name);
        S.pieces = [];
        S.tailRows = rows2;
      } else if (S.tailRows) S.tailRows = [...S.tailRows, ...S.fresh];
      S.pieces.push({ name, first, count: rows2.length, end });
      S.fresh = [];
    }
    if (indexChanged) {
      const chunks = await S.loadIndex(), old = S.indexName;
      if (chunks.length) {
        const bytes3 = encodeC7ChunkIndex({ poolId, size: S.size, chunks }), name = c7Sha256Hex(bytes3);
        pages2.push([name, bytes3]);
        S.indexName = name;
      } else S.indexName = null;
      if (old && old !== S.indexName) garbage.push(old);
    }
    const capsCounts = { notes: Math.floor(S.notes.count / SUB2), history: Math.floor(S.history.count / SUB2) };
    if (capsCounts.notes !== S.capsCounts.notes || capsCounts.history !== S.capsCounts.history || !S.capsName && (capsCounts.notes || capsCounts.history)) {
      await S.loadCaps();
      const old = S.capsName, bytes3 = encodeC7Caps({ notes: S.notes.subtreeRoots.used, history: S.history.subtreeRoots.used }), name = c7Sha256Hex(bytes3);
      pages2.push([name, bytes3]);
      S.capsName = name;
      S.capsCounts = capsCounts;
      if (old && old !== name) garbage.push(old);
    }
    const levels = partial ? null : S.levelPages();
    if (levels) {
      pages2.push(...levels.pages);
      garbage.push(...levels.dropped);
    }
    garbage.push(...S.dropped.splice(0));
    for (const [name, bytes3] of pages2) await store.writePage(name, bytes3);
    const referenced = /* @__PURE__ */ new Set([S.indexName, S.capsName, ...S.pieces.map((p) => p.name), ...S.levels.flatMap((s) => [...s.nfs, ...s.seen])]);
    const unreferenced = [...new Set(garbage)].filter((n) => !referenced.has(n));
    const head2 = {
      version: 1,
      pool: poolId,
      size: S.size,
      index: S.indexName,
      caps: S.capsName,
      capsCounts: S.capsCounts,
      sealed: { chunks: S.chunkCount, counts: S.sealedCounts, notes: frontierOut(S.sealedFrontiers.notes), history: frontierOut(S.sealedFrontiers.history), point: S.sealedPoint },
      pieces: S.pieces.map((p) => ({ name: p.name, count: p.count })),
      end: partial ? { counts: S.sealedCounts, notes: frontierOut(S.sealedFrontiers.notes), history: frontierOut(S.sealedFrontiers.history), point: S.sealedPoint?.point ?? null, block: S.sealedPoint?.block ?? null, publications: [], sealAt: null } : {
        counts: S.counts,
        notes: frontierOut(S.notes.frontier),
        history: frontierOut(S.history.frontier),
        point: S.point,
        block: S.pointBlock,
        publications: S.publications.map((p) => ({ ...p, root: hex5(p.root) })),
        sealAt: S.sealAt
      },
      bound: partial ? null : S.bound,
      detection: { chunks: tested, status: detectionStatus },
      notes: [...own.values()].sort((a, b) => a.position - b.position).map(noteOut),
      levels: S.levels,
      garbage: unreferenced
    };
    if (!await store.publish(head2)) throw Object.assign(Error("C7 scan: the pool state changed in another tab; retry"), { code: "C7_HEAD_RACE" });
    S.cipher = store.cipher;
    indexChanged = false;
    changed = false;
    if (levels) S.levelsPending = false;
    if (unreferenced.length && await store.removePages(unreferenced)) garbage = [];
    else garbage = unreferenced.slice(-MAX_GARBAGE);
  }
  if (changed || indexChanged || garbage.length || S.levelsPending || S.dropped.length) await publish();
  if (!head && checkpointStore) await store.removeLegacy();
  const eligible = (() => {
    for (let i = S.publications.length - 1; i >= 0; i--) if (height - S.publications[i].height + 1 >= 2) return S.publications[i];
    const sc = S.sealedCounts;
    return sc.history ? { notes: sc.notes, history: sc.history - 1, root: sealedRoots().notes, height: S.sealedPoint?.block?.height ?? null } : null;
  })();
  const reservedCms = /* @__PURE__ */ new Set(), reservedNfs = /* @__PURE__ */ new Set();
  demand2(Array.isArray(reserved), "reservations");
  for (const row of reserved) {
    demand2(isHash2(row.cm) && isHash2(row.nf), "reservation identifiers");
    reservedCms.add(row.cm);
    reservedNfs.add(row.nf);
  }
  if (typeof identity.scanRecords === "function") identity.scanRecords([], [...own.values()].map((n) => n.address));
  const started = Date.now();
  async function detectChunks() {
    if (!S.chunkCount) return true;
    const chunks = await S.loadIndex();
    let lastPublish = Date.now(), complete = true;
    for (let k = chunks.length - 1; k >= 0; k--) {
      const c = chunks[k];
      if (ranges.has(tested, k) || birthHeight !== null && c.last_height < birthHeight) continue;
      if (Date.now() - started >= detectionBudgetMs) return false;
      check();
      demand2(c.records, "chunk without records part");
      const bytes3 = await fetchPart(k, c.records, "records");
      if (!bytes3) {
        complete = false;
        continue;
      }
      fetched.delete(c.records);
      const rp = decodeC7RecordsPart(bytes3), part = await S.part(k), columns = part.columns;
      demand2(rp.poolId === poolId && rp.index === k && rp.state === c.state && rp.count === columns.count, "pool chunk records header");
      const entries = [], places = [];
      for (let i = 0; i < rp.count; i++) {
        const [c0, c1] = columns.cmsOf(i), r0 = i ? rp.recordEnd[i - 1] : 0;
        demand2(rp.recordEnd[i] - r0 === c1 - c0 && rp.heights[i] >= c.first_height && rp.heights[i] <= c.last_height, "pool chunk records row");
        for (let j = 0; j < c1 - c0; j++) {
          entries.push({ record: rp.records.subarray(148 * (r0 + j), 148 * (r0 + j + 1)), cm: columns.cms.subarray(32 * (c0 + j), 32 * (c0 + j + 1)) });
          places.push({ position: c.start.notes + c0 + j, sequence: k * S.size + i + 1, height: rp.heights[i], txid: rp.txids[i] });
        }
      }
      let matching = null;
      if (viewTags && entries.length) {
        try {
          matching = await viewTags.matches(rp.records, entries.length);
        } catch {
          check();
          matching = null;
        }
      }
      const candidates = matching ? matching.map((i) => entries[i]) : entries;
      const found = typeof identity.scanRecords === "function" ? identity.scanRecords(candidates, [...own.values()].map((n) => n.address)) : candidates.flatMap((e, position) => {
        const owned = identity.openRecord(e.record, e.cm);
        return owned ? [{ position, owned, address: owned.address }] : [];
      });
      for (const f of found) {
        const p = places[matching ? matching[f.position] : f.position];
        if (own.has(p.position)) continue;
        const note = { ...p, block: null, cm: f.owned.cm.slice(), note: f.owned.note.slice(), nf: f.owned.nf.slice(), amountAtomic: String(f.owned.amountAtomic), address: f.address ?? f.owned.address, spent: null };
        const spend = await S.find("nfs", note.nf, { from: note.sequence });
        if (spend) note.spent = { sequence: spend.sequence, txid: spend.sequence > S.sealedSequence ? (await S.transition(spend.sequence)).txid : null };
        addOwn(note);
        changed = true;
      }
      tested = ranges.add(tested, k);
      changed = true;
      progress({ phase: "detecting", chunk: chunks.length - k, chunks: chunks.length, height: c.first_height });
      if (Date.now() - lastPublish > 5e3) {
        await publish();
        lastPublish = Date.now();
      }
    }
    return complete;
  }
  const unchanged = !!detectionStatus?.complete && detectionStatus.birth === birthHeight && detectionStatus.chunks === S.chunkCount;
  const detectionComplete = unchanged || await detectChunks();
  const status = unchanged ? detectionStatus : { complete: detectionComplete, from: detectedFrom(), birth: birthHeight, chunks: S.chunkCount };
  if (JSON.stringify(status) !== JSON.stringify(detectionStatus)) {
    detectionStatus = status;
    changed = true;
  }
  if (changed) await publish();
  function detectedFrom() {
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
    profile: C7_PROFILE,
    genesis: d.genesis,
    commitment: d.commitment,
    tip: { height, hash: tip },
    statePoint: S.point,
    opening: S.bound.opening,
    reserveAtomic: S.bound.reserve?.atomic ?? "0",
    reserveScript: S.bound.reserve?.script ?? null,
    reservePoint: S.bound.reserve?.point ?? null,
    root: eligible ? eligible.root.slice() : null,
    sequence: S.sequence,
    status: { detectedFrom: status.from, detectionComplete, spendsVerified: false, readyToPay: false },
    pool: S
  };
  const notes = [...own.values()].filter((n) => !n.spent).sort((a, b) => a.position - b.position).map((n) => {
    const isReserved = reservedCms.has(hex5(n.cm)) || reservedNfs.has(hex5(n.nf)), mature = !!eligible && n.position < eligible.notes;
    return {
      cm: n.cm.slice(),
      note: n.note.slice(),
      nf: n.nf.slice(),
      amountAtomic: n.amountAtomic,
      index: n.position,
      sequence: n.sequence,
      height: n.height,
      txid: n.txid,
      address: n.address,
      reserved: isReserved,
      spendable: mature && !isReserved,
      root: mature ? eligible.root.slice() : null,
      path: null
    };
  });
  Object.assign(result, {
    notes,
    balanceAtomic: String(notes.reduce((n, row) => n + BigInt(row.amountAtomic), 0n)),
    spendableAtomic: String(notes.filter((row) => row.spendable).reduce((n, row) => n + BigInt(row.amountAtomic), 0n)),
    // The wallet's notes that were spent, and the transition that spent each.
    spent: [...own.values()].filter((n) => n.spent).sort((a, b) => a.position - b.position).map((n) => ({ cm: hex5(n.cm), nf: hex5(n.nf), amountAtomic: n.amountAtomic, sequence: n.spent.sequence }))
  });
  result.notePath = async (note) => {
    demand2(eligible && note.index < eligible.notes, "note is not mature");
    const { path, root } = await S.notePath(note.index, eligible.notes);
    demand2(same3(root, eligible.root), "note root");
    note.path = path;
    note.root = root;
    return { path, root };
  };
  result.transitionWith = async ({ nfs, cms, from = 0 }) => {
    demand2(Array.isArray(nfs) && Array.isArray(cms) && nfs.length + cms.length > 0 && [...nfs, ...cms].every(isHash2) && Number.isSafeInteger(from) && from >= 0, "transition values");
    let sequence = null;
    if (nfs.length) {
      const n = ownByNf.get(nfs[0]);
      sequence = n ? n.spent?.sequence ?? null : (await S.find("nfs", unhex4(nfs[0]), { from }))?.sequence ?? null;
    } else {
      const n = [...own.values()].find((x) => hex5(x.cm) === cms[0]);
      sequence = n ? n.sequence : (await S.find("notes", unhex4(cms[0]), { from }))?.sequence ?? null;
    }
    if (!sequence) return null;
    const t = await S.transition(sequence);
    if (t.nfs.map(hex5).join() !== nfs.join() || t.cms.map(hex5).join() !== cms.join()) return null;
    const known = [...own.values()].find((n) => n.sequence === sequence)?.txid ?? [...own.values()].find((n) => n.spent?.sequence === sequence)?.spent?.txid ?? null;
    return { sequence, txid: t.txid ?? known };
  };
  result.spentNullifier = async (nf, { from = 0 } = {}) => {
    demand2(isHash2(nf), "nullifier");
    const n = ownByNf.get(nf);
    if (n) return !!n.spent;
    return !!await S.find("nfs", unhex4(nf), { from });
  };
  progress({ phase: "verifying", height, target: height });
  for (const [h, hash2] of anchors) if (await rpc("getblockhash", [h]) !== hash2) throw moved();
  check();
  onState?.(result);
  if (until === "provisional") return result;
  progress({ phase: "spends", height, target: height });
  const rows = await S.loadTail();
  S.settled = S.sealedSequence;
  for (let t = rows.length - 1; t >= 0; t--) if (Number.isSafeInteger(rows[t].height) && height - rows[t].height + 1 >= C7_SETTLED_CONFIRMATIONS) {
    S.settled = rows[t].sequence;
    break;
  }
  const pace = async () => {
    check();
    await new Promise((resolve) => setTimeout(resolve, 0));
  };
  try {
    await S.publicWorld(S.bound.opening, { onProgress: (p) => progress({ ...p, phase: "spends", step: p.phase }), pace });
  } catch (e) {
    check();
    if (/state opening/.test(e?.message)) await drop(Object.assign(Error("C7 scan: the nullifiers of the pool history do not give the spends of its state"), { code: "C7_KEPT_MISMATCH" }));
    throw e;
  }
  check();
  if (S.levelsPending || S.dropped.length) await publish();
  result.status = { ...result.status, spendsVerified: true, readyToPay: true };
  progress({ phase: "complete", height, target: height });
  return result;
}
async function scanC7Pool(options) {
  const strategy = options.strategy ?? "auto";
  demand2(["auto", "blocks", "spent-index", "pool-history", "pool-rows", "pool-chunks"].includes(strategy), "unknown scan strategy");
  const run = async (opts) => {
    let dropped = false, broken = 0;
    for (let attempt = 0; ; attempt++) {
      try {
        return await syncPool(opts);
      } catch (e) {
        const missing = (e.code === "C7_PAGE_MISSING" || e.code === "C7_PART_MISSING") && ++broken <= 2;
        if (missing && broken === 2) opts = { ...opts, ignoreKept: true };
        const again = e.code === "C7_HEAD_RACE" || e.code === "C7_CHAIN_MOVED" || e.code === "C7_STATE_DROPPED" && e.retry && !dropped || missing;
        if (e.code === "C7_STATE_DROPPED") dropped = true;
        if (!again || attempt >= 5 || options.signal?.aborted) throw e;
      }
    }
  };
  if (strategy !== "auto") return run({ ...options, strategy, fallback: false });
  try {
    return await run({ ...options, strategy: "pool-chunks", fallback: true });
  } catch (e) {
    if (e.code !== "C7_INDEX_UNAVAILABLE" || options.signal?.aborted) throw e;
    return run({ ...options, strategy: "blocks", fallback: false });
  }
}

// src/artifacts.js
var hex6 = (bytes3) => Array.from(bytes3, (b) => b.toString(16).padStart(2, "0")).join("");
var MAX_ARTIFACT_BYTES = 256 * 1048576;
async function loadVerifiedArtifact({
  path,
  artifacts,
  fetchArtifact,
  onProgress,
  maxBytes = MAX_ARTIFACT_BYTES,
  missingMessage = "Pool proving parameters are not available"
}) {
  const meta = artifacts.files[path];
  if (!meta || meta.bytes > maxBytes) throw new Error("Unsupported pool artifact");
  const response = await fetchArtifact(path);
  if (!response?.ok) throw new Error(missingMessage);
  const bytes3 = new Uint8Array(meta.bytes);
  let at = 0;
  if (response.body?.getReader) {
    const reader = response.body.getReader();
    let last = -1;
    for (; ; ) {
      const { value, done } = await reader.read();
      if (done) break;
      if (at + value.length > bytes3.length) throw new Error("Artifact exceeds pinned size");
      bytes3.set(value, at);
      at += value.length;
      const percent = Math.floor(at / bytes3.length * 20) * 5;
      if (percent !== last) {
        last = percent;
        onProgress?.(percent);
      }
    }
  } else {
    const whole = new Uint8Array(await response.arrayBuffer());
    if (whole.length > bytes3.length) throw new Error("Artifact exceeds pinned size");
    bytes3.set(whole);
    at = whole.length;
    onProgress?.(100);
  }
  if (at !== bytes3.length || hex6(sha256(bytes3)) !== meta.sha256) throw new Error("Pool artifact integrity mismatch");
  return bytes3;
}

// src/c7-worker.js
var hex7 = (b) => Array.from(b, (v) => v.toString(16).padStart(2, "0")).join("");
function unhex5(value, length) {
  if (typeof value !== "string" || !/^(?:[0-9a-f]{2})+$/.test(value) || length !== void 0 && value.length !== length * 2) throw Error("C7 worker: canonical hex required");
  return Uint8Array.from(value.match(/../g), (v) => parseInt(v, 16));
}
var READ_RPC = /* @__PURE__ */ new Set(["getblockchaininfo", "getblockhash", "getblockcount", "getbestblockhash", "getblock", "getrawtransaction", "gettxout", "getspentinfo", "getprivacypoolupdates", "getprivacypoolchunks", "getprivacypoolchunk"]);
var PAYING = Object.freeze({ detectionBudgetMs: 0 });
var money3 = (value) => {
  if (typeof value !== "string" || !/^(0|[1-9][0-9]*)$/.test(value)) throw Error("C7 worker: exact atomic amount required");
  return BigInt(value);
};
function startC7PoolWorker({
  scope = globalThis,
  snarkjs,
  manifest,
  deployment,
  domain,
  assetId,
  network = "testnet",
  expectedGenesis,
  expectedCommitment,
  artifacts,
  fetchArtifact,
  artifactBaseUrl,
  fetchChunk,
  chunkBaseUrl,
  reservations,
  maxArtifactBytes = MAX_ARTIFACT_BYTES,
  singleThread = true,
  buildTransactions = false,
  durableJournal = false,
  viewTagThreads = 0,
  spawnViewTagWorker
} = {}) {
  if (!Number.isSafeInteger(viewTagThreads) || viewTagThreads < 0 || viewTagThreads > 64 || viewTagThreads > 1 && typeof spawnViewTagWorker !== "function") throw Error("C7 worker: view tag threads");
  const pinned = validateC7Deployment(structuredClone(deployment));
  manifest = structuredClone(manifest);
  artifacts = structuredClone(artifacts);
  if (hex7(unhex5(pinned.genesis, 32).reverse()) !== expectedGenesis || pinned.commitment !== expectedCommitment || manifest?.network !== expectedGenesis || manifest?.commitment !== expectedCommitment || manifest?.profile !== C7_PROFILE) throw Error("C7 worker: pinned instance mismatch");
  if (hex7(c7PoolDomain({ genesis: pinned.genesis, emission: pinned.emission, identity: manifest.identity })) !== domain || hex7(c7XnaAssetId()) !== assetId) throw Error("C7 worker: domain or asset does not derive from the pinned birth");
  const kind = "xna", generation = "C7";
  unhex5(domain, 32);
  unhex5(assetId, 32);
  if (network !== "testnet" && network !== "regtest") throw Error("C7 worker: TEST networks only");
  if (!Array.isArray(reservations)) throw Error("C7 worker: durable journal reservations required");
  reservations = structuredClone(reservations);
  for (const r of reservations) {
    unhex5(r.cm, 32);
    unhex5(r.nf, 32);
  }
  if (!artifacts?.files || !artifacts?.forms || !fetchArtifact && !artifactBaseUrl) throw Error("C7 worker: pinned artifacts required");
  if (!Number.isSafeInteger(maxArtifactBytes) || maxArtifactBytes <= 0 || maxArtifactBytes > 256 * 1048576) throw Error("C7 worker: artifact limit");
  for (const op of ["D", "T1", "T2", "T3", "W", ...durableJournal ? ["J2"] : []]) {
    const form = artifacts.forms[op];
    if (!form) throw Error("C7 worker: missing artifacts for " + op);
    for (const path of [form.wasm, form.zkey, form.vk]) {
      const meta = artifacts.files[path];
      if (typeof path !== "string" || !meta || !Number.isSafeInteger(meta.bytes) || meta.bytes <= 0 || meta.bytes > maxArtifactBytes || !/^[0-9a-f]{64}$/.test(meta.sha256)) throw Error("C7 worker: invalid artifact pin");
    }
  }
  if (durableJournal && !buildTransactions) throw Error("C7 durable worker requires transaction construction");
  const joinWallet = createC7JoinWallet({ expectedGenesis, expectedCommitment, kind });
  const wallet = createC7OperationWallet({ expectedGenesis, expectedCommitment, kind });
  const pool = { network, domain, assetId }, fetcher = fetchArtifact ?? ((path) => fetch(new URL(path, artifactBaseUrl)));
  const chunkSource = fetchChunk || chunkBaseUrl ? c7PoolChunkFiles({ fetchChunk, baseUrl: chunkBaseUrl }) : void 0;
  const poolState = new C7PoolState();
  let journal = null, birthHeight = null;
  let identity = null, scan = null, busy = false, stopped = false, epoch = 0, rpcId = 0, controller = null;
  let viewTags = null;
  function viewTagPool() {
    if (viewTags || viewTagThreads < 2 || !identity) return viewTags;
    const workers = [];
    try {
      for (let i = 0; i < viewTagThreads; i++) workers.push(spawnViewTagWorker());
      viewTags = createC7ViewTagPool({ viewKey: identity.incomingViewKey(), workers });
    } catch {
      for (const w of workers) try {
        w.terminate();
      } catch {
      }
      viewTags = null;
    }
    return viewTags;
  }
  function closeViewTags() {
    viewTags?.close();
    viewTags = null;
  }
  const calls = /* @__PURE__ */ new Map(), post = (m) => {
    if (!stopped) scope.postMessage(m);
  };
  function live(token) {
    if (stopped || token !== epoch || controller?.signal.aborted) throw Error("C7 worker: cancelled/locked");
  }
  function rpc(method, params = [], token = epoch) {
    live(token);
    if (!READ_RPC.has(method)) throw Error("C7 worker: read-only RPC required");
    return new Promise((resolve, reject) => {
      const id = ++rpcId;
      calls.set(id, { resolve, reject, token });
      post({ type: "rpc", id, method, params });
    });
  }
  function storage(type, key, extra = {}, token = epoch) {
    live(token);
    return new Promise((resolve, reject) => {
      const id = ++rpcId;
      calls.set(id, { resolve, reject, token });
      post({ type, id, key, ...extra });
    });
  }
  function journalSummary() {
    if (journal?.value) post({ type: "journal", operations: journal.summaries() });
  }
  async function openJournal(data, token) {
    if (!identity || !durableJournal) throw Error("C7 durable identity required");
    const next = new C7PrivateJournal({
      identity,
      genesis: expectedGenesis,
      commitment: expectedCommitment,
      packetOptions: { kind, manifest },
      read: (key) => storage("journal-read", key, {}, token),
      compareAndSwap: (key, expected, replacement) => storage("journal-write", key, { expected, replacement }, token),
      assertLive: () => live(token)
    });
    await next.open({ create: !!data.create, backup: data.backup?.cipher, birth: data.birth ?? null });
    live(token);
    journal = next;
    if (journal.value.issued > 1) identity.setIssued(journal.value.issued);
    reservations = journal.reservations();
    journalSummary();
  }
  const receiving = () => describeReceiving(identity, scan);
  function recipientOf(input) {
    try {
      if (typeof input === "string" && input.trim()[0] !== "{") return decodeC7Address(input.trim(), pool);
      const value = typeof input === "string" ? JSON.parse(input) : input;
      if (!isC7Descriptor(value)) throw Error("not a version 3 descriptor");
      return decodeC7Address(encodeC7Address(value, network), pool);
    } catch (e) {
      throw Error(`Recipient is not a C7 private address of this pool (${e?.reason ?? e?.message ?? e})`);
    }
  }
  function cancel() {
    epoch++;
    controller?.abort();
    closeViewTags();
    identity?.lock();
    identity = null;
    scan = null;
    journal = null;
    for (const c of calls.values()) c.reject(Error("C7 worker: cancelled/locked"));
    calls.clear();
  }
  function postScan(result) {
    const heldCms = new Set(reservations.map((r) => r.cm)), heldNfs = new Set(reservations.map((r) => r.nf));
    for (const n of result.notes) {
      n.reserved = heldCms.has(hex7(n.cm)) || heldNfs.has(hex7(n.nf));
      n.spendable = !n.reserved && !!n.root && result.status.readyToPay;
    }
    if (durableJournal && !journal) for (const n of result.notes) {
      n.reserved = true;
      n.spendable = false;
    }
    result.spendableAtomic = String(result.notes.filter((n) => n.spendable).reduce((v, n) => v + BigInt(n.amountAtomic), 0n));
    post({
      type: "scan",
      result: {
        historyReady: !durableJournal || !!journal,
        status: { ...result.status },
        tip: result.tip,
        statePoint: result.statePoint,
        reserveAtomic: result.reserveAtomic,
        balanceAtomic: result.balanceAtomic,
        spendableAtomic: result.spendableAtomic,
        notes: result.notes.map((n) => ({ cm: hex7(n.cm), amountAtomic: n.amountAtomic, spendable: n.spendable, reserved: n.reserved }))
      },
      addresses: describeReceiving(identity, result)
    });
  }
  const stageText = (p) => p.phase === "state" ? `Reading the sealed ${generation} pool history: part ${p.chunk} of ${p.chunks}` : p.phase === "rows" ? p.strategy === "blocks" ? `Reading ${generation} block ${p.height} / ${p.target}` : `Checking pool operation at block ${p.height} (chain snapshot ${p.target})` : p.phase === "reorganized" ? "The chain changed: reading the pool again from the last common block" : p.phase === "sealed" ? `Sealing ${generation} pool history part ${p.chunk}` : p.phase === "detecting" ? `Looking for this wallet's notes in older pool history: part ${p.chunk} of ${p.chunks}` : p.phase === "verifying" ? "Checking the scanned chain" : p.phase === "spends" ? "Verifying the spends of the pool" : p.phase === "complete" ? `${generation} synchronized through block ${p.height}` : `Reading confirmed ${generation} pool history`;
  async function refresh(token, { detectionBudgetMs = Infinity } = {}) {
    if (durableJournal && journal) {
      await journal.reload();
      reservations = journal.reservations();
    }
    post({ type: "stage", message: `Reading confirmed ${generation} pool history` });
    const recovered = await scanC7Pool({
      rpc: (m, p) => rpc(m, p, token),
      deployment: pinned,
      identity,
      reserved: reservations,
      chunkSource,
      pool: poolState,
      birthHeight: await birthOf(token),
      viewTags: viewTagPool(),
      detectionBudgetMs,
      checkpointStore: durableJournal ? {
        read: (key) => storage("journal-read", key, {}, token),
        compareAndSwap: (key, expected, replacement) => storage("journal-write", key, { expected, replacement }, token),
        // The host answers null when its store keeps every entry.
        remove: async (key) => {
          const removed = await storage("journal-remove", key, {}, token);
          if (removed !== true && removed !== null) throw Error("C7 host store removal");
          return removed === true;
        }
      } : void 0,
      signal: controller.signal,
      // The balance as read, before the spends of the pool are verified: the host shows it while they are.
      onState: (result) => {
        live(token);
        postScan(result);
      },
      onProgress: (p) => {
        live(token);
        post({ type: "stage", message: stageText(p), progress: structuredClone(p) });
      }
    });
    live(token);
    scan = recovered;
    post({ type: "stage", message: "Updating encrypted operation history" });
    if (durableJournal && journal) {
      await journal.reconcile(scan);
      reservations = journal.reservations();
      journalSummary();
    }
    postScan(scan);
  }
  async function birthOf(token) {
    const birth2 = durableJournal ? journal?.birth : null;
    if (!birth2) return birthHeight;
    let hash2 = null;
    try {
      hash2 = await rpc("getblockhash", [birth2.height], token);
    } catch {
      live(token);
    }
    return hash2 === birth2.hash ? birth2.height : null;
  }
  async function withPaths(notes, token) {
    for (const n of notes) {
      await scan.notePath(n);
      live(token);
    }
    return notes;
  }
  async function load(path, token) {
    const result = await loadVerifiedArtifact({
      path,
      artifacts,
      fetchArtifact: fetcher,
      maxBytes: maxArtifactBytes,
      onProgress: (percent) => {
        live(token);
        post({ type: "stage", message: `Loading ${path} \xB7 ${percent}%` });
      }
    });
    live(token);
    return result;
  }
  async function prepare(data, token) {
    if (!identity) throw Error("C7 worker: unlock first");
    if (durableJournal && !journal) throw Error("C7 operation history required before preparing; restore or explicitly create it");
    if (!snarkjs) throw Error("C7 worker: snarkjs required");
    await refresh(token, PAYING);
    const options = { manifest, fee: data.fee };
    let plan;
    if (data.action === "join") {
      if (!Array.isArray(data.notes) || data.notes.length !== 2 || data.notes[0] === data.notes[1]) throw Error("Two distinct notes required");
      const consumed = data.notes.map((cm) => scan.notes.find((n) => hex7(n.cm) === cm && n.spendable));
      if (consumed.some((n) => !n) || hex7(consumed[0].root) !== hex7(consumed[1].root)) throw Error("Two mature owned notes under one root required");
      await withPaths(consumed, token);
      plan = identity.prepareC7Join(joinWallet, { ...options, consumed });
      plan.operation = "J2";
    } else if (data.action === "deposit") {
      plan = identity.prepareC7Deposit(wallet, {
        ...options,
        amountAtomic: data.amountAtomic,
        funding: unhex5(data.funding, 36),
        fundingValue: data.fundingValue,
        ...data.recipient === void 0 ? {} : { recipient: recipientOf(data.recipient) }
      });
    } else {
      const consumed = scan.notes.find((n) => hex7(n.cm) === data.note && n.spendable);
      if (!consumed) throw Error("C7 worker: selected note is unavailable, immature or reserved");
      await withPaths([consumed], token);
      if (data.action === "withdraw") plan = identity.prepareC7Withdrawal(wallet, { ...options, consumed, amountAtomic: data.amountAtomic, payoutScript: unhex5(data.payoutScript) });
      else if (data.action === "transfer") {
        if (!Array.isArray(data.recipients) || data.recipients.length < 1 || data.recipients.length > 3) throw Error("C7 worker: one to three recipients required");
        const outputs = data.recipients.map((r) => ({ amountAtomic: r.amountAtomic, recipient: recipientOf(r.recipient) }));
        const remainder = money3(consumed.amountAtomic) - money3(options.fee) - outputs.reduce((n, o) => n + money3(o.amountAtomic), 0n);
        if (remainder < 0n) throw Error("C7 worker: insufficient selected note");
        if (remainder > 0n) outputs.push({ amountAtomic: String(remainder), isChange: true });
        if (outputs.length > 3) throw Error("C7 worker: maximum three outputs including change");
        plan = identity.prepareC7Transfer(wallet, { ...options, consumed, operation: "T" + outputs.length, outputs });
      } else throw Error("C7 worker: unsupported action");
    }
    live(token);
    if (!artifacts.forms[plan.operation]) throw Error("C7 missing operation parameters");
    const txForm = plan.operation === "W" ? plan.created?.length ? "W_partial_change" : "W_partial_no_change" : void 0;
    assertPoolFee(plan.operation, data.fee, { form: txForm, ...data.feeRatePerKvB === void 0 ? {} : { feeRatePerKvB: data.feeRatePerKvB } });
    let operationId;
    if (durableJournal) operationId = await journal.reserve({ action: data.action, resources: plan.resources, funding: data.action === "deposit" ? data.fundingPoint : void 0 });
    live(token);
    const form = artifacts.forms[plan.operation];
    const wasm = await load(form.wasm, token), zkey = await load(form.zkey, token), vk = JSON.parse(new TextDecoder().decode(await load(form.vk, token)));
    const result = await (data.action === "join" ? joinWallet : wallet).prove(plan, { api: snarkjs, wasm, zkey, vk, signal: controller.signal, stage: (message) => {
      live(token);
      post({ type: "stage", message });
    } });
    live(token);
    if (buildTransactions) {
      await refresh(token, PAYING);
      result.transaction = await buildC7Transaction({ packet: result.packet, scan, manifest, deployment: pinned, funding: await fundingCoin(data.fundingPoint, result.packet, token) });
      live(token);
    }
    if (durableJournal) {
      await journal.prepared(operationId, result);
      journalSummary();
    } else reservations.push(...plan.resources);
    post({ type: "prepared", result: { ...result, operationId, ...!durableJournal ? { resources: structuredClone(plan.resources) } : {}, requiresDurableJournal: true } });
  }
  async function fundingCoin(point2, packet, token) {
    const p = readC7Packet(packet, { manifest });
    if (p.operation !== "D") return void 0;
    const chosen = point2 ?? hex7(p.funding.slice(0, 32).reverse()) + ":" + new DataView(p.funding.buffer, p.funding.byteOffset + 32, 4).getUint32(0, true);
    const [txid, index] = chosen.split(":");
    if (hex7(c7Outpoint(chosen)) !== hex7(p.funding)) throw Error("C7 funding point mismatch");
    const coin = await rpc("gettxout", [txid, Number(index), true], token);
    live(token);
    if (!coin || coin.confirmations < 1) throw Error("C7 confirmed funding coin unavailable");
    return { point: chosen, valueAtomic: String(rpcAmountToSatoshis(coin.value)), script: coin.scriptPubKey.hex };
  }
  async function rebuild(id, token) {
    if (!journal) throw Error("C7 journal must be open");
    await refresh(token, PAYING);
    const op = journal.operation(id), packet = unhex5(op.packet), p = readC7Packet(packet, { manifest }), form = artifacts.forms[p.operation];
    const vk = JSON.parse(new TextDecoder().decode(await load(form.vk, token)));
    if (JSON.stringify(op.publicSignals) !== JSON.stringify(p.publics.map((b) => String(BigInt("0x" + hex7(b))))) || !await snarkjs.groth16.verify(vk, op.publicSignals, op.proof) || hex7(c7ProofBytes(op.proof)) !== hex7(p.proof)) throw Error("C7 stored proof mismatch");
    live(token);
    const transaction = await buildC7Transaction({ packet, scan, manifest, deployment: pinned, funding: await fundingCoin(op.funding, packet, token) });
    live(token);
    await journal.edit((v) => {
      const o = v.operations.find((o2) => o2.id === id);
      o.transaction = transaction;
      delete o.signed;
    });
    live(token);
    journalSummary();
    post({ type: "prepared", result: { operationId: id, packet, packetId: op.packetId, transaction, requiresDurableJournal: true } });
  }
  async function recordSigned(data, token) {
    if (!journal) throw Error("C7 journal must be open");
    await journal.reload();
    const op = journal.operation(data.id);
    const original = readC7RawTransaction(op.transaction.raw), signed = readC7RawTransaction(data.raw), i = op.transaction.funding?.index;
    const shape = (t) => JSON.stringify({ version: t.version, locktime: t.locktime, outputs: t.outputs, refs: t.refs, inputs: t.inputs.map((n, index) => ({ ...n, ...index === i ? { scriptSig: "", witness: [] } : {} })) });
    if (shape(original) !== shape(signed) || c7Intent(data.raw, pinned).operationId !== op.transaction.intent.operationId) throw Error("C7 signed transaction changed private intent");
    if (i !== void 0) {
      const input = signed.inputs[i], script = op.transaction.funding.script;
      if (script.startsWith("76a914")) {
        const b = unhex5(input.scriptSig), n = b[0];
        if (n < 9 || n > 73 || b.length < n + 2 || b[n] !== 1 || input.witness.length) throw Error("C7 funding must use SIGHASH_ALL");
      } else {
        const signature = input.witness[1];
        if (!signature || !signature.endsWith("01") || !["01", "02"].includes(input.witness[0])) throw Error("C7 funding must use SIGHASH_ALL");
      }
    } else if (data.raw !== op.transaction.raw) throw Error("C7 spend needs no transparent signature");
    await journal.edit((v) => {
      v.operations.find((o) => o.id === data.id).signed = { raw: data.raw, txid: signed.txid };
    });
    live(token);
    post({ type: "signed", result: { operationId: data.id, raw: data.raw, txid: signed.txid, inputPoints: op.transaction.inputPoints } });
    journalSummary();
  }
  scope.onmessage = async ({ data }) => {
    if (stopped) return;
    if (data?.type === "rpc-result" || data?.type === "journal-result") {
      const c = calls.get(data.id);
      if (!c) return;
      calls.delete(data.id);
      if (c.token !== epoch) c.reject(Error("C7 worker: stale RPC"));
      else data.error !== void 0 && data.error !== null ? c.reject(Error(String(data.error) || "C7 host request failed")) : c.resolve(data.result);
      return;
    }
    if (data?.type === "lock") {
      cancel();
      post({ type: "done" });
      return;
    }
    if (busy) {
      post({ type: "error", message: "C7 worker: another operation is running" });
      return;
    }
    busy = true;
    controller = new AbortController();
    const token = epoch;
    try {
      data = structuredClone(data);
      if (singleThread) {
        Object.defineProperty(scope.navigator ?? {}, "hardwareConcurrency", { value: 1, configurable: true });
        scope.Worker = void 0;
      }
      if (data.type === "create" || data.type === "restore") throw Error("C7 worker: the private wallet is derived from the wallet words");
      if (data.type === "derive") {
        closeViewTags();
        identity?.lock();
        identity = null;
        scan = null;
        journal = null;
        if (data.birthHeight !== void 0 && data.birthHeight !== null && !(Number.isSafeInteger(data.birthHeight) && data.birthHeight >= 0)) throw Error("C7 worker: birth height");
        birthHeight = data.birthHeight ?? null;
        const next = await C7WalletIdentity.fromMnemonic({
          ...pool,
          mnemonic: data.mnemonic,
          passphrase: data.passphrase ?? "",
          family: data.family,
          zkPassphrase: data.zkPassphrase ?? "",
          account: data.account,
          gap: data.gap,
          issued: data.issued
        });
        try {
          live(token);
        } catch (e) {
          next.lock();
          throw e;
        }
        identity = next;
        post({ type: "identity", recipient: identity.recipient(), backup: identity.backupJson(), addresses: receiving() });
      } else if (data.type === "journal-open") {
        await openJournal(data, token);
      } else if (data.type === "journal-backup") {
        if (!journal) throw Error("C7 journal required");
        post({ type: "backup", result: { ...journal.backup(), identityBackup: identity.backupJson() } });
      } else if (data.type === "rebuild") {
        await rebuild(data.id, token);
      } else if (data.type === "record-signed") {
        await recordSigned(data, token);
      } else if (data.type === "record-broadcast") {
        if (!journal) throw Error("C7 journal required");
        await journal.edit((v) => {
          const o = v.operations.find((o2) => o2.id === data.id);
          if (!o?.signed || o.outcome) throw Error("C7 signed operation required");
          o.attempts.push({ txid: o.signed.txid, raw: o.signed.raw });
        });
        journalSummary();
      } else if (data.type === "release-draft") {
        if (!journal) throw Error("C7 journal required");
        await journal.releaseDraft(data.id);
        journalSummary();
      } else if (data.type === "scan") {
        if (!identity) throw Error("C7 worker: unlock first");
        const budget = data.detectionBudgetMs ?? Infinity;
        if (budget !== Infinity && !(Number.isFinite(budget) && budget >= 0)) throw Error("C7 worker: detection budget");
        await refresh(token, { detectionBudgetMs: budget });
      } else if (data.type === "forget-birth") {
        if (!identity) throw Error("C7 worker: unlock first");
        birthHeight = null;
        if (durableJournal && journal?.birth) {
          await journal.forgetBirth();
          live(token);
        }
      } else if (data.type === "prepare") await prepare(data, token);
      else if (data.type === "new-address") {
        if (!identity) throw Error("C7 worker: unlock first");
        if (durableJournal && !journal) throw Error("C7 journal required");
        identity.issueNext({ force: !!data.force });
        if (durableJournal) {
          await journal.edit((v) => {
            v.issued = identity.issued;
          });
        }
        post({ type: "addresses", recipient: identity.recipient(), addresses: receiving() });
      } else throw Error("C7 worker: unknown request");
      live(token);
      post({ type: "done" });
    } catch (e) {
      if (!stopped && token === epoch) post({ type: "error", message: e instanceof Error ? e.message : String(e) });
    } finally {
      busy = false;
      controller = null;
    }
  };
  return { stop() {
    cancel();
    stopped = true;
    scope.onmessage = null;
  } };
}

export {
  C7WalletIdentity,
  describeReceiving,
  readC7Packet,
  buildC7Transaction,
  C7MemoryStore,
  C7PoolState,
  createC7OperationWallet,
  createC7JoinWallet,
  MAX_C7_POOL_CHUNK_BYTES,
  c7PoolChunkFiles,
  scanC7Pool,
  MAX_ARTIFACT_BYTES,
  loadVerifiedArtifact,
  startC7PoolWorker
};
//# sourceMappingURL=chunk-2TLOWNF2.js.map
