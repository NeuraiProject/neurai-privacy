import {
  poseidonBytes,
  sha256
} from "./chunk-4TPEORCC.js";

// src/amounts.js
var ATOMIC_PER_XNA = 100000000n;
var MAX_ATOMIC = 2100000000000000000n;
var DECIMAL = /^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i;
function rpcAmountToSatoshis(value) {
  if (typeof value === "number" && !Number.isFinite(value)) throw new Error("Invalid RPC amount");
  const text = typeof value === "number" ? String(value) : value;
  if (typeof text !== "string") throw new Error("Invalid RPC amount");
  const match = DECIMAL.exec(text);
  if (!match) throw new Error("Invalid RPC amount");
  const fraction = match[2] ?? "";
  const exponent = Number(match[3] ?? 0);
  if (!Number.isSafeInteger(exponent) || Math.abs(exponent) > 100) throw new Error("Invalid RPC amount");
  const digits = BigInt(match[1] + fraction);
  const scale = 8 - fraction.length + exponent;
  let satoshis;
  if (scale >= 0) satoshis = digits * 10n ** BigInt(scale);
  else {
    const divisor = 10n ** BigInt(-scale);
    if (digits % divisor !== 0n) throw new Error("RPC amount has more than 8 decimals");
    satoshis = digits / divisor;
  }
  if (satoshis > MAX_ATOMIC) throw new Error("RPC amount out of range");
  return satoshis;
}
function parseXna(text, { allowZero = false } = {}) {
  const value = typeof text === "string" ? text.trim() : "";
  const match = /^(\d+)(?:\.(\d{1,8}))?$/.exec(value);
  if (!match) throw new Error("Enter a decimal XNA amount with at most 8 decimal places");
  const satoshis = BigInt(match[1]) * ATOMIC_PER_XNA + BigInt((match[2] ?? "").padEnd(8, "0"));
  if (satoshis > MAX_ATOMIC) throw new Error("Amount is outside the supported range");
  if (!allowZero && satoshis === 0n) throw new Error("Amount must be greater than zero");
  return satoshis;
}
function formatXna(satoshis) {
  const value = BigInt(satoshis);
  if (value < 0n) return "-" + formatXna(-value);
  const whole = value / ATOMIC_PER_XNA;
  const fraction = (value % ATOMIC_PER_XNA).toString().padStart(8, "0").replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : String(whole);
}

// src/c7-raw-transaction.js
var hex = (bytes2) => Array.from(bytes2, (b) => b.toString(16).padStart(2, "0")).join("");
var bytes = (value) => Uint8Array.from(value.match(/../g) ?? [], (b) => parseInt(b, 16));
function readC7RawTransaction(raw) {
  if (typeof raw !== "string" || !/^(?:[0-9a-f]{2})+$/.test(raw) || raw.length > 8e5) throw new Error("Canonical bounded transaction hex required");
  const b = bytes(raw);
  let at = 0;
  function take(n2) {
    if (!Number.isSafeInteger(n2) || n2 < 0 || at + n2 > b.length) throw new Error("Truncated transaction");
    const out = b.slice(at, at + n2);
    at += n2;
    return out;
  }
  const int = (n2) => {
    let v = 0n;
    const a = take(n2);
    for (let i = n2 - 1; i >= 0; i--) v = (v << 8n) + BigInt(a[i]);
    return v;
  };
  function count() {
    const f = Number(int(1));
    if (f < 253) return f;
    const v = int(f === 253 ? 2 : f === 254 ? 4 : 8);
    if (v < (f === 253 ? 253n : f === 254 ? 65536n : 4294967296n) || v > BigInt(b.length)) throw new Error("Invalid CompactSize");
    return Number(v);
  }
  const blob = () => hex(take(count()));
  const version = Number(int(4));
  if (version !== 3) throw new Error("C7 pool transactions are version 3");
  let flags = 0;
  if (b[at] === 0) {
    take(1);
    flags = Number(int(1));
    if (!flags || flags & ~3) throw new Error("Unknown witness flags");
  }
  const baseStart = at;
  const inputs = [], outputs = [], refs = [];
  let n = count();
  if (!n || n > 1e4) throw new Error("Invalid input count");
  for (let i = 0; i < n; i++) inputs.push({ txid: hex(take(32).reverse()), vout: Number(int(4)), scriptSig: blob(), sequence: Number(int(4)), witness: [] });
  n = count();
  if (!n || n > 1e4) throw new Error("Invalid output count");
  for (let i = 0; i < n; i++) outputs.push({ valueAtomic: String(int(8)), script: blob() });
  if (flags & 2) {
    n = count();
    if (!n || n > 1e4) throw new Error("Invalid reference count");
    for (let i = 0; i < n; i++) refs.push({ txid: hex(take(32).reverse()), vout: Number(int(4)) });
  }
  const baseEnd = at;
  if (flags & 1) {
    for (const input of inputs) {
      n = count();
      if (n > 1e3) throw new Error("Invalid witness count");
      for (let j = 0; j < n; j++) input.witness.push(blob());
    }
    if (!inputs.some((i) => i.witness.length)) throw new Error("Superfluous witness marker");
  }
  const locktime = Number(int(4));
  if (at !== b.length) throw new Error("Trailing transaction bytes");
  const marker = flags & 2 ? Uint8Array.of(0, 2) : new Uint8Array(0);
  const base = new Uint8Array(4 + marker.length + baseEnd - baseStart + 4);
  base.set(b.slice(0, 4));
  base.set(marker, 4);
  base.set(b.slice(baseStart, baseEnd), 4 + marker.length);
  base.set(b.slice(-4), base.length - 4);
  const txid = hex(sha256(sha256(base)).reverse());
  return { version, inputs, outputs, refs, locktime, txid };
}

