import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import {
  parseTransaction,
  serializeTransaction,
  computeTxid,
} from '@neuraiproject/neurai-create-transaction'
import {
  createLocalWallet,
  createSeldonClient,
  isSeldonAddress,
  PROFILE,
  TESTNET,
} from '../dist/index.js'

const wasm = readFileSync(
  createRequire(import.meta.url).resolve('@neuraiproject/neurai-privacy/seldon.wasm'),
)
const seed = new Uint8Array(64).fill(22)
const fee = 10000000
const record = (hex) => ({ hex, txid: computeTxid(hex) })
const funding = (scriptPubKeyHex) =>
  serializeTransaction({
    version: 2,
    inputs: [{ txid: '22'.repeat(32), vout: 1, sequence: 0xffffffff, scriptSigHex: '' }],
    outputs: [{ valueSats: 110000000n, scriptPubKeyHex }],
    vrefin: [],
    locktime: 0,
  })

test('rejects invalid wallet configuration before loading the prover', async () => {
  await assert.rejects(createLocalWallet({ seed, wasm, accounts: 65 }))
  await assert.rejects(createLocalWallet({ seed, wasm: wasm.subarray(0, 200) }))
  await assert.rejects(createLocalWallet({ seed: seed.subarray(0, 16), wasm }))
})
test('local proofs, independent receipt checks and a rollback', { timeout: 180000 }, async () => {
  const wallet = await createLocalWallet({ seed, wasm, accounts: 2 })
  const address = wallet.address()
  const other = wallet.address(1)
  assert.notEqual(address, other)
  assert.equal(address.length, 2596)
  assert.match(address, /^xsel534c4131/)
  assert(isSeldonAddress(address))
  assert(!isSeldonAddress(address, 'ff'.repeat(32)))
  assert(!isSeldonAddress(address.toUpperCase()))
  assert(!isSeldonAddress(address.slice(0, -1) + (address.endsWith('0') ? '1' : '0')))
  assert.throws(() => wallet.address(2))
  assert.throws(() => wallet.balance())
  const lock = '5320' + '12'.repeat(32)
  const prev = funding(lock)
  const chain = []
  const blockHash = (h) => h.toString(16).padStart(64, '0')
  const add = (hex) => chain.push(record(hex))
  let fork = false
  const rpc = async (method, args) => {
    const tip = chain.length + 9
    switch (method) {
      case 'getblockchaininfo':
        return {
          chain: 'test',
          seldon: { activation_height: 10, active_at_tip: tip >= 10, active_for_next_block: true },
        }
      case 'getseldonstate':
        return {
          profile: PROFILE,
          protocol: 'Seldon',
          version: 1,
          height: tip,
          active: tip >= 10,
          blockhash: blockHash(tip),
        }
      case 'getblockhash':
        return args[0] === 0 ? TESTNET : blockHash(args[0])
      case 'getblock': {
        const height = parseInt(args[0], 16)
        return {
          hash: args[0],
          height,
          previousblockhash: blockHash(height - 1),
          tx: [chain[height - 10]],
        }
      }
      case 'getrawtransaction':
        assert.equal(args[0], computeTxid(prev))
        return prev
      case 'getbestblockhash':
        return blockHash(fork ? 99 : tip)
      default:
        throw Error('unexpected RPC ' + method)
    }
  }
  await wallet.sync(rpc)
  assert.throws(() =>
    wallet.prepareDeposit(funding('76a914' + '12'.repeat(20) + '88ac'), 0, 100000000, fee),
  )
  assert.throws(() => wallet.prepareDeposit(prev, 0, 1, fee))
  const dep = wallet.prepareDeposit(prev, 0, 100000000, fee)
  add(dep)
  await wallet.sync(rpc)
  assert.equal(wallet.balance().confirmed, '100000000')
  const tampered = parseTransaction(dep)
  const carrier = tampered.outputs[0]
  carrier.scriptPubKeyHex =
    carrier.scriptPubKeyHex.slice(0, 200) + 'ff00' + carrier.scriptPubKeyHex.slice(204)
  chain[0] = record(serializeTransaction(tampered))
  await assert.rejects(wallet.sync(rpc))
  assert.throws(() => wallet.balance())
  chain[0] = record(dep)
  await wallet.sync(rpc)
  assert.throws(() => wallet.send(30000000, fee, address + 'a'))
  const first = wallet.send(30000000, fee, address)
  assert.throws(() => wallet.send(30000000, fee, address), /Reconcile/)
  await wallet.sync(rpc)
  assert.throws(() => wallet.send(30000000, fee, address), /Reconcile/)
  add(first)
  assert.throws(() => wallet.send(30000000, fee, address))
  await wallet.sync(rpc)
  const id = chain.at(-1).txid
  const p = wallet.paymentProof(id)
  assert.equal(p.amount, '30000000')
  assert(wallet.verifyPayment(id, 11, address, 30000000, p.proof))
  assert(!wallet.verifyPayment(id, 11, other, 30000000, p.proof))
  assert(!wallet.verifyPayment(id, 11, address, 30000001, p.proof))
  assert(!wallet.verifyPayment(id, 11, address, 30000000, '00'.repeat(32)))
  assert.throws(() => wallet.paymentProof(id, 1))
  assert.equal(wallet.balance(0).confirmed, '90000000')
  assert.equal(wallet.transactions().length, 3)
  // Identical public actions separated by a long inactive span and a page
  // boundary. A short page must be resumed at its actual end, not the limit.
  const ranges = []
  const sparse = async (m, args) => {
    if (m === 'getseldonstate')
      return {
        ...(await rpc(m, args)),
        height: 150000,
        blockhash: blockHash(150000),
        leaves: 3,
        spent: 1,
        updates_max_blocks: 4096,
      }
    if (m === 'getbestblockhash') return blockHash(150000)
    if (m === 'getseldonupdates') {
      const [start, requested] = args
      const end = start === 10 ? 23 : requested
      ranges.push([start, end])
      const blocks = []
      for (const [i, height] of [23, 5340].entries()) {
        if (height >= start && height <= end)
          blocks.push({
            height,
            hash: blockHash(height),
            previousblockhash: blockHash(height - 1),
            tx: [chain[i]],
          })
      }
      return {
        format: 'seldon-updates-v1',
        genesis: TESTNET,
        profile: PROFILE,
        activation_height: 10,
        startheight: start,
        endheight: end,
        previousblockhash: blockHash(start - 1),
        blockhash: blockHash(end),
        leaves: end < 5340 ? 1 : 3,
        spent: end < 5340 ? 0 : 1,
        blocks,
      }
    }
    assert.notEqual(m, 'getblock')
    return rpc(m, args)
  }
  await wallet.sync(sparse)
  assert.equal(wallet.balance().confirmed, '90000000')
  assert.equal(wallet.transactions().length, 3)
  assert.equal(wallet.paymentProof(id).height, 5340)
  assert.equal(ranges.length, 38)
  assert.equal(ranges[1][0], 24)
  for (const bad of [
    { blocks: [] },
    { previousblockhash: blockHash(6) },
    { endheight: 9 },
    { profile: 'aa'.repeat(32) },
    { genesis: blockHash(0) },
    { spent: 1 },
  ]) {
    await assert.rejects(
      wallet.sync(async (m, a) => {
        const page = await sparse(m, a)
        return m === 'getseldonupdates' ? { ...page, ...bad } : page
      }),
    )
    assert.throws(() => wallet.balance())
  }
  await wallet.sync(rpc)
  add(wallet.send(80000000, fee, address))
  await wallet.sync(rpc)
  add(wallet.send(70000000, fee, other))
  await wallet.sync(rpc)
  assert.equal(wallet.balance(1).confirmed, '70000000')
  assert.throws(() => wallet.withdraw(60000000, fee, '76a914' + '12'.repeat(20) + '88ac', 1))
  add(wallet.withdraw(60000000, fee, lock, 1))
  await wallet.sync(rpc)
  assert.equal(wallet.balance().confirmed, '0')
  chain.pop()
  fork = true
  await assert.rejects(wallet.sync(rpc))
  assert.throws(() => wallet.balance())
  fork = false
  await wallet.sync(rpc)
  assert.equal(wallet.balance(1).confirmed, '70000000')

  assert.throws(() => wallet.withdraw(60000000, fee, lock, 1), /Reconcile/)

  // Reader credentials may only travel to the explicitly selected reader.
  const key = wallet.exportAuditKey()
  assert.match(wallet.exportViewKey(), /^xsview1[0-9a-f]{346}$/)
  assert.match(key, /^xsaudit1[0-9a-f]{410}$/)
  let forgotten = false
  const client = createSeldonClient(async (m, a) => {
    if (m === 'importprivateviewkey') {
      assert(a[0] === key && a[1] === address)
      return { address, access: 'audit', handle: id }
    }
    if (m === 'forgetprivateviewkey') {
      forgotten = true
      return true
    }
    return rpc(m, a)
  })
  await assert.rejects(
    client.withReadKey(key, address, async () => {
      throw Error('interrupted')
    }),
    /interrupted/,
  )
  assert(forgotten)
  wallet.close()
  assert.throws(() => wallet.address())
  await assert.rejects(wallet.sync(rpc), /Closed/)
})

