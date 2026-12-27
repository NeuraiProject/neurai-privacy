import {
  parseTransaction,
  serializeTransaction,
  computeTxid,
} from '@neuraiproject/neurai-create-transaction'
import { sha256 } from '@noble/hashes/sha2.js'
import {
  PROFILE,
  TESTNET,
  ascii,
  bytes,
  check,
  hash,
  hex,
  join,
  le,
  network,
  nodeState,
  script,
  terms,
  text,
  uint,
  units,
} from './protocol.js'
import { wasmDigest } from './wasm-digest.js'

const empty = new Uint8Array()
const marker = ascii('SLD1')
const version = 0x31444c53
const rowLengths = [0, 3598, 5230, 2761, 6419, 5262]
const word = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength).getBigUint64(0, true)

function funding(previousTx, vout, txid = computeTxid(previousTx)) {
  check(computeTxid(previousTx) === txid, 'Wrong funding transaction')
  const coin = parseTransaction(previousTx).outputs[uint(vout, 0xfffffffe)]
  check(coin, 'Missing funding output')
  const lock = script(coin.scriptPubKeyHex)
  return {
    lock,
    value: coin.valueSats,
    descriptor: join(hash(txid), le(vout), le(coin.valueSats, 8)),
  }
}

// Only Seldon actions from a trusted node's active branch enter the local
// scanner. Verify the raw transaction, fee suffix, deposit input or payout.
async function action(raw, txid, rpc) {
  check(typeof raw === 'string', 'Missing raw transaction')
  if (!raw.includes('534c4431')) return
  const tx = parseTransaction(raw)
  const out = tx.outputs[0]
  if (!out || !/^6a4d....534c4431/.test(out.scriptPubKeyHex)) return
  const data = bytes(out.scriptPubKeyHex)
  const kind = data[8]
  const len = rowLengths[kind]
  const deposit = kind === 1
  const body = data.slice(8, 8 + len)
  check(
    len &&
      computeTxid(raw) === txid &&
      data.length === 8 + len + (deposit ? 0 : 8) &&
      data[2] + 256 * data[3] === data.length - 4 &&
      tx.locktime === 0 &&
      !tx.vrefin.length &&
      tx.outputs.length === (kind === 3 ? 2 : 1),
    'Invalid Seldon transaction',
  )
  let context
  if (deposit) {
    const input = tx.inputs[0]
    check(
      tx.version === 2 &&
        tx.inputs.length === 1 &&
        input.sequence === 0xffffffff &&
        out.valueSats === word(body.subarray(1)),
      'Invalid deposit',
    )
    const previous = await rpc('getrawtransaction', [input.txid, false])
    const coin = funding(previous, input.vout, input.txid)
    check(coin.value >= out.valueSats, 'Invalid funding amount')
    context = join(coin.descriptor, Uint8Array.of(coin.lock.length), coin.lock)
  } else {
    check(
      tx.version === version && !tx.inputs.length && out.valueSats === 0n,
      'Invalid private spend',
    )
    if (kind === 3) {
      const payout = tx.outputs[1]
      check(
        payout.valueSats === word(body.subarray(1)) &&
          hex(sha256(script(payout.scriptPubKeyHex))) === hex(body.subarray(73, 105)),
        'Invalid payout',
      )
    }
    context = data.subarray(-8)
  }
  return { body, frame: join(hash(txid), le(len, 2), body, context) }
}

function encode(row, amount, fee, input, payout) {
  check(row.length > 0 && rowLengths[row[0]] === row.length, 'No suitable notes for this payment')
  const data = join(marker, row, input ? empty : le(fee, 8))
  const outputs = [
    {
      valueSats: input ? amount : 0n,
      scriptPubKeyHex: hex(join(Uint8Array.of(0x6a, 0x4d), le(data.length, 2), data)),
    },
  ]
  if (payout) outputs.push({ valueSats: amount, scriptPubKeyHex: payout })
  return serializeTransaction({
    version: input ? 2 : version,
    inputs: input ? [input] : [],
    outputs,
    vrefin: [],
    locktime: 0,
  })
}

