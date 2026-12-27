"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: !0 });
}, __copyProps = (to, from, except, desc) => {
  if (from && typeof from == "object" || typeof from == "function")
    for (let key of __getOwnPropNames(from))
      !__hasOwnProp.call(to, key) && key !== except && __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: !0 }), mod);

// src/index.js
var index_exports = {};
__export(index_exports, {
  PROFILE: () => PROFILE,
  TESTNET: () => TESTNET,
  createLocalWallet: () => createLocalWallet,
  createSeldonClient: () => createSeldonClient,
  isSeldonAddress: () => isSeldonAddress
});
module.exports = __toCommonJS(index_exports);

// src/protocol.js
var import_utils = require("@noble/hashes/utils.js"), import_sha2 = require("@noble/hashes/sha2.js"), PROFILE = "e468453a7ce3124840362e08179105522e863beec1622da0ad572583154837a2", TESTNET = "000000c710413a4265a996d30c86043aedef6a563900f1bc43fea61d5b2dc77d", MAX = 2100000000000000000n, hex = import_utils.bytesToHex, bytes = import_utils.hexToBytes, join = import_utils.concatBytes, ascii = (s) => new TextEncoder().encode(s), text = (b) => new TextDecoder("utf-8", { fatal: !0 }).decode(b);
function check(value, message) {
  if (!value) throw new Error(message);
}
function uint(v, max = 4294967295) {
  return check(Number.isSafeInteger(v) && v >= 0 && v <= max, "Invalid unsigned integer"), v;
}
function units(value) {
  check(
    typeof value == "bigint" || Number.isSafeInteger(value) || typeof value == "string" && /^[1-9][0-9]{0,18}$/.test(value),
    "Expected exact integer base units"
  );
  let n = BigInt(value);
  return check(n > 0n && n <= MAX, "Invalid amount"), n;
}
function terms(amount, fee) {
  let net = units(amount), price = units(fee);
  return check(
    [10000000n, 20000000n, 40000000n, 80000000n, 160000000n].includes(price) && net + price <= MAX,
    "Invalid Seldon amount or fee"
  ), [net, price];
}
function hash(id) {
  return check(typeof id == "string" && /^[0-9a-f]{64}$/.test(id), "Expected a lowercase 32-byte hash"), bytes(id).reverse();
}
function le(n, size = 4) {
  let b = new Uint8Array(size), v = new DataView(b.buffer);
  return size === 8 ? v.setBigUint64(0, BigInt(n), !0) : size === 2 ? v.setUint16(0, uint(n, 65535), !0) : v.setUint32(0, uint(n), !0), b;
}
function network(genesis) {
  return hash(genesis), check(
    genesis !== "00000044d33c0c0ba019be5c0249730424a69cb4c222153322f68c6104484806",
    "Test networks only"
  ), genesis;
}
function isSeldonAddress(value, genesis = TESTNET) {
  if (typeof value != "string" || value.length !== 2596 || !/^xsel534c4131[0-9a-f]+$/.test(value))
    return !1;
  let b = bytes(value.slice(4)), scope = (0, import_sha2.sha256)(join(ascii("Neurai/Seldon/public/address/v1"), hash(genesis), ascii("SLA1")));
  return hex(scope) === hex(b.subarray(4, 36)) && hex((0, import_sha2.sha256)(b.subarray(0, -8)).subarray(0, 8)) === hex(b.subarray(-8)) && hex((0, import_sha2.sha256)(b.subarray(36, -12)).subarray(0, 4)) === hex(b.subarray(-12, -8));
}
function script(hex2) {
  return check(
    typeof hex2 == "string" && /^(?:a914[0-9a-f]{40}87|5[123]20[0-9a-f]{64})$/.test(hex2),
    "Expected P2SH, AuthScript v1, PQ v2 or ECDSA v3"
  ), bytes(hex2);
}
function flag(value) {
  return check([!0, !1, 1, 0].includes(value), "Invalid Seldon flag"), value === !0 || value === 1;
}
async function nodeState(rpc, genesis) {
  let info = await rpc("getblockchaininfo", []);
  check(
    ["test", "testnet", "regtest"].includes(info.chain) && await rpc("getblockhash", [0]) === genesis,
    "Unexpected test chain"
  );
  let activation = info.seldon;
  check(activation && uint(activation.activation_height) > 0, "Seldon is not scheduled");
  let pool = await rpc("getseldonstate", [PROFILE]);
  return check(
    pool.protocol === "Seldon" && pool.version === 1 && pool.profile === PROFILE,
    "Wrong Seldon verifier"
  ), {
    activation: {
      ...activation,
      active_at_tip: flag(activation.active_at_tip),
      active_for_next_block: flag(activation.active_for_next_block)
    },
    pool: { ...pool, active: flag(pool.active) }
  };
}

