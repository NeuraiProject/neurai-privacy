# @neuraiproject/neurai-privacy

Seldon v1 wallets and disclosures for Neurai test networks. Version 0.6.0
replaces the previous API. Use a matching test node and disposable test funds.
This experimental package has no mainnet support or regulatory certification.

```sh
npm install @neuraiproject/neurai-privacy
```

The package provides ES modules, CommonJS, TypeScript definitions, a browser
worker and the compiled Rust wallet. Node.js 20.19 or later is required for
Node applications. The browser needs WebAssembly and Web Crypto in a secure
context.

## Choose where keys live

- `createLocalWallet` derives keys, scans blocks and generates proofs in
  WebAssembly. The application owns the seed, transparent signer and broadcast.
- `createSeldonClient` controls the wallet or read sessions of an explicitly
  selected node. That node sees all RPC arguments. Use a private, authenticated
  connection and disable request logging. Never use a public proxy for secrets.

Both interfaces take an RPC function of the form
`async (method, params) => result`. Unwrap JSON-RPC envelopes and throw on
errors. Network checks cover genesis, the independent Seldon schedule and the
verifier profile. The defaults are Neurai testnet and activation at height 10.
Use `genesis` and the local wallet's `activationHeight` to match a private test
chain. Activation of other features does not enable Seldon.

## Local wallet

```js
const { readFileSync } = require('node:fs')
const {
  createLocalWallet, isSeldonAddress,
} = require('@neuraiproject/neurai-privacy')

const wasm = readFileSync(require.resolve('@neuraiproject/neurai-privacy/seldon.wasm'))

async function readAccount(seed, chainRpc) {
  const local = await createLocalWallet({ seed, wasm, accounts: 2 })
  try {
    const address = local.address(0)
    if (!isSeldonAddress(address)) throw new Error('Unexpected address')
    const tip = await local.sync(chainRpc)
    return { address, tip, balance: local.balance(0), receipts: local.transactions() }
  } finally {
    local.close()
  }
}
```

Pass a 64-byte BIP39 seed as a `Uint8Array`. Keep the original mnemonic and
passphrase safe. Clear the caller's seed buffer after opening the wallet.
Use a trusted copy of the packaged WASM. The loader checks its SHA-256 digest
and verifier profile. Each wallet has separate memory. Closing the wallet
clears its seed and WASM memory. JavaScript strings and copies retained by
the application can remain in memory.

Use between 1 and 64 accounts. Indexes start at 0. An SLA1 address is a
2,596-character lowercase string starting with `xsel534c4131`.
`isSeldonAddress` checks the encoding, network and checksums. The native
decoder validates the recipient keys during payment creation.

### Sync and spend

Call `sync(chainRpc)` on a trusted validating node with full blocks,
`-txindex=1` and `-prune=0`. The scanner rebuilds from activation on every
sync. It checks continuity, funding and payout data, proofs and the final tip.
It relies on the node for the active chain and complete block contents. A
failed scan invalidates the displayed balance. Retry after the chain settles.
Only confirmed transactions are included. `transactions(skip)` returns up to
100 receipts.

When both cumulative counts are zero, the wallet can advance directly to
the tip. A zero balance alone is insufficient. Nodes advertising
`updates_max_blocks` serve `getseldonupdates(startheight, endheight)` in
inclusive pages of up to 4096 heights. The public page includes the parent
and end hashes, cumulative counts and only blocks carrying Seldon actions.
Resume at the returned `endheight + 1` because busy pages can end early.
The worker checks page boundaries, replays all actions, advances the anchor
window through inactive heights and compares local counts with each page
and the final pool state. These checks rely on a trusted node for the active
chain. Older nodes use full blocks and follow `nextblockhash` when available.
The public transport never needs a seed, address, view key or audit key.

Amounts and fees are integers in base units. One XNA equals 100,000,000
base units. Pass a bigint, a decimal integer string or a safe integer.
Allowed fees are 10,000,000, 20,000,000, 40,000,000, 80,000,000 and
160,000,000. The recipient gets the requested net amount.

| Local method | Result |
| --- | --- |
| `prepareDeposit(previousTx, vout, amount, fee, account)` | Unsigned hex. Use a single confirmed output with value exactly equal to amount plus fee. |
| `send(amount, fee, address, account)` | Ready-to-submit private payment. The wallet selects an exact note, a split or a two-note join. |
| `withdraw(amount, fee, payoutScriptHex, account)` | Ready-to-submit withdrawal. An exact note must cover amount plus fee. |

