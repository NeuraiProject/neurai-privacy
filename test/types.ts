import { createLocalWallet, createSeldonClient, type Rpc } from '@neuraiproject/neurai-privacy'
async function check(rpc: Rpc, wasm: Uint8Array, seed: Uint8Array) {
  const local = await createLocalWallet({ seed, wasm })
  const client = createSeldonClient(rpc)
  const amount: string = local.balance().confirmed
  const proof = await client.paymentProof('00'.repeat(32), 12)
  const checked: boolean = local.verifyPayment(
    proof.txid,
    proof.height,
    proof.destination,
    amount,
    proof.proof,
  )
  await client.withReadKey(local.exportAuditKey(), local.address(), async (session) => {
    const n: number = (await client.report(session.handle)).partial_events
    return n
  })
  // @ts-expect-error a recipient is mandatory
  await client.send(1, 2)
  local.close()
}