// src/rpc.js
function createSeldonClient(rpc, { genesis = TESTNET } = {}) {
  check(typeof rpc == "function", "A private RPC transport is required"), network(genesis);
  let status = () => nodeState(rpc, genesis), account = (n) => uint(n, 63), id = (s) => (hash(s), s), addr = (s) => (check(isSeldonAddress(s, genesis), "Invalid SLA1 address"), s), call = async (method, args, payment = !1) => {
    let { activation } = await status();
    return payment && check(activation.active_for_next_block, "Seldon is inactive"), rpc(method, args);
  }, deposit = (method) => (txid, vout, amount, fee, n = 0) => call(
    method,
    [id(txid), uint(vout, 4294967294), ...terms(amount, fee).map(String), account(n)],
    !0
  ), range = (method) => (handle, start, end) => {
    let p = [id(handle)];
    return start !== void 0 && p.push(uint(start)), end !== void 0 && (check(start !== void 0 && uint(end) >= start, "Invalid interval"), p.push(end)), call(method, p);
  }, forget = (handle) => rpc("forgetprivateviewkey", [id(handle)]);
  async function importKey(key, expected) {
    check(
      typeof key == "string" && /^(?:xsview1[0-9a-f]{346}|xsaudit1[0-9a-f]{410})$/.test(key),
      "Invalid read key"
    );
    let result = await call("importprivateviewkey", [key, addr(expected)]);
    if (result.address !== expected || result.access !== (key.startsWith("xsview1") ? "incoming" : "audit"))
      throw await forget(result.handle), new Error("Unexpected account or access level");
    return result;
  }
  return Object.freeze({
    status,
    async updates(start, end) {
      check(uint(start) <= uint(end) && end - start < 4096, "Invalid Seldon update range");
      let { activation, pool } = await status();
      return check(start >= activation.activation_height && end <= pool.height, "Outside Seldon history"), rpc("getseldonupdates", [start, end]);
    },
    newAddress: async () => addr(await call("getnewprivateaddress", [])),
    balance: (n, minconf = 1) => call("getprivatebalance", n === void 0 ? [uint(minconf)] : [uint(minconf), account(n)]),
    transactions: (count = 20, skip = 0) => call("listprivatetransactions", [uint(count, 100), uint(skip)]),
    restore: (count) => call("restoreprivateaccounts", count === void 0 ? [] : [uint(count, 64)]),
    rescan: (mode = "status") => call("rescanprivatewallet", [mode]),
    deposit: deposit("privatedeposit"),
    prepareDeposit: deposit("prepareprivatedeposit"),
    send: (amount, fee, to, n = 0) => call("privatesend", [...terms(amount, fee).map(String), addr(to), account(n)], !0),
    withdraw: (amount, fee, to, n = 0) => call("privatewithdraw", [...terms(amount, fee).map(String), to, account(n)], !0),
    payment: (txid) => call("getprivatepayment", txid ? [id(txid)] : []),
    retry: (original, current, tip, action2) => call("retryprivatepayment", [id(original), id(current), id(tip), action2], !0),
    paymentProof: (txid, height, n = 0) => call("getprivatepaymentproof", [id(txid), uint(height), account(n)]),
    async verifyPayment(txid, height, to, amount, proof) {
      let result = await call("verifyprivatepaymentproof", [
        id(txid),
        uint(height),
        addr(to),
        String(units(amount)),
        id(proof)
      ]);
      return check([!1, !0, 0, 1].includes(result.valid), "Malformed verification result"), { ...result, valid: result.valid === !0 || result.valid === 1 };
    },
    exportViewKey: (n = 0) => call("exportprivateviewkey", [account(n)]),
    exportAuditKey: (n = 0) => call("exportprivateauditkey", [account(n)]),
    importKey,
    forget,
    scan: range("scanprivateaudit"),
    report: range("exportprivateauditreport"),
    async withReadKey(key, expected, review) {
      let session = await importKey(key, expected);
      try {
        return await review(session);
      } finally {
        await forget(session.handle);
      }
    }
  });
}