The default account is 0. Both transparent boundaries allow P2SH,
AuthScript v1, PQ v2 and ECDSA v3. Legacy P2PKH is excluded in both directions.
For a deposit, verify the template with `assertSeldonDeposit` from
`@neuraiproject/neurai-create-transaction` 0.10.3 or later and sign only the
funding input. The public template alone cannot establish who owns the
private note. Only sign a template produced by a trusted wallet.

Local operations never submit a transaction. Store the transaction securely
before calling `sendrawtransaction`. Sync after confirmation. The session
blocks further private spends while any prepared spend is missing from the
active chain, including after a rollback. There is no persistent journal or
mempool monitor. Before reopening after an interruption or discarded draft,
check the original transaction and any outstanding spends with your node.
Avoid concurrent spenders for the same seed.

### Browser worker

For a responsive UI, load `@neuraiproject/neurai-privacy/worker` as a
dedicated module worker using your bundler. Serve the packaged WASM as
binary data. Transfer the seed buffer so the caller relinquishes ownership.

```js
worker.postMessage({ id: 1, method: 'open', args: [{ wasm, seed }] }, [seed.buffer])
```

Wait for `{ id, result }` or `{ id, error }`. Methods use the same arguments
as the local wallet except `sync`, which takes no arguments in the worker.
During sync, handle `{ request, method, params }` messages and reply with
`{ request, result }` or `{ request, error: true }`. Allow only
`getblockchaininfo`, `getseldonstate`, `getseldonupdates`, `getblockhash`, `getblock`,
`getrawtransaction` and `getbestblockhash`. Send `close` to clear the
session and stop the worker. Protect the worker port from untrusted scripts.

## Node wallet and independent review

```js
const { createSeldonClient } = require('@neuraiproject/neurai-privacy')

async function review(privateRpc, auditKey, expectedAddress) {
  const client = createSeldonClient(privateRpc)
  return client.withReadKey(auditKey, expectedAddress, async ({ handle }) => {
    const report = await client.report(handle)
    if (report.partial_events) throw new Error('Incomplete payment details')
    return report
  })
}
```

With a wallet-enabled node and `-seldonwallet=1`, use `newAddress`,
`balance`, `transactions`, `restore` and `rescan` for the node's accounts.
`prepareDeposit(txid, vout, amount, fee, account)` returns unsigned hex.
The node's `deposit`, `send` and `withdraw` methods submit transactions.
Its withdrawal takes a transparent address. Use `payment` and `retry` to
resolve interrupted submissions according to the node's recorded state.

### Disclose one payment or review one account

- For one confirmed transfer, split or join, call `local.paymentProof(txid,
  account)` or `client.paymentProof(txid, height, account)`. Verify the
  expected destination and amount with `verifyPayment(txid, height,
  destination, amount, proof)`. The local method returns a boolean. The RPC
  method returns an object with a `valid` flag. Check the expected network,
  profile and block hash. The proof discloses the first private output.
  Anyone with a copy can verify it. It does not identify the sender.
- `exportViewKey(account)` gives incoming access, including change.
  `exportAuditKey(account)` also allows reconstruction of spend activity.
  Both are sensitive read credentials for one account. Copies can disclose
  past and future activity. Neither authorizes spending.
- Confirm the expected address independently before importing a key.
  `withReadKey` requests session removal in a finally block. Manual
  `importKey` sessions expire after 900 seconds. `forget(handle)` only removes
  that session. It cannot revoke exported copies.
- `scan(handle, start, end)` reads confirmed events. `report(handle, start,
  end)` requires audit access. Heights are optional. Check `partial_events`,
  the range, address and block hash before relying on balances. A report
  covers one account on the selected branch. Store reports privately.

## Development

```sh
npm ci
npm run build
npm test
npm run test:types
npm run test:build
npm pack --dry-run
```

A regular build checks the committed WASM digest and bundles JavaScript.
To rebuild the native engine, use the matching Neurai source tree (tested
with commit `066a3fa`). The adapter in `wasm/lib.rs` uses the node's Rust
wallet, disclosure functions, verification profile and circuits. The build
uses a single-threaded target and the browser's random byte provider.

```sh
export SELDON_SOURCE=../../Neurai/contrib/privacypool/seldon
rustup target add wasm32-unknown-unknown --toolchain 1.97.0
cargo +1.97.0 fetch --locked --manifest-path "$SELDON_SOURCE/Cargo.toml"
npm run build:wasm
```

The native build runs Cargo offline after the dependencies are cached.
Review changes to the WASM and digest together. Repeat the test suite and
check interoperability against an isolated test node before distribution.
