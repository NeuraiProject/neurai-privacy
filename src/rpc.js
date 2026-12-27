import {
  check,
  hash,
  isSeldonAddress,
  network,
  nodeState,
  terms,
  TESTNET,
  uint,
  units,
} from './protocol.js'

// No default RPC URL. Only use this client with a confidential, authenticated node.
export function createSeldonClient(rpc, { genesis = TESTNET } = {}) {
  check(typeof rpc === 'function', 'A private RPC transport is required')
  network(genesis)
  const status = () => nodeState(rpc, genesis)
  const account = (n) => uint(n, 63)
  const id = (s) => {
    hash(s)
    return s
  }
  const addr = (s) => {
    check(isSeldonAddress(s, genesis), 'Invalid SLA1 address')
    return s
  }
  const call = async (method, args, payment = false) => {
    const { activation } = await status()
    if (payment) check(activation.active_for_next_block, 'Seldon is inactive')
    return rpc(method, args)
  }
  const deposit =
    (method) =>
    (txid, vout, amount, fee, n = 0) =>
      call(
        method,
        [id(txid), uint(vout, 0xfffffffe), ...terms(amount, fee).map(String), account(n)],
        true,
      )
  const range = (method) => (handle, start, end) => {
    const p = [id(handle)]
    if (start !== undefined) p.push(uint(start))
    if (end !== undefined) {
      check(start !== undefined && uint(end) >= start, 'Invalid interval')
      p.push(end)
    }
    return call(method, p)
  }
  const forget = (handle) => rpc('forgetprivateviewkey', [id(handle)])
  async function importKey(key, expected) {
    check(
      typeof key === 'string' && /^(?:xsview1[0-9a-f]{346}|xsaudit1[0-9a-f]{410})$/.test(key),
      'Invalid read key',
    )
    const result = await call('importprivateviewkey', [key, addr(expected)])
    if (
      result.address !== expected ||
      result.access !== (key.startsWith('xsview1') ? 'incoming' : 'audit')
    ) {
      await forget(result.handle)
      throw new Error('Unexpected account or access level')
    }
    return result
  }
  return Object.freeze({
    status,
    async updates(start, end) {
      check(uint(start) <= uint(end) && end - start < 4096, 'Invalid Seldon update range')
      const { activation, pool } = await status()
      check(start >= activation.activation_height && end <= pool.height, 'Outside Seldon history')
      return rpc('getseldonupdates', [start, end])
    },
    newAddress: async () => addr(await call('getnewprivateaddress', [])),
    balance: (n, minconf = 1) =>
      call('getprivatebalance', n === undefined ? [uint(minconf)] : [uint(minconf), account(n)]),
    transactions: (count = 20, skip = 0) =>
      call('listprivatetransactions', [uint(count, 100), uint(skip)]),
    restore: (count) =>
      call('restoreprivateaccounts', count === undefined ? [] : [uint(count, 64)]),
    rescan: (mode = 'status') => call('rescanprivatewallet', [mode]),
    deposit: deposit('privatedeposit'),
    prepareDeposit: deposit('prepareprivatedeposit'),
    send: (amount, fee, to, n = 0) =>
      call('privatesend', [...terms(amount, fee).map(String), addr(to), account(n)], true),
    withdraw: (amount, fee, to, n = 0) =>
      call('privatewithdraw', [...terms(amount, fee).map(String), to, account(n)], true),
    payment: (txid) => call('getprivatepayment', txid ? [id(txid)] : []),
    retry: (original, current, tip, action) =>
      call('retryprivatepayment', [id(original), id(current), id(tip), action], true),
    paymentProof: (txid, height, n = 0) =>
      call('getprivatepaymentproof', [id(txid), uint(height), account(n)]),
    async verifyPayment(txid, height, to, amount, proof) {
      const result = await call('verifyprivatepaymentproof', [
        id(txid),
        uint(height),
        addr(to),
        String(units(amount)),
        id(proof),
      ])
      check([false, true, 0, 1].includes(result.valid), 'Malformed verification result')
      return { ...result, valid: result.valid === true || result.valid === 1 }
    },
    exportViewKey: (n = 0) => call('exportprivateviewkey', [account(n)]),
    exportAuditKey: (n = 0) => call('exportprivateauditkey', [account(n)]),
    importKey,
    forget,
    scan: range('scanprivateaudit'),
    report: range('exportprivateauditreport'),
    async withReadKey(key, expected, review) {
      const session = await importKey(key, expected)
      try {
        return await review(session)
      } finally {
        await forget(session.handle)
      }
    },
  })
}