// src/c7-deployment.js
var hex2 = (b) => Array.from(b, (n) => n.toString(16).padStart(2, "0")).join("");
var unhex = (s) => Uint8Array.from(s.match(/../g) ?? [], (n) => parseInt(n, 16));
var hash = (s) => hex2(sha256(new TextEncoder().encode(s)));
var point = (i) => `${i.txid}:${i.vout}`;
var HASH = /^[0-9a-f]{64}$/;
var FR = 21888242871839275222246405745257275088548364400416034343698204186575808495617n;
var forms = ["D0", "D1", "T1", "T2", "T3", "W_partial_no_change", "W_partial_change", "W_full_no_change", "J2"];
function field(s) {
  if (!HASH.test(s) || BigInt("0x" + s) >= FR) throw Error("Noncanonical C7 field");
  return s;
}
function stateTemplate(s) {
  if (typeof s !== "string" || !/^5120[0-9a-f]+75$/.test(s) || s.length < 140) throw Error("C7 state asset script required");
  return s.slice(0, -66);
}
function validateC7Deployment(d) {
  if (!d || !HASH.test(d.genesis) || !HASH.test(d.commitment) || d.kind !== "xna" || typeof d.emission !== "string" || !/^[0-9a-f]{64}:\d{1,10}$/.test(d.emission) || !Number.isSafeInteger(d.anchor?.height) || d.anchor.height < 0 || !HASH.test(d.anchor.hash) || !/^[0-9a-f]{64}:0$/.test(d.anchor.outpoint) || !/^[0-9a-f]{290}$/.test(d.anchor.opening) || !Array.isArray(d.leaves) || !d.leaves.length || d.leaves.length > 64) throw Error("Pinned C7 deployment required");
  if (!d.anchor.script.startsWith("5120" + d.commitment) || hex2(poseidonBytes(unhex(d.anchor.opening))) !== d.anchor.script.slice(-66, -2)) throw Error("Pinned state opening mismatch");
  stateTemplate(d.anchor.script);
  const scripts = /* @__PURE__ */ new Set();
  for (const l of d.leaves) {
    if (!forms.includes(l.form) || typeof l.script !== "string" || !/^(?:[0-9a-f]{2})+$/.test(l.script) || l.script.length > 2e4 || scripts.has(l.script) || !Array.isArray(l.args) || new Set(l.args).size !== l.args.length || l.args.some((a) => typeof a !== "string") || ["proof", "vk", ...[0, 1, 2, 3, 4].map((i) => "tree" + i)].some((a) => !l.args.includes(a))) throw Error("Pinned C7 leaf specification required");
    scripts.add(l.script);
  }
  return d;
}
function describe(tx, d) {
  const w = tx.inputs[0]?.witness;
  if (!w || w[0] !== "10") throw Error("C7 NoAuth MAST witness required");
  const leaf = d.leaves.find((l) => l.script === w.at(-2));
  if (!leaf || w.length !== leaf.args.length + 3) throw Error("Unknown C7 leaf or witness shape");
  const args = Object.fromEntries(leaf.args.map((name, i) => [name, w[i + 1]]));
  const transcript = [0, 1, 2, 3, 4].map((i) => args["tree" + i]).join("");
  if (transcript.slice(0, 4) !== (leaf.form === "J2" ? "03" : "02") + forms.indexOf(leaf.form).toString(16).padStart(2, "0") || transcript.length < 648 || transcript.length > 32768) throw Error("C7 transcript profile/form mismatch");
  const nfs = leaf.form.startsWith("D") ? [] : [field(transcript.slice(584, 648)), ...leaf.form === "J2" ? [field(transcript.slice(648, 712))] : []];
  if (nfs.some((s) => /^0+$/.test(s)) || new Set(nfs).size !== nfs.length) throw Error("Invalid C7 nullifiers");
  const stable = Object.fromEntries(Object.entries(args).filter(([k]) => !/^tree[0-4]$/.test(k) && k !== "prevouts").sort());
  const payout = leaf.form.startsWith("W") ? tx.outputs[leaf.form === "W_full_no_change" ? 1 : 2] : null;
  const funding = leaf.form.startsWith("D") ? tx.inputs[tx.inputs.length - 1] : null;
  const operation = leaf.form.startsWith("W") ? "W" : leaf.form.startsWith("D") ? "D" : leaf.form;
  return { nfs, operationId: hash(JSON.stringify([
    "NeuraiC6Intent/v1",
    d.genesis,
    d.commitment,
    operation,
    stable,
    payout ? [payout.valueAtomic, payout.script] : null,
    funding ? point(funding) : null
  ])) };
}
function c7Intent(raw, deployment) {
  const d = validateC7Deployment(deployment), tx = readC7RawTransaction(raw), parsed = describe(tx, d);
  if (tx.locktime || tx.refs.length || tx.inputs.some((i) => i.sequence !== 4294967295)) throw Error("C7 transaction fixed fields changed");
  return { operationId: parsed.operationId, pool: d.commitment, nullifiers: parsed.nfs };
}

