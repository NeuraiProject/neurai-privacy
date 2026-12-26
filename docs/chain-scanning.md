# Chain scanning

A wallet reads the history of the pool once and keeps the public state of
the pool, by parts, in the application's store. After that, a scan reads
only what happened since the one before. Every scan checks each step
against the pinned deployment, binds what it read to the chain, looks for
the wallet's notes and verifies the spends of the pool before a note is
offered for payment. `scanC7Pool` does this. The worker calls it on every
`scan`, before every `prepare` and again just before it builds a
transaction.

```js
const pool = new C7PoolState();        // one per wallet, for all its scans and transactions
const scan = await scanC7Pool({
  rpc, deployment, identity,            // identity: a C7WalletIdentity
  reserved: journalReservations,        // [{cm, nf}] held by pending operations
  pool,                                 // the public state of the pool in memory
  checkpointStore,                      // the application's store: keeps that state between sessions
  chunkSource,                          // optional copies of the sealed chunks, see below
  birthHeight,                          // optional: no note of the wallet is older than this block
  detectionBudgetMs: 4000,              // optional: time for the search of older notes in this call
  viewTags,                             // optional: threads that match view tags
  onState,                              // optional: the result before the spends are verified
  strategy: 'auto', rowsPageLimit: 1000, historyPageLimit: 20,
  signal, onProgress,
});
```

## Node requirements

The scanner talks to one fully validating Neurai node through `rpc(method,
params)`. This is not SPV: it relies on the node to enforce consensus, and it
does not verify the Groth16 proofs of past transactions itself. It checks that
each confirmed transition is consistent with the pinned contract.

| Strategy | Node flags | How it follows the state |
| --- | --- | --- |
| `auto` (default) | `-spentindex -txindex -privacypoolindex` | `pool-chunks`; in the same pass, `pool-rows` when the node has no chunks, `pool-history` when it has no rows and `spent-index` when it cannot serve pages; `blocks` when the spent index is missing. |
| `pool-chunks` | `-spentindex -txindex -privacypoolindex` | Sealed chunks of 1024 transitions for the buried history (`getprivacypoolchunks`, then the store, `chunkSource` or `getprivacypoolchunk`), and `pool-rows` for the transitions after the last chunk. |
| `pool-rows` | `-spentindex -txindex`; `-privacypoolindex` for a long pool | Pages of compact rows from `getprivacypoolupdates`, up to `rowsPageLimit` (1 to 1000, default 1000) transitions per call. |
| `pool-history` | `-spentindex -txindex` | Pages of `getprivacypoolupdates`, up to `historyPageLimit` (1 to 1000, default 20) pool transactions per call. |
| `spent-index` | `-spentindex -txindex` | `getspentinfo` and the blocks that contain pool transactions. |
| `blocks` | `-txindex` | One `getblock` per block since the pool birth. |

`auto` works with fewer flags, by the fallbacks in its row, but a node
without `-privacypoolindex` makes every new wallet read the whole history as
rows or transactions.

Neurai 0.9.0 Positronic nodes do not have `getprivacypoolinfo`,
`getprivacypoolupdates`, `getprivacypoolchunks` or `getprivacypoolchunk`. On
them `auto` uses `spent-index`, or `blocks` without `-spentindex`, and a forced
`pool-chunks`, `pool-rows` or `pool-history` scan fails with the code given
below.

Methods used: `getblockchaininfo`, `getblockhash`, `getblockcount`,
`getblock`, `getrawtransaction`, `gettxout`, `getspentinfo`,
`getprivacypoolupdates`, `getprivacypoolchunks` and `getprivacypoolchunk`. A
forced `pool-chunks` scan fails with code `C7_CHUNKS_UNAVAILABLE` when the
node does not list chunks for the pool, a forced `pool-rows` scan with
`C7_ROWS_UNAVAILABLE` when the node has no rows, and a forced `pool-history`
scan with `C7_HISTORY_UNAVAILABLE` when it cannot serve pages; a spent-index walk
fails with `C7_INDEX_UNAVAILABLE` when the index does not answer, which makes
`auto` switch to block replay. Contradictory index or history data always
fails closed.