async function instantiate(wasm) {
  const code = new Uint8Array(wasm).slice()
  check(hex(sha256(code)) === wasmDigest, 'Unexpected Seldon WASM binary')
  check(globalThis.crypto?.getRandomValues, 'Web Crypto is required')
  const { instance } = await WebAssembly.instantiate(code, {
    env: {
      random_bytes(ptr, len) {
        const view = new Uint8Array(instance.exports.memory.buffer, ptr, len)
        for (let i = 0; i < len; i += 65536)
          globalThis.crypto.getRandomValues(view.subarray(i, i + 65536))
      },
    },
  })
  const { buffer, run, memory } = instance.exports
  let alive = true
  const close = () => {
    alive = false
    new Uint8Array(memory.buffer).fill(0)
  }
  function call(op, index = 0, input = empty) {
    check(alive, 'Closed Seldon wallet')
    check(input.length <= 2097152, 'Seldon input exceeds page size')
    const ptr = buffer()
    new Uint8Array(memory.buffer, ptr, input.length).set(input)
    let len
    try {
      len = run(op, index, input.length)
    } catch (e) {
      close()
      throw e
    }
    check(len >= 0, 'Seldon operation failed (' + op + ')')
    const output = new Uint8Array(memory.buffer, ptr, len)
    const result = output.slice()
    output.fill(0)
    return result
  }
  check(text(call(0)) === PROFILE, 'Unexpected Seldon verifier')
  return { call, close }
}

