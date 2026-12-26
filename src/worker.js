// Use in a dedicated module worker. The caller owns its lifecycle and RPC
// endpoint. Only public block/transaction queries leave this worker.
import { createLocalWallet } from './wallet.js'
let wallet
const pending = new Map()
let seq = 0
function rpc(method, params) {
  return new Promise((resolve, reject) => {
    const request = ++seq
    pending.set(request, { resolve, reject })
    self.postMessage({ request, method, params })
  })
}
const operations = new Set([
  'address',
  'balance',
  'transactions',
  'prepareDeposit',
  'send',
  'withdraw',
  'paymentProof',
  'verifyPayment',
  'exportViewKey',
  'exportAuditKey',
  'close',
])
let queue = Promise.resolve()
self.onmessage = ({ data }) => {
  if (data.request !== undefined) {
    const p = pending.get(data.request)
    if (!p) return
    pending.delete(data.request)
    if (data.error) p.reject(new Error('Chain query failed'))
    else p.resolve(data.result)
    return
  }
  const { id, method, args = [] } = data
  queue = queue.then(async () => {
    try {
      let result
      if (method === 'open') {
        wallet?.close()
        try {
          wallet = await createLocalWallet(args[0])
        } finally {
          args[0].seed.fill(0)
        }
      } else if (method === 'sync') result = await wallet.sync(rpc)
      else if (operations.has(method)) result = wallet[method](...args)
      else throw new Error('Unknown wallet operation')
      self.postMessage({ id, result })
      if (method === 'close') self.close()
    } catch {
      self.postMessage({ id, error: 'Seldon worker operation failed' })
    }
  })
}