## Before reading the pool

1. `validateC7Deployment` checks the pinned deployment, and the identity must
   be a C7 wallet identity.
2. `getblockchaininfo` must report `zk_portable_tree.active_for_next_block:
   true`: the node applies the portable public-tree rules.
3. The node's block 0 must be the deployment's genesis.
4. The tip is captured (`getblockcount`, `getblockhash`).
5. The kept state is read (see [kept state](#kept-state)). A head that does
   not open with the wallet's storage key, or names another deployment or
   pool, counts as nothing kept.
6. When nothing was kept, the block at the anchor height must be the
   anchor's block, and the birth transaction must create the anchor script
   as output 0, spend the deployment's emission, carry the pool identity
   `NAME#POOL` in output 0 and burn the owner token `NAME!` to the network's
   burn address. Its opening must be the empty pool.
7. When something was kept, the block of its last transition must still be
   at its height in the chain. Otherwise the scanner cuts what was kept back
   to the chain (see [reorganizations](#reorganizations)).

## Following the state

The scanner reads the sealed chunks of the pool first, then what follows
them, from the most to the least preferred source.

**Pool chunks.** A node that lists the pool with `-privacypoolindex` packs
the transitions of every 1024 in a chunk, and seals the chunk when the last
of them has 150 confirmations. A sealed chunk does not change. It has two
parts, each named by the SHA-256 of its bytes (see
[data formats](data-formats.md#chunk-of-the-pool-history)):

- The **state part** holds the state of the pool before the chunk and, for
  each transition, its row without the records. A wallet keeps it for as
  long as it follows the pool. It is the same for every wallet, so the
  wallets of one device keep one copy.
- The **records part** holds the height, the txid and the records of each
  transition. A wallet reads it once, to find its notes, and does not keep
  it.

The scanner calls `getprivacypoolchunks` with the number of transitions it
already has. The node answers with a descriptor of each sealed chunk from
the one that holds the next transition, `{index, state, records,
first_height, last_height, last_block}`, and with the cursor of the state
after the last one. For each state part the scanner looks in the store
first, then asks `chunkSource({index, hash, poolId, part})` when the
application gave one, and then the node (`getprivacypoolchunk`). It uses
only bytes that have the listed hash, so the parts can come from a file
server or a CDN that is not trusted. `c7PoolChunkFiles({baseUrl})` is a
source that reads `<hash>.bin` under a URL, which is how the node's
`contrib/privacypool/export_chunks.py` writes them; the worker takes the
same as `chunkBaseUrl` or `fetchChunk`. A source that lacks a part, fails
or answers with other bytes costs one call to the node for that part. A
part that nobody serves now ends the chunks of this scan, and the scan goes
on with pool rows from there.

A long first reading publishes what it has every five seconds, so that an
interruption does not read it again. The rows after the last sealed chunk
are read as pool rows. A wallet that follows the tip reads no chunk: the
list tells it that it is past the last one. When the node seals a chunk
over rows the wallet already read, the scanner takes its state part,
requires its rows to be the ones it had and drops them from its tail.

A node that serves no chunks, or chunks in another layout, costs one call.
The wallet then seals the same state parts itself, from the rows it read,
once they have the confirmations of a chunk; the opening of each comes from
the transaction of its first transition. Such a chunk has no records part:
its rows were tested when they were read.

For a pool history of 100000 transitions, 40 per block, a new wallet that
reads the parts from a file server asks the node for 26 calls and 5 MB:
the list and the rows after the last chunk. It reads 12 to 18 MB of parts
in its first call, depending on how many records parts the search for its
notes reached in that call, and keeps 14.6 MB.

**Pool rows.** With `{"format": "compact"}` as the fourth parameter the node
answers each transition with `{sequence, txid, height, blockhash, row}`,
where `row` is what a wallet reads of the transaction in 37 to 609 bytes
(see [data formats](data-formats.md#compact-row-of-the-pool-history)), and
names the layout in `format: "c7-compact-v2"`. A pool history of 100000
transitions that takes 2.9 GB as transactions takes 91 MB as rows. The
cursor, the snapshot and the end of the thread are those of the pool
history, and so are the checks on them. A row is not bound to the chain by
itself, so the rows of a scan are bound together, as described under
[checks on compact rows](#checks-on-compact-rows).

A node from before 2026-12 names the layout `c7-compact-v1`: its rows have
no note root, which the scanner then computes, and its chunks are not read.
A node from before the option rejects it, and the scan goes on with pages
of transactions from the same state. The same happens when the node stops
serving rows in the middle: the scanner first binds the rows it has
applied. A long pool needs `-privacypoolindex=<txid>:<vout>` on the node,
which keeps the rows and the cursors of that pool on disk.

**Pool history.** The scanner builds the cursor itself from the pinned birth:
`pool_id` is the node's transport id of the birth outpoint
(`SHA256d(len || "Neurai/privacy-pool/transport/v1" || genesis || birthTxid
|| u32le(vout))`, in display order), the position is the current state
outpoint and the snapshot is the captured tip. Every page must name that pool,
genesis, commitment and snapshot. Every update must be the next one in
sequence, spend the current state as input 0 and create the next state as
output 0. The last page must report a complete history ending at the current
state with the expected script; the scanner then confirms independently that
the state is unspent (`gettxout`), or that its spender confirmed after the
captured tip (`getspentinfo`). The node only saves round trips: every raw
transaction goes through the checks below.

Only the `raw` member of an update is read. The scanner passes
`{"witness": false}` as the fourth parameter, so that the node leaves out the
`witness` member, which repeats data that is inside `raw` and takes about
half of each page. A node from before that option rejects the parameter: when
the first page fails, the scanner asks for it once more with three
parameters, and uses three for the rest of the scan. If that call fails too,
the node cannot serve pages.

**Spent index.** The scanner asks `getspentinfo` which transaction spent the
current state output. A confirmed spender must spend it as input 0, at a
height not lower than the previous step, in a block that is still at its
height. When no spender is reported, the state and the reserve must be
unspent and confirmed with the expected scripts, and the walk ends. A
spender above the captured tip is ordinary chain growth: the scan stops
there and returns a snapshot at the captured height.

**Block replay.** The scanner reads every block from the current state to
the captured tip, requires each to link to the previous one and picks the
transaction that spends the current state as input 0.

At the end, the scanner reads again the hash of every block it relied on
and of the captured tip. If any changed, or the chunk list was made at
another tip, it fails with code `C7_CHAIN_MOVED`, and `scanC7Pool` reads
again from the new tip.

## Checks on every transition

For each pool transaction, the scanner:

- requires the raw transaction to have the reported txid, spend the current
  state as input 0, be version 3 with locktime 0, final sequences and no
  reference inputs;
- requires a MAST spend of the state (witness item 0 is `0x10`), finds the
  leaf by its script, checks the witness length and checks the control block
  against the pinned commitment;
- reads the transcript from `tree0`…`tree4` and requires its length and
  header to match the leaf's form;
- requires the transcript's old opening to be the current state and output 0
  to carry the digest of the new opening, with the pinned script template;
- requires distinct, nonzero nullifiers;
- decodes the publication, requires its commitments to be those of the
  transcript, and tests its records for the wallet's notes;
- requires a spend's historical root to be the root at its index;
- checks the note count, the note-tree root, the tree of historical roots
  and the other counters of the new opening;
- reads the reserve from output 1 while the pool holds notes.

The values of every transition go to the pool state: the commitments and
the roots of the note tree in order, the nullifiers and the commitments
seen. `buildC7Transaction` builds the public trees from that state
(`scan.pool`): see [public trees](C7-OPERATIONS.md#public-trees).

## Checks on compact rows

A row carries the form, the index of the historical root, the nullifiers,
the commitments, the root of the note tree after the transition when it
creates notes, and the note records. For each row, the scanner:

- requires a known form, the exact length of that form, canonical nonzero
  nullifiers and commitments, a canonical note root, and two different
  nullifiers in a join;
- requires the next sequence number and a height that is not below the
  previous one nor above the captured tip;
- requires a root index below the number of historical roots so far;
- appends the commitments to the note tree and the note root to the tree of
  historical roots, and tests the records for the wallet's notes.

The parts of a chunk are checked whoever served them:

- The list must name the layout `c7-compact-v2`, the pinned pool, a chunk
  size from 1 to 65536 and one descriptor for each chunk from `first` to
  `sealed - 1`. It must be made at the captured tip. Every chunk listed must
  end at least `confirmations` blocks below that tip, and the heights of the
  chunks must not go down.
- A state part must have the listed hash, name the layout, the pool and its
  own index, hold a chunk of rows, and carry the hash of the state part
  before it (zeros in chunk 0).
- Its opening, the state before its first transition, must have the counts
  and the roots of the note tree and of the tree of historical roots that
  the wallet has at the end of the chunk before.
- The rows of the chunk that the wallet already read as rows must be the
  same.
- When every listed chunk was read, the cursor the node gave for the rows
  that follow must name the last sealed transition, output 0, and the last
  block of the last chunk.
- A records part must have the listed hash, name the pool, the chunk and the
  hash of its state part, hold as many rows, give each row one record per
  note it created, and give heights inside the chunk's range.

When the previous hash, the opening or the rows read before disagree, what
the wallet kept and what the node serves now cannot both be right. The
scanner drops the kept state and reads the pool again, once (codes
`C7_KEPT_MISMATCH`, then `C7_STATE_DROPPED`). The hash covers the place the
bytes came from; the list comes from the node, and what binds the rows to
the chain is the step below.

After the last row of a scan (or before it goes on with transactions) the
scanner reads the transaction of that row with `getrawtransaction` and puts
it through the checks on every transition. It then requires that:

- the transaction says what its row said: form, root index, nullifiers,
  commitments, note root and records;
- the opening the transaction commits to holds the root and the size of the
  note tree and of the tree of historical roots that the rows built, and
  counts as many nullifiers and commitments as the rows added;
- the state it creates is the one the node reports as current, and that
  state is unspent with that script (`gettxout`), or was spent after the
  captured tip.

The state output carries the pool's unique asset, so there is one such
output, and its script commits to the opening. That binds every commitment
and every note root of the pool, in order, and the number of everything
else. A wrong note root in a row gives another root of the historical tree,
and the scan fails.

Some things are not bound when the state is, with rows as with transactions
(a transaction id does not cover the witness that holds them):

- **The bytes of a record.** A record that was altered is a note its wallet
  does not find. A wallet that finds a note has checked every byte of it.
- **The value of a nullifier**, and that it never appeared before. Both are
  bound when the spends are verified: the scanner builds the nullifier tree
  from the values it read and requires the root of the state's opening (see
  [the three states of a scan](#the-three-states-of-a-scan)). A wrong
  nullifier shows a wrong balance until then, and no note is offered for
  payment before it.
- **The root index of an earlier spend.** No tree holds it and nothing reads
  it again. The one of the last transition is compared with its transaction.
- **The height and txid of a records part.** They are checked against the
  range of the chunk only. A wrong one shows a wrong height for a note.

The journal confirms an operation by the transition that spends the same
nullifiers and creates the same commitments (`scan.transitionWith`); a
withdrawal without change is recognised by its nullifier alone
(`scan.spentNullifier`).

## Finding the wallet's notes

The records of the rows and transactions a scan reads are tested as they are
read. The records parts of the sealed chunks are tested after the state is
bound, the newest chunk first, and the chunks tested are kept with the
state, so a later scan goes on where this one stopped.

Per record, `C7WalletIdentity.scanRecords` computes one shared secret with
the account's incoming view key, compares the one-byte view tag, and
decrypts the records that pass. The diversifier in the plaintext names the
address, so the cost does not depend on how many addresses the wallet used,
and the order of the records does not matter. A record counts as owned when
the note matches the pool, the address and the commitment, and its owner
matches the address's spend secret. The scanner then computes the nullifier
and looks for it in the transitions after the note's own.

Three options make that search shorter:

- **`detectionBudgetMs`** bounds the time one call spends testing older
  chunks. The result says how far it went, and the next call goes on. The
  worker scans with a budget of zero before a payment: the notes found so
  far can be spent while older history is still searched.
- **`birthHeight`** skips the chunks that end below it: no note of the
  wallet can be in them. `c7WalletBirth(rpc)` gives the block 10 below the
  node's tip, `{height, hash}`, for words the application makes now; the
  worker keeps it in the journal (`openJournal({create: true, birth})`) and
  uses it while that block is in the chain. Imported words have no birth.
  `forgetBirth()` drops it, and the next scans search the whole history.
- **`viewTags`** moves the view tag test to other threads:
  `createC7ViewTagPool({viewKey: identity.incomingViewKey(), workers})`,
  with workers that run `@neuraiproject/neurai-privacy/view-tag-worker` (or
  `serveC7ViewTags` in Node). Only the records whose tag matches, about one
  in 256, are then decrypted on the scanner's thread. When a thread fails,
  every later record is tested on the scanner's thread. On a desktop, four
  threads tested 3677 records a second where one thread tested 949.

A records part that nobody serves now leaves its chunk untested, and a later
scan tries again.

A note is **spent** when its nullifier appears in a later transition. The
balance is the sum of the unspent owned notes. A note is **spendable** when:

- it is under the most recent root whose publication has at least two
  confirmations at the scan tip (the scanner gives it that root, and its
  Merkle path with `scan.notePath(note)`), and
- neither its commitment nor its nullifier is in `reserved`.

The worker offers a note for payment only when the scan is also ready to
pay.

The result is private: it contains plaintext notes and their nullifiers.
Keep it inside the worker. Its fields are `profile`, `genesis`, `commitment`,
`tip`, `statePoint`, `opening`, `reserveAtomic`, `reserveScript`,
`reservePoint`, `root`, `sequence`, `status`, `pool`, `notes`, `spent`,
`balanceAtomic` and `spendableAtomic`, and the functions
`notePath(note)`, `transitionWith({nfs, cms, from})` and
`spentNullifier(nf, {from})`. The worker sends the page only balances,
commitments, amounts and the status, with `historyReady`.

## The three states of a scan

`result.status` says what a balance can be trusted for:

| Member | Meaning |
| --- | --- |
| `detectedFrom` | Every record from this block up was tested for the wallet's notes. |
| `detectionComplete` | Every chunk that can hold a note of the wallet was tested: all of them, or the ones that end at or after `birthHeight`. |
| `spendsVerified` | The nullifier tree built from the values read has the root of the state's opening, so a note shown as unspent is unspent. |
| `readyToPay` | A transaction can be built on this result. |

A wallet shows three states:

1. **Provisional.** The state is bound to the chain and the notes found so
   far are shown, but a spend may be missing. `onState(result)` is called
   with this result as soon as the state is bound; `until: 'provisional'`
   returns it there. The worker sends it as a first `scan` message.
2. **Ready to pay.** The spends are verified. The notes found so far can be
   spent; older history may still be searched (`detectionComplete: false`).
3. **Complete.** The spends are verified and the search for notes is
   complete.

Verifying the spends builds two indexed trees, of the nullifiers and of the
commitments seen. A value that appears twice is refused there. For a pool
of 100000 transitions that took 21 s the first time in a desktop browser
and 58 s in Node, giving way to other work while it runs. The scanner keeps their levels (see [kept state](#kept-state)), so
a later scan applies only what is new.

## Reorganizations

The scanner follows confirmed transactions and checks every block it relied
on, so a reorganization is handled by scanning again:

- When the block of the last kept transition left the chain, but the last
  block of the last sealed chunk is still there, the scanner keeps the rows
  of the tail up to the last one whose block is still in the chain and reads
  the rest again.
- When the last block of a sealed chunk left the chain, which is deeper than
  a node accepts by default, the scanner keeps the chunks before the first
  such chunk and reads the rest again.
- The base of the indexed trees stays at a transition with 10
  confirmations, so a shorter reorganization does not reach it. A base that
  no longer gives the opening of the state is built again from the values.
- A kept state that disagrees with what the node serves is dropped and read
  again (`C7_KEPT_MISMATCH`).
- A chain that moved during the scan makes `scanC7Pool` read again from the
  new tip (`C7_CHAIN_MOVED`), up to five times.
- A note created in a disconnected block disappears; a note whose spend was
  disconnected becomes unspent again.
- The journal reopens reservations whose confirmation was disconnected.

## Kept state

With `checkpointStore: { read, compareAndSwap, remove }` the scanner keeps
the public state of the pool in the application's store, the one that holds
the journal. `remove` is optional. Without a store the state lasts as long
as the `C7PoolState` given as `pool`: give one object to every scan and
transaction of a wallet. `C7MemoryStore` is a store in memory with the same
contract.

| Entry | Key | Content |
| --- | --- | --- |
| Head | `c7-pool-head-v1:<account>` | Encrypted with the identity (`neurai-c7-pool-head-v1`): counts and frontiers of the trees, names of the pages, the wallet's notes, the chunks tested and the status of the search, the state read from its transaction, the last publications and the saved levels. |
| State part | `c7-pool-state-v1:<sha256>` | The state part of a sealed chunk, as the node serves it. Shared by every account of the device. |
| Page | `c7-pool-page-v1:<account>:<sha256>` | A page of one account: the chunk index, the subtree roots, a piece of the tail or a level page of an indexed tree. |

`account` is hex(SHA256(`checkpointStoreId() + ':' + scope`)) and `scope`
is hex(SHA256(deployment JSON)). Every entry but the head is the base64 of
its bytes and is named by their SHA-256. An entry whose bytes do not have
its name is damaged. The formats are in
[data formats](data-formats.md#pages-a-wallet-keeps).

Publishing writes the new entries first, then swaps the head with one
`compareAndSwap` from the version read, then removes the pages that the new
head no longer names. An interruption at any point leaves a complete head.
Only the head is secret: it holds the wallet's notes. The other entries are
public data, and only the head says which of them count.

- **Two tabs.** A tab whose head was swapped first by another one reads
  again (`C7_HEAD_RACE`). A page that the other tab removed after it
  published is missing, and the next reading takes the other tab's head.
- **Damaged entries.** A state part that is missing or damaged is read again
  from where the scan reads parts. A page still missing or damaged on the
  second reading makes the scanner read the pool again without the kept
  state, and the pages of that state go.
- **Removal.** Without `remove`, or when it returns `false`, the store keeps
  every entry: pages that no head names stay there, unnamed. A removal that
  fails is tried again at a later publication.
- **Versions before 0.5.0.** The first scan that keeps a pool state removes
  the scan caches of earlier versions, `c6-scan-state-v2:` and
  `c6-scan-prefix-v1:`, when the store can remove.

What is kept:

- the state part of every sealed chunk, about 100 to 125 kB each;
- the chunk index: per chunk, its descriptor and the counts before it;
- the roots of the complete subtrees of 1024 leaves of the note tree and of
  the tree of historical roots, which give any path without reading the
  values of the other subtrees;
- the tail: the rows after the last sealed chunk without records, in up to
  eight pieces, one per scan that adds rows;
- the levels of the two indexed trees at a transition with 10
  confirmations, in pages of 2^17 leaves. They move every 1024 transitions,
  and at most two sets are kept.

`C7PoolState` keeps up to 64 state parts in memory and reads the others
from the store when it needs them. For a pool of 100000 transitions the store
held 14.6 MB in 97 entries, and a wallet that reopened with nothing new was
ready to pay in 0.9 s in a desktop browser. For one million transitions it
held 142.2 MB in 988 entries, and reopening took 3.6 s in Node.

The worker keeps one `C7PoolState` for as long as it runs. In durable mode
it passes its journal store as `checkpointStore`, through the host's
`journal-read`, `journal-write` and `journal-remove`. A durable worker can
scan before its journal is open. It then reports `historyReady: false`, the
confirmed balance and zero spendable balance; preparing an operation still
needs the journal.
