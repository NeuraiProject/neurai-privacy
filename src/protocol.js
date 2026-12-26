import { bytesToHex, hexToBytes, concatBytes } from '@noble/hashes/utils.js'
import { sha256 } from '@noble/hashes/sha2.js'

export const PROFILE = 'e468453a7ce3124840362e08179105522e863beec1622da0ad572583154837a2'
export const TESTNET = '000000c710413a4265a996d30c86043aedef6a563900f1bc43fea61d5b2dc77d'
export const MAX = 2100000000000000000n
export const hex = bytesToHex
export const bytes = hexToBytes
export const join = concatBytes
export const ascii = (s) => new TextEncoder().encode(s)
export const text = (b) => new TextDecoder('utf-8', { fatal: true }).decode(b)

export function check(value, message) {
  if (!value) throw new Error(message)
}
export function uint(v, max = 0xffffffff) {
  check(Number.isSafeInteger(v) && v >= 0 && v <= max, 'Invalid unsigned integer')
  return v
}
export function units(value) {
  check(
    typeof value === 'bigint' ||
      Number.isSafeInteger(value) ||
      (typeof value === 'string' && /^[1-9][0-9]{0,18}$/.test(value)),
    'Expected exact integer base units',
  )
  const n = BigInt(value)
  check(n > 0n && n <= MAX, 'Invalid amount')
  return n
}
export function terms(amount, fee) {
  const net = units(amount)
  const price = units(fee)
  check(
    [10000000n, 20000000n, 40000000n, 80000000n, 160000000n].includes(price) && net + price <= MAX,
    'Invalid Seldon amount or fee',
  )
  return [net, price]
}
export function hash(id) {
  check(typeof id === 'string' && /^[0-9a-f]{64}$/.test(id), 'Expected a lowercase 32-byte hash')
  return bytes(id).reverse()
}
export function le(n, size = 4) {
  const b = new Uint8Array(size)
  const v = new DataView(b.buffer)
  if (size === 8) v.setBigUint64(0, BigInt(n), true)
  else if (size === 2) v.setUint16(0, uint(n, 65535), true)
  else v.setUint32(0, uint(n), true)
  return b
}
export function network(genesis) {
  hash(genesis)
  check(
    genesis !== '00000044d33c0c0ba019be5c0249730424a69cb4c222153322f68c6104484806',
    'Test networks only',
  )
  return genesis
}
// Transport-level validation. The native decoder also decodes the field
// element and ML-KEM key before constructing a private payment.
export function isSeldonAddress(value, genesis = TESTNET) {
  if (typeof value !== 'string' || value.length !== 2596 || !/^xsel534c4131[0-9a-f]+$/.test(value))
    return false
  const b = bytes(value.slice(4))
  const scope = sha256(join(ascii('Neurai/Seldon/public/address/v1'), hash(genesis), ascii('SLA1')))
  return (
    hex(scope) === hex(b.subarray(4, 36)) &&
    hex(sha256(b.subarray(0, -8)).subarray(0, 8)) === hex(b.subarray(-8)) &&
    hex(sha256(b.subarray(36, -12)).subarray(0, 4)) === hex(b.subarray(-12, -8))
  )
}
export function script(hex) {
  check(
    typeof hex === 'string' && /^(?:a914[0-9a-f]{40}87|5[123]20[0-9a-f]{64})$/.test(hex),
    'Expected P2SH, AuthScript v1, PQ v2 or ECDSA v3',
  )
  return bytes(hex)
}
// Some test nodes encode flags as 0 or 1. Reject unrecognized values
// instead of treating a string such as "false" as an enabled feature.
function flag(value) {
  check([true, false, 1, 0].includes(value), 'Invalid Seldon flag')
  return value === true || value === 1
}
export async function nodeState(rpc, genesis) {
  const info = await rpc('getblockchaininfo', [])
  check(
    ['test', 'testnet', 'regtest'].includes(info.chain) &&
      (await rpc('getblockhash', [0])) === genesis,
    'Unexpected test chain',
  )
  const activation = info.seldon
  check(activation && uint(activation.activation_height) > 0, 'Seldon is not scheduled')
  const pool = await rpc('getseldonstate', [PROFILE])
  check(
    pool.protocol === 'Seldon' && pool.version === 1 && pool.profile === PROFILE,
    'Wrong Seldon verifier',
  )
  return {
    activation: {
      ...activation,
      active_at_tip: flag(activation.active_at_tip),
      active_for_next_block: flag(activation.active_for_next_block),
    },
    pool: { ...pool, active: flag(pool.active) },
  }
}
