import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSeldonClient, PROFILE, TESTNET } from '../dist/index.js'

const id = '0b'.repeat(32)
const fee = 10000000
function transport(options = {}) {
  const calls = []
  const rpc = async (method, args) => {
    if (method === 'getblockchaininfo')
      return {
        chain: 'test',
        seldon: {
          activation_height: 10,
          active_at_tip: false,
          active_for_next_block: options.active ?? true,
        },
      }
    if (method === 'getblockhash') return options.genesis || TESTNET
    if (method === 'getseldonstate')
      return {
        protocol: 'Seldon',
        version: 1,
        height: 9000,
        active: 0,
        profile: options.profile || PROFILE,
      }
    calls.push([method, args])
    return id
  }
  return { client: createSeldonClient(rpc), calls }
}
test('exact deposit requests distinguish preparation and submission', async () => {
  const { client, calls } = transport()
  const amount = 9007199254740993n
  await client.prepareDeposit(id, 1, amount, fee, 63)
  await client.deposit(id, 1, amount, fee, 63)
  assert.deepEqual(
    calls,
    ['prepareprivatedeposit', 'privatedeposit'].map((m) => [
      m,
      [id, 1, String(amount), String(fee), 63],
    ]),
  )
  assert.throws(() => client.deposit(id, 0, Number(amount), fee))
  assert.throws(() => client.deposit(id, 0, 1n, 123))
  assert.throws(() => client.balance(64))
  assert.throws(() => client.send(1, fee, 'invalid'))
  assert.throws(() => client.report(id, 100, 99))
  assert.equal(calls.length, 2)
})
test('network, verifier and activation mismatches stop payment RPCs', async () => {
  for (const opt of [{ genesis: id }, { profile: id }, { active: false }]) {
    const { client, calls } = transport(opt)
    await assert.rejects(client.deposit(id, 0, 1, fee))
    assert.deepEqual(calls, [])
  }
})
test('normalizes numeric status flags without accepting arbitrary values', async () => {
  const { activation, pool } = await transport({ active: 1 }).client.status()
  assert.equal(activation.active_for_next_block, true)
  assert.equal(pool.active, false)
  await assert.rejects(transport({ active: 'false' }).client.status(), /flag/)
})
test('both account key types, audit queries and wallet history use distinct methods', async () => {
  const { client, calls } = transport()
  await client.exportViewKey(1)
  await client.exportAuditKey(1)
  await client.scan(id, 10)
  await client.report(id, 10, 20)
  await client.paymentProof(id, 15, 1)
  await client.transactions(100, 5)
  await client.forget(id)
  assert.deepEqual(calls, [
    ['exportprivateviewkey', [1]],
    ['exportprivateauditkey', [1]],
    ['scanprivateaudit', [id, 10]],
    ['exportprivateauditreport', [id, 10, 20]],
    ['getprivatepaymentproof', [id, 15, 1]],
    ['listprivatetransactions', [100, 5]],
    ['forgetprivateviewkey', [id]],
  ])
})

test('updates only request a bounded public height interval', async () => {
  const { client, calls } = transport()
  await client.updates(10, 4105)
  await assert.rejects(client.updates(10, 4106))
  await assert.rejects(client.updates(9, 10))
  await assert.rejects(client.updates(10, 9))
  assert.deepEqual(calls, [['getseldonupdates', [10, 4105]]])
})