test('empty history is constant time and old nodes can follow nextblockhash', async () => {
  const wallet = await createLocalWallet({ seed, wasm })
  const hash = (n) => n.toString(16).padStart(64, '0')
  const calls = []
  let empty = true
  const rpc = async (method, args) => {
    const height = empty ? 150000 : 12
    calls.push([method, args])
    if (method === 'getblockchaininfo')
      return {
        chain: 'test',
        seldon: { activation_height: 10, active_for_next_block: true, active_at_tip: true },
      }
    if (method === 'getblockhash') return args[0] === 0 ? TESTNET : hash(args[0])
    if (method === 'getseldonstate')
      return {
        protocol: 'Seldon',
        profile: PROFILE,
        active: true,
        version: 1,
        height,
        blockhash: hash(height),
        ...(empty ? { leaves: 0, spent: 0 } : {}),
      }
    if (method === 'getbestblockhash') return hash(height)
    if (method === 'getblock') {
      const h = parseInt(args[0], 16)
      return {
        height: h,
        hash: hash(h),
        previousblockhash: hash(h - 1),
        nextblockhash: hash(h + 1),
        tx: [],
      }
    }
    throw Error('unexpected RPC ' + method)
  }
  assert.equal((await wallet.sync(rpc)).height, 150000)
  assert.equal(calls.length, 5)
  empty = false
  calls.length = 0
  assert.equal((await wallet.sync(rpc)).height, 12)
  assert.deepEqual(
    calls.filter(([m]) => m === 'getblockhash').map(([, a]) => a[0]),
    [0, 9, 10],
  )
  wallet.close()
})
