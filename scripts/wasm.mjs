// Build against a local Neurai checkout. No downloads or build tools at runtime.
import { readFileSync, writeFileSync, cpSync, chmodSync, mkdirSync, copyFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { homedir } from 'node:os'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
const source = resolve(process.env.SELDON_SOURCE || '../../Neurai/contrib/privacypool/seldon')
const work = resolve('tmp/rust')
mkdirSync(work, { recursive: true })
for (const part of ['src', 'ipa', 'native', 'core'])
  cpSync(source + '/' + part, work + '/' + part, {
    recursive: true,
    filter: (p) => !p.endsWith('.h'),
  })
copyFileSync(source + '/Cargo.lock', work + '/Cargo.lock')
copyFileSync('wasm/lib.rs', work + '/lib.rs')
const manifest = readFileSync(source + '/Cargo.toml', 'utf8')
  .split('[lib]')[0]
  .replace('features = ["orbits"]', 'default-features = false, features = ["orbits", "batch"]')
writeFileSync(
  work + '/Cargo.toml',
  manifest +
    `
random02 = {package="getrandom",version="0.2",features=["custom"]}
random04 = {package="getrandom",version="0.4"}
[lib]
path = "lib.rs"
crate-type = ["cdylib"]
[profile.release]
opt-level = 3
strip = true
lto = "thin"
`,
)
const cargo = resolve(process.env.CARGO_HOME || homedir() + '/.cargo')
const flags = [
  '--cfg',
  'getrandom_backend="custom"',
  '-C',
  'link-arg=-zstack-size=8388608',
  '--remap-path-prefix=' + cargo + '=/cargo',
  '--remap-path-prefix=' + work + '=/seldon',
].join(' ')
execFileSync(
  'cargo',
  [
    '+1.97.0',
    'build',
    '--release',
    '--offline',
    '--target',
    'wasm32-unknown-unknown',
    '--features',
    'public-network',
  ],
  {
    cwd: work,
    stdio: 'inherit',
    env: { ...process.env, CARGO_TARGET_WASM32_UNKNOWN_UNKNOWN_RUSTFLAGS: flags },
  },
)
mkdirSync('dist', { recursive: true })
copyFileSync(work + '/target/wasm32-unknown-unknown/release/neurai_seldon.wasm', 'dist/seldon.wasm')
chmodSync('dist/seldon.wasm', 0o644)

const digest = createHash('sha256').update(readFileSync('dist/seldon.wasm')).digest('hex')
writeFileSync('src/wasm-digest.js', "export const wasmDigest = '" + digest + "'\n")