// src/pool-fee.js
var POOL_FORMS = Object.freeze([
  "D0",
  "D1",
  "T1",
  "T2",
  "T3",
  "W_partial_no_change",
  "W_partial_change",
  "W_full_no_change",
  "J2"
]);
var WORK_WEIGHT_PER_POSEIDON_PERMUTATION = 80;
var POOL_MIN_RELAY_FEE_PER_KVB = 1000000n;
var PUBLICATION_SIZE = 4096;
var permutations = (bytes2) => Math.floor(bytes2 / 62) + 1;
var ascii = (text) => new TextEncoder().encode(text).length;
function transitionWork(index) {
  const outputs = index < 2 || index === 6 || index === 8 ? 1 : index < 5 ? index - 1 : 0;
  const spend = index >= 2 ? 1 : 0, nullifiers = index === 8 ? 2 : spend;
  return 6 + 134 * nullifiers + 198 * outputs + 32 * spend + 64 * (outputs > 0 ? 1 : 0) + (index < 2 ? 1 : 0);
}
function poolPoseidonWork(form) {
  const index = POOL_FORMS.indexOf(form);
  if (index < 0) throw new Error("Unknown pool transaction form: " + form);
  let work = transitionWork(index);
  if (form !== "W_partial_no_change" && form !== "W_full_no_change") {
    const tag = form === "J2" ? ascii("NeuraiPoolC6/J2/data") : ascii("NIP045/dat");
    work += permutations(tag) + 2 * permutations(32 + PUBLICATION_SIZE / 2);
  }
  if (form === "D0" || form === "D1") work += permutations(ascii("NIP045/dep") + 8 + 32);
  if (form.startsWith("W_")) work += permutations(ascii("NeuraiPoolC6/pay") + 1 + 34);
  return work;
}
var BASE_VSIZE = Object.freeze({ D: 4100, W: 4800, T1: 4600, T2: 5400, T3: 6200, J2: 6200 });
var OPERATION_FORMS = Object.freeze({
  D: ["D0", "D1"],
  W: ["W_partial_no_change", "W_partial_change", "W_full_no_change"],
  T1: ["T1"],
  T2: ["T2"],
  T3: ["T3"],
  J2: ["J2"]
});
function poolVirtualSize(operation, { form, pqFunding = false } = {}) {
  const forms2 = OPERATION_FORMS[operation];
  if (!forms2) throw new Error("Unknown pool operation: " + operation);
  if (form !== void 0 && !forms2.includes(form)) throw new Error(`Form ${form} is not a ${operation} transaction`);
  const work = Math.max(...(form === void 0 ? forms2 : [form]).map(poolPoseidonWork));
  const base = BASE_VSIZE[operation] + (operation === "D" && pqFunding ? 1e3 : 0);
  return Math.max(base, Math.ceil(work * WORK_WEIGHT_PER_POSEIDON_PERMUTATION / 4));
}
function poolRequiredFee(operation, { feeRatePerKvB = POOL_MIN_RELAY_FEE_PER_KVB, form, pqFunding = false } = {}) {
  const rate = BigInt(feeRatePerKvB);
  if (rate < 0n) throw new Error("Negative fee rate");
  const vsize = BigInt(poolVirtualSize(operation, { form, pqFunding }));
  return (vsize * rate + 999n) / 1000n;
}
function assertPoolFee(operation, fee, options = {}) {
  const required = poolRequiredFee(operation, options);
  if (BigInt(fee) < required) {
    const vsize = poolVirtualSize(operation, options);
    throw new Error(`The pool fee (${formatXna(BigInt(fee))} XNA) does not cover the network fee of this ${options.form ?? operation} transaction (${formatXna(required)} XNA for ${vsize} vbytes with its Poseidon work); choose a higher fee`);
  }
  return required;
}

export {
  ATOMIC_PER_XNA,
  MAX_ATOMIC,
  rpcAmountToSatoshis,
  parseXna,
  formatXna,
  readC7RawTransaction,
  validateC7Deployment,
  c7Intent,
  POOL_FORMS,
  WORK_WEIGHT_PER_POSEIDON_PERMUTATION,
  POOL_MIN_RELAY_FEE_PER_KVB,
  poolPoseidonWork,
  poolVirtualSize,
  poolRequiredFee,
  assertPoolFee
};
//# sourceMappingURL=chunk-NCSWD2VE.js.map
