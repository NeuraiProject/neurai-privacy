import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import * as esm from '@neuraiproject/neurai-privacy'
import { wasmDigest } from '../src/wasm-digest.js'
import { createHash } from 'node:crypto'
const require = createRequire(import.meta.url)
const cjs = require('@neuraiproject/neurai-privacy')
assert.deepEqual(Object.keys(cjs).sort(), Object.keys(esm).sort())
assert.equal(cjs.PROFILE, esm.PROFILE)
const code = readFileSync(require.resolve('@neuraiproject/neurai-privacy/seldon.wasm'))
assert.equal(createHash('sha256').update(code).digest('hex'), wasmDigest)
const module = await WebAssembly.compile(code)
assert.deepEqual(WebAssembly.Module.imports(module), [
  { module: 'env', name: 'random_bytes', kind: 'function' },
])
assert.ok(readFileSync(require.resolve('@neuraiproject/neurai-privacy/worker')).length)
