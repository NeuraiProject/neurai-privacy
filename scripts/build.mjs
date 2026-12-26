import { build } from 'esbuild'
import { createHash } from 'node:crypto'
import { readFileSync, copyFileSync } from 'node:fs'

import { wasmDigest } from '../src/wasm-digest.js'

const digest = createHash('sha256').update(readFileSync('dist/seldon.wasm')).digest('hex')
if (digest !== wasmDigest)
  throw new Error('Unexpected Seldon WASM digest. Rebuild with npm run build:wasm.')
for (const [source, format, path] of [
  ['index', 'esm', 'index.js'],
  ['index', 'cjs', 'index.cjs'],
  ['worker', 'esm', 'worker.js'],
]) {
  await build({
    entryPoints: ['src/' + source + '.js'],
    format,
    platform: 'browser',
    bundle: true,
    outfile: 'dist/' + path,
    target: 'es2022',
    minifySyntax: true,
    legalComments: 'eof',
    external:
      source === 'worker' ? [] : ['@neuraiproject/neurai-create-transaction', '@noble/hashes/*'],
  })
}
for (const ext of ['ts', 'cts']) copyFileSync('src/index.d.ts', 'dist/index.d.' + ext)