// Each wallet owns its WebAssembly memory. The seed and derived keys never
// appear in a chain RPC. Run this API in a dedicated worker to avoid blocking UI.
export async function createLocalWallet({
  wasm,
  seed,
  genesis = TESTNET,
  activationHeight = 10,
  accounts = 1,
}) {
  check(seed instanceof Uint8Array && seed.length === 64, 'Expected 64-byte BIP39 seed')
  check(
    uint(accounts, 64) > 0 && uint(activationHeight, 0x7fffffff) > 0,
    'Invalid account count or height',
  )
  const scope = join(hash(network(genesis)), le(activationHeight), bytes(PROFILE))
  const secret = new Uint8Array(seed)
  const { call, close } = await instantiate(wasm).catch((error) => {
    secret.fill(0)
    throw error
  })
  const records = new Map()
  let busy = false
  let tip = null
  // Track all spends prepared in this session. A reorg can remove a spend
  // which was already confirmed at the previous tip.
  const spends = new Set()
  let pending = false
  let closed = false

  const index = (n) => uint(n, accounts - 1)
  function key(full, n) {
    const payload = join(scope, secret, le(index(n)))
    try {
      return call(full ? 11 : 10, 0, payload)
    } finally {
      payload.fill(0)
    }
  }
  function withKey(full, n, op, extra = empty) {
    const k = key(full, n)
    const input = join(scope, k, extra)
    try {
      return call(op, 0, input)
    } finally {
      input.fill(0)
      k.fill(0)
    }
  }
  function exportKey(full, n) {
    const k = key(full, n)
    try {
      return (full ? 'xsaudit1' : 'xsview1') + hex(k)
    } finally {
      k.fill(0)
    }
  }
  function ready() {
    check(tip && !busy, 'Sync the wallet before use')
  }
  function confirmed(txid) {
    ready()
    const payment = records.get(txid)
    check(payment, 'Payment missing from confirmed branch')
    return payment
  }
  async function sync(rpc) {
    check(!closed, 'Closed Seldon wallet')
    check(!busy, 'Wallet scan already running')
    const missing = new Set(spends)
    busy = true
    tip = null
    records.clear()
    try {
      const { activation, pool } = await nodeState(rpc, genesis)
      check(
        activation.activation_height === activationHeight &&
          activation.active_for_next_block &&
          uint(pool.height, 0x7fffffff) >= activationHeight - 1,
        'Wrong activation height or tip',
      )
      let parent = await rpc('getblockhash', [activationHeight - 1])
      const init = join(scope, secret, hash(parent))
      try {
        call(3, accounts, init)
      } finally {
        init.fill(0)
      }
      let next = activationHeight
      // Only a trusted node's cumulative public counters can establish an empty
      // range. Balances alone cannot distinguish an empty pool from a spent one.
      function advance(end, last) {
        if (end < next) {
          check(end === next - 1 && last === parent, 'Seldon page does not connect')
          return
        }
        call(16, end, join(le(next), hash(parent), hash(last)))
        parent = last
        next = end + 1
      }
      function counts(state) {
        const totals = call(17)
        check(
          word(totals) === BigInt(uint(state.leaves, 2 ** 32)) &&
            word(totals.subarray(8)) === BigInt(uint(state.spent, 2 ** 32)),
          'Incomplete Seldon history',
        )
      }
      async function apply(block, compact) {
        const { height: h, hash: id } = block
        check(h === next && block.previousblockhash === parent, 'Chain changed during scan')
        const frame = [le(h), hash(parent), hash(id)]
        for (const tx of block.tx) {
          const a = await action(tx.hex, tx.txid, rpc)
          check(!compact || a, 'Unexpected transaction in Seldon page')
          if (!a) continue
          missing.delete(tx.txid)
          frame.push(a.frame)
          if ([2, 4, 5].includes(a.body[0]))
            records.set(tx.txid, { height: h, blockhash: id, body: a.body })
        }
        call(4, 0, join(...frame))
        parent = id
        next++
      }
      if (pool.leaves === 0 && pool.spent === 0) {
        advance(pool.height, pool.blockhash)
      } else if (pool.updates_max_blocks !== undefined) {
        const size = Math.min(4096, uint(pool.updates_max_blocks))
        check(size > 0, 'Invalid Seldon range limit')
        while (next <= pool.height) {
          const end = Math.min(next + size - 1, pool.height)
          const page = await rpc('getseldonupdates', [next, end])
          check(
            page?.format === 'seldon-updates-v1' &&
              page.genesis === genesis &&
              page.profile === PROFILE &&
              page.activation_height === activationHeight &&
              page.startheight === next &&
              page.previousblockhash === parent &&
              uint(page.endheight, end) >= next &&
              Array.isArray(page.blocks) &&
              page.blocks.length <= page.endheight - next + 1,
            'Invalid Seldon page or branch',
          )
          for (const block of page.blocks) {
            check(
              uint(block.height, page.endheight) >= next &&
                Array.isArray(block.tx) &&
                block.tx.length > 0 &&
                block.tx.length <= 256,
              'Invalid Seldon block order or action count',
            )
            advance(block.height - 1, block.previousblockhash)
            await apply(block, true)
          }
          advance(page.endheight, page.blockhash)
          counts(page)
        }
        counts(pool)
      } else {
        // Older nodes have no compact endpoint. Follow the active successor
        // when available, retaining the parent and final tip checks.
        let successor
        while (next <= pool.height) {
          const id = successor ?? (await rpc('getblockhash', [next]))
          hash(id)
          const block = await rpc('getblock', [id, 2])
          check(block.hash === id, 'Chain changed during scan')
          await apply(block, false)
          successor = block.nextblockhash
        }
      }
      check(
        parent === pool.blockhash && (await rpc('getbestblockhash', [])) === parent,
        'Chain changed during scan',
      )
      call(5, pool.height, hash(parent))
      tip = { height: pool.height, blockhash: parent }
      pending = missing.size > 0
      return { ...tip }
    } catch (e) {
      records.clear()
      if (!closed) call(1)
      throw e
    } finally {
      busy = false
    }
  }
  function spend(kind, amount, fee, to, n) {
    ready()
    check(!pending, 'Reconcile the previous spend before spending again')
    const [net, price] = terms(amount, fee)
    const dest = kind === 2 ? ascii(to) : script(to)
    if (kind === 2) call(2, 0, join(scope.subarray(0, 32), dest))
    const row = call(
      8,
      index(n),
      join(Uint8Array.of(kind), new Uint8Array(36), le(price, 8), le(net, 8), dest),
    )
    const raw = encode(row, net, price, null, kind === 3 ? to : null)
    spends.add(computeTxid(raw))
    pending = true
    return raw
  }
  return Object.freeze({
    address: (n = 0) => text(withKey(false, n, 12)),
    exportViewKey: (n = 0) => exportKey(false, n),
    exportAuditKey: (n = 0) => exportKey(true, n),
    sync,
    balance(n) {
      ready()
      return JSON.parse(text(call(6, n === undefined ? 0xffffffff : index(n))))
    },
    transactions(skip = 0) {
      ready()
      return JSON.parse(text(call(7, uint(skip))))
    },
    prepareDeposit(previousTx, vout, amount, fee, n = 0) {
      ready()
      const [net, price] = terms(amount, fee)
      const coin = funding(previousTx, vout)
      check(coin.value === net + price, 'Incorrect funding amount')
      const row = call(8, index(n), join(Uint8Array.of(1), coin.descriptor, le(net, 8), coin.lock))
      return encode(row, net, price, {
        txid: computeTxid(previousTx),
        vout,
        scriptSigHex: '',
        sequence: 0xffffffff,
      })
    },
    send: (amount, fee, address, n = 0) => spend(2, amount, fee, address, n),
    withdraw: (amount, fee, payoutScriptHex, n = 0) => spend(3, amount, fee, payoutScriptHex, n),
    paymentProof(txid, n = 0) {
      const { body, height, blockhash } = confirmed(txid)
      const data = withKey(true, n, 14, body)
      try {
        return {
          txid,
          height,
          blockhash,
          genesis,
          profile: PROFILE,
          amount: String(word(data)),
          destination: text(data.subarray(8, -32)),
          proof: hex(data.subarray(-32)),
        }
      } finally {
        data.fill(0)
      }
    },
    verifyPayment(txid, height, to, amount, proof) {
      const payment = confirmed(txid)
      if (payment.height !== height || !/^[0-9a-f]{64}$/.test(proof)) return false
      try {
        return (
          word(call(15, 0, join(scope, ascii(to), bytes(proof), payment.body))) === units(amount)
        )
      } catch {
        return false
      }
    },
    close() {
      closed = true
      secret.fill(0)
      spends.clear()
      records.clear()
      tip = null
      close()
    },
  })
}
