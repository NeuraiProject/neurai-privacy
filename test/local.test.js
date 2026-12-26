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