// src/wallet.js
var import_neurai_create_transaction = require("@neuraiproject/neurai-create-transaction"), import_sha22 = require("@noble/hashes/sha2.js");

// src/wasm-digest.js
var wasmDigest = "1268a2d0633456a08b1800fb442db20e1f6682b17eb004cbe1e77fd7dade84ab";

// src/wallet.js
var empty = new Uint8Array(), marker = ascii("SLD1"), version = 826559571, rowLengths = [0, 3598, 5230, 2761, 6419, 5262], word = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength).getBigUint64(0, !0);
function funding(previousTx, vout, txid = (0, import_neurai_create_transaction.computeTxid)(previousTx)) {
  check((0, import_neurai_create_transaction.computeTxid)(previousTx) === txid, "Wrong funding transaction");
  let coin = (0, import_neurai_create_transaction.parseTransaction)(previousTx).outputs[uint(vout, 4294967294)];
  return check(coin, "Missing funding output"), {
    lock: script(coin.scriptPubKeyHex),
    value: coin.valueSats,
    descriptor: join(hash(txid), le(vout), le(coin.valueSats, 8))
  };
}
async function action(raw, txid, rpc) {
  if (check(typeof raw == "string", "Missing raw transaction"), !raw.includes("534c4431")) return;
  let tx = (0, import_neurai_create_transaction.parseTransaction)(raw), out = tx.outputs[0];
  if (!out || !/^6a4d....534c4431/.test(out.scriptPubKeyHex)) return;
  let data = bytes(out.scriptPubKeyHex), kind = data[8], len = rowLengths[kind], deposit = kind === 1, body = data.slice(8, 8 + len);
  check(
    len && (0, import_neurai_create_transaction.computeTxid)(raw) === txid && data.length === 8 + len + (deposit ? 0 : 8) && data[2] + 256 * data[3] === data.length - 4 && tx.locktime === 0 && !tx.vrefin.length && tx.outputs.length === (kind === 3 ? 2 : 1),
    "Invalid Seldon transaction"
  );
  let context;
  if (deposit) {
    let input = tx.inputs[0];
    check(
      tx.version === 2 && tx.inputs.length === 1 && input.sequence === 4294967295 && out.valueSats === word(body.subarray(1)),
      "Invalid deposit"
    );
    let previous = await rpc("getrawtransaction", [input.txid, !1]), coin = funding(previous, input.vout, input.txid);
    check(coin.value >= out.valueSats, "Invalid funding amount"), context = join(coin.descriptor, Uint8Array.of(coin.lock.length), coin.lock);
  } else {
    if (check(
      tx.version === version && !tx.inputs.length && out.valueSats === 0n,
      "Invalid private spend"
    ), kind === 3) {
      let payout = tx.outputs[1];
      check(
        payout.valueSats === word(body.subarray(1)) && hex((0, import_sha22.sha256)(script(payout.scriptPubKeyHex))) === hex(body.subarray(73, 105)),
        "Invalid payout"
      );
    }
    context = data.subarray(-8);
  }
  return { body, frame: join(hash(txid), le(len, 2), body, context) };
}
function encode(row, amount, fee, input, payout) {
  check(row.length > 0 && rowLengths[row[0]] === row.length, "No suitable notes for this payment");
  let data = join(marker, row, input ? empty : le(fee, 8)), outputs = [
    {
      valueSats: input ? amount : 0n,
      scriptPubKeyHex: hex(join(Uint8Array.of(106, 77), le(data.length, 2), data))
    }
  ];
  return payout && outputs.push({ valueSats: amount, scriptPubKeyHex: payout }), (0, import_neurai_create_transaction.serializeTransaction)({
    version: input ? 2 : version,
    inputs: input ? [input] : [],
    outputs,
    vrefin: [],
    locktime: 0
  });
}
async function instantiate(wasm) {
  let code = new Uint8Array(wasm).slice();
  check(hex((0, import_sha22.sha256)(code)) === wasmDigest, "Unexpected Seldon WASM binary"), check(globalThis.crypto?.getRandomValues, "Web Crypto is required");
  let { instance } = await WebAssembly.instantiate(code, {
    env: {
      random_bytes(ptr, len) {
        let view = new Uint8Array(instance.exports.memory.buffer, ptr, len);
        for (let i = 0; i < len; i += 65536)
          globalThis.crypto.getRandomValues(view.subarray(i, i + 65536));
      }
    }
  }), { buffer, run, memory } = instance.exports, alive = !0, close = () => {
    alive = !1, new Uint8Array(memory.buffer).fill(0);
  };
  function call(op, index = 0, input = empty) {
    check(alive, "Closed Seldon wallet"), check(input.length <= 2097152, "Seldon input exceeds page size");
    let ptr = buffer();
    new Uint8Array(memory.buffer, ptr, input.length).set(input);
    let len;
    try {
      len = run(op, index, input.length);
    } catch (e) {
      throw close(), e;
    }
    check(len >= 0, "Seldon operation failed (" + op + ")");
    let output = new Uint8Array(memory.buffer, ptr, len), result = output.slice();
    return output.fill(0), result;
  }
  return check(text(call(0)) === PROFILE, "Unexpected Seldon verifier"), { call, close };
}
async function createLocalWallet({
  wasm,
  seed,
  genesis = TESTNET,
  activationHeight = 10,
  accounts = 1
}) {
  check(seed instanceof Uint8Array && seed.length === 64, "Expected 64-byte BIP39 seed"), check(
    uint(accounts, 64) > 0 && uint(activationHeight, 2147483647) > 0,
    "Invalid account count or height"
  );
  let scope = join(hash(network(genesis)), le(activationHeight), bytes(PROFILE)), secret = new Uint8Array(seed), { call, close } = await instantiate(wasm).catch((error) => {
    throw secret.fill(0), error;
  }), records = /* @__PURE__ */ new Map(), busy = !1, tip = null, spends = /* @__PURE__ */ new Set(), pending = !1, closed = !1, index = (n) => uint(n, accounts - 1);
  function key(full, n) {
    let payload = join(scope, secret, le(index(n)));
    try {
      return call(full ? 11 : 10, 0, payload);
    } finally {
      payload.fill(0);
    }
  }
  function withKey(full, n, op, extra = empty) {
    let k = key(full, n), input = join(scope, k, extra);
    try {
      return call(op, 0, input);
    } finally {
      input.fill(0), k.fill(0);
    }
  }
  function exportKey(full, n) {
    let k = key(full, n);
    try {
      return (full ? "xsaudit1" : "xsview1") + hex(k);
    } finally {
      k.fill(0);
    }
  }
  function ready() {
    check(tip && !busy, "Sync the wallet before use");
  }
  function confirmed(txid) {
    ready();
    let payment = records.get(txid);
    return check(payment, "Payment missing from confirmed branch"), payment;
  }
  async function sync(rpc) {
    check(!closed, "Closed Seldon wallet"), check(!busy, "Wallet scan already running");
    let missing = new Set(spends);
    busy = !0, tip = null, records.clear();
    try {
      let advance2 = function(end, last) {
        if (end < next) {
          check(end === next - 1 && last === parent, "Seldon page does not connect");
          return;
        }
        call(16, end, join(le(next), hash(parent), hash(last))), parent = last, next = end + 1;
      }, counts2 = function(state) {
        let totals = call(17);
        check(
          word(totals) === BigInt(uint(state.leaves, 2 ** 32)) && word(totals.subarray(8)) === BigInt(uint(state.spent, 2 ** 32)),
          "Incomplete Seldon history"
        );
      };
      var advance = advance2, counts = counts2;
      let { activation, pool } = await nodeState(rpc, genesis);
      check(
        activation.activation_height === activationHeight && activation.active_for_next_block && uint(pool.height, 2147483647) >= activationHeight - 1,
        "Wrong activation height or tip"
      );
      let parent = await rpc("getblockhash", [activationHeight - 1]), init = join(scope, secret, hash(parent));
      try {
        call(3, accounts, init);
      } finally {
        init.fill(0);
      }
      let next = activationHeight;
      async function apply(block, compact) {
        let { height: h, hash: id } = block;
        check(h === next && block.previousblockhash === parent, "Chain changed during scan");
        let frame = [le(h), hash(parent), hash(id)];
        for (let tx of block.tx) {
          let a = await action(tx.hex, tx.txid, rpc);
          check(!compact || a, "Unexpected transaction in Seldon page"), a && (missing.delete(tx.txid), frame.push(a.frame), [2, 4, 5].includes(a.body[0]) && records.set(tx.txid, { height: h, blockhash: id, body: a.body }));
        }
        call(4, 0, join(...frame)), parent = id, next++;
      }
      if (pool.leaves === 0 && pool.spent === 0)
        advance2(pool.height, pool.blockhash);
      else if (pool.updates_max_blocks !== void 0) {
        let size = Math.min(4096, uint(pool.updates_max_blocks));
        for (check(size > 0, "Invalid Seldon range limit"); next <= pool.height; ) {
          let end = Math.min(next + size - 1, pool.height), page = await rpc("getseldonupdates", [next, end]);
          check(
            page?.format === "seldon-updates-v1" && page.genesis === genesis && page.profile === PROFILE && page.activation_height === activationHeight && page.startheight === next && page.previousblockhash === parent && uint(page.endheight, end) >= next && Array.isArray(page.blocks) && page.blocks.length <= page.endheight - next + 1,
            "Invalid Seldon page or branch"
          );
          for (let block of page.blocks)
            check(
              uint(block.height, page.endheight) >= next && Array.isArray(block.tx) && block.tx.length > 0 && block.tx.length <= 256,
              "Invalid Seldon block order or action count"
            ), advance2(block.height - 1, block.previousblockhash), await apply(block, !0);
          advance2(page.endheight, page.blockhash), counts2(page);
        }
        counts2(pool);
      } else {
        let successor;
        for (; next <= pool.height; ) {
          let id = successor ?? await rpc("getblockhash", [next]);
          hash(id);
          let block = await rpc("getblock", [id, 2]);
          check(block.hash === id, "Chain changed during scan"), await apply(block, !1), successor = block.nextblockhash;
        }
      }
      return check(
        parent === pool.blockhash && await rpc("getbestblockhash", []) === parent,
        "Chain changed during scan"
      ), call(5, pool.height, hash(parent)), tip = { height: pool.height, blockhash: parent }, pending = missing.size > 0, { ...tip };
    } catch (e) {
      throw records.clear(), closed || call(1), e;
    } finally {
      busy = !1;
    }
  }
  function spend(kind, amount, fee, to, n) {
    ready(), check(!pending, "Reconcile the previous spend before spending again");
    let [net, price] = terms(amount, fee), dest = kind === 2 ? ascii(to) : script(to);
    kind === 2 && call(2, 0, join(scope.subarray(0, 32), dest));
    let row = call(
      8,
      index(n),
      join(Uint8Array.of(kind), new Uint8Array(36), le(price, 8), le(net, 8), dest)
    ), raw = encode(row, net, price, null, kind === 3 ? to : null);
    return spends.add((0, import_neurai_create_transaction.computeTxid)(raw)), pending = !0, raw;
  }
  return Object.freeze({
    address: (n = 0) => text(withKey(!1, n, 12)),
    exportViewKey: (n = 0) => exportKey(!1, n),
    exportAuditKey: (n = 0) => exportKey(!0, n),
    sync,
    balance(n) {
      return ready(), JSON.parse(text(call(6, n === void 0 ? 4294967295 : index(n))));
    },
    transactions(skip = 0) {
      return ready(), JSON.parse(text(call(7, uint(skip))));
    },
    prepareDeposit(previousTx, vout, amount, fee, n = 0) {
      ready();
      let [net, price] = terms(amount, fee), coin = funding(previousTx, vout);
      check(coin.value === net + price, "Incorrect funding amount");
      let row = call(8, index(n), join(Uint8Array.of(1), coin.descriptor, le(net, 8), coin.lock));
      return encode(row, net, price, {
        txid: (0, import_neurai_create_transaction.computeTxid)(previousTx),
        vout,
        scriptSigHex: "",
        sequence: 4294967295
      });
    },
    send: (amount, fee, address, n = 0) => spend(2, amount, fee, address, n),
    withdraw: (amount, fee, payoutScriptHex, n = 0) => spend(3, amount, fee, payoutScriptHex, n),
    paymentProof(txid, n = 0) {
      let { body, height, blockhash } = confirmed(txid), data = withKey(!0, n, 14, body);
      try {
        return {
          txid,
          height,
          blockhash,
          genesis,
          profile: PROFILE,
          amount: String(word(data)),
          destination: text(data.subarray(8, -32)),
          proof: hex(data.subarray(-32))
        };
      } finally {
        data.fill(0);
      }
    },
    verifyPayment(txid, height, to, amount, proof) {
      let payment = confirmed(txid);
      if (payment.height !== height || !/^[0-9a-f]{64}$/.test(proof)) return !1;
      try {
        return word(call(15, 0, join(scope, ascii(to), bytes(proof), payment.body))) === units(amount);
      } catch {
        return !1;
      }
    },
    close() {
      closed = !0, secret.fill(0), spends.clear(), records.clear(), tip = null, close();
    }
  });
}
