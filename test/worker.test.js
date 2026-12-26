import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { isSeldonAddress, PROFILE, TESTNET } from '../dist/index.js'

// Run the actual standalone browser bundle with a small message port fixture.
test('dedicated worker keeps signing material local and handles chain replies', async (t) => {
  const wasm = readFileSync(
    createRequire(import.meta.url).resolve('@neuraiproject/neurai-privacy/seldon.wasm'),
  )
  const seed = new Uint8Array(64).fill(44)
  const tip = '09'.repeat(32)
  const chain = {
    getblockchaininfo: {
      chain: 'test',
      seldon: { activation_height: 10, active_at_tip: false, active_for_next_block: true },
    },
    getseldonstate: {
      protocol: 'Seldon',
      profile: PROFILE,
      version: 1,
      height: 9,
      blockhash: tip,
      active: false,
    },
    getbestblockhash: tip,
  }
  let answer
  let next = 0
  let closed = false
  const queries = []
  globalThis.self = {
    postMessage(data) {
      if (data.request === undefined) {
        answer(data)
        return
      }
      const { method, params, request } = data
      queries.push([method, params])
      const result = method === 'getblockhash' ? (params[0] === 0 ? TESTNET : tip) : chain[method]
      queueMicrotask(() => self.onmessage({ data: { request, result } }))
    },
    close() {
      closed = true
    },
  }
  t.after(() => {
    delete globalThis.self
  })
  await import('@neuraiproject/neurai-privacy/worker')
  function run(method, ...args) {
    return new Promise((resolve) => {
      answer = resolve
      self.onmessage({ data: { id: ++next, method, args } })
    })
  }
  assert.equal((await run('open', { seed, wasm })).error, undefined)
  assert(seed.every((v) => v === 0))
  assert(isSeldonAddress((await run('address')).result))
  assert.deepEqual((await run('sync')).result, { height: 9, blockhash: tip })
  assert.deepEqual(queries, [
    ['getblockchaininfo', []],
    ['getblockhash', [0]],
    ['getseldonstate', [PROFILE]],
    ['getblockhash', [9]],
    ['getbestblockhash', []],
  ])
  assert.equal((await run('balance')).result.confirmed, '0')
  assert((await run('constructor')).error)
  await run('close')
  assert(closed)
})
