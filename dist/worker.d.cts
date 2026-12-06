import type { C7Descriptor, C7WalletIdentity, NzkAddressRef, NzkNetwork, RecipientDescriptor, C7_PROFILE } from './index.cjs';
import type { C7Deployment, C7Intent, JournalStore, PoolRpc, ReceivingInfo } from './client.cjs';

export interface Groth16Proof { pi_a: string[]; pi_b: string[][]; pi_c: string[] }
/** The parts of snarkjs the worker uses; injected so this package does not depend on it. */
export interface SnarkjsLike {
  wtns: { calculate(input: Record<string, unknown>, wasm: Uint8Array, witness: { type: 'mem' }): Promise<void> };
  groth16: {
    prove(zkey: Uint8Array, witness: { type: 'mem' }, logger?: unknown, options?: { singleThread?: boolean }): Promise<{ proof: Groth16Proof; publicSignals: string[] }>;
    verify(vk: unknown, publicSignals: string[], proof: Groth16Proof): Promise<boolean>;
  };
}
/** The worker global scope; startC7PoolWorker installs its own onmessage handler. */
export interface PoolWorkerScope {
  postMessage(message: unknown): void;
  onmessage: unknown;
  navigator?: unknown;
  Worker?: unknown;
}
/** Public proving artifacts of a deployment, pinned by size and SHA-256. */
export interface C7Artifacts {
  files: Record<string, { bytes: number; sha256: string }>;
  forms: Record<'D' | 'T1' | 'T2' | 'T3' | 'W', { wasm: string; zkey: string; vk: string }> & { J2?: { wasm: string; zkey: string; vk: string } };
}

export declare const MAX_ARTIFACT_BYTES: number;
export declare function loadVerifiedArtifact(options: {
  path: string; artifacts: Pick<C7Artifacts, 'files'>; fetchArtifact: (path: string) => Promise<Response>;
  onProgress?: (percent: number) => void; maxBytes?: number; missingMessage?: string;
}): Promise<Uint8Array<ArrayBuffer>>;
/** Public receiving data of a C7 identity. The options argument is ignored. */
export declare function describeReceiving(identity: C7WalletIdentity, scan?: C7PoolScan | null, options?: { network?: NzkNetwork }): ReceivingInfo;

/** J2 manifest fields of a C7 pool. Amounts use exact atomic units. */
export interface C7JoinManifest {
  profile: typeof C7_PROFILE; network: string; commitment: string; context: string;
  fees: { J2: Array<string | number> };
}
export interface C7JoinNote {
  note: Uint8Array; spendSecret: Uint8Array; index: number; path: Uint8Array[];
}
export interface C7JoinRequest {
  manifest: C7JoinManifest; domain: Uint8Array; assetId: Uint8Array; root: Uint8Array;
  notes: [C7JoinNote, C7JoinNote]; fee: string | bigint;
  /** The address of note 0: the joined note goes there. */
  change: C7Descriptor;
}
/** Contains private note witnesses: keep it in a dedicated proving worker. */
export interface C7JoinPrepared {
  input: Record<string, unknown>; publics: string[]; blob: Uint8Array;
  created: { note: Uint8Array; cm: Uint8Array; record: Uint8Array };
  resources: Array<{ cm: string; nf: string }>; network: Uint8Array; pool: Uint8Array;
}
export interface C7ProofResult {
  packet: Uint8Array; packetId: string;
  proof: Groth16Proof; publicSignals: string[];
}
export interface C7JoinWallet {
  prepare(request: C7JoinRequest): C7JoinPrepared;
  /** Application must pin the proving artifacts and VK for this instance.
   * Abort stops local work at checkpoints, not an already published packet. */
  prove(prepared: C7JoinPrepared, options: { api: SnarkjsLike;
    wasm: Uint8Array; zkey: Uint8Array; vk: unknown; stage?: (message: string) => void;
    signal?: AbortSignal }): Promise<C7ProofResult>;
}
export declare function createC7JoinWallet(options: { expectedGenesis: string; expectedCommitment: string; kind?: 'xna' }): C7JoinWallet;

/** D/T1-T3/W manifest fields of a C7 pool, with independent instance pins. */
export interface C7OperationManifest extends Omit<C7JoinManifest, 'fees'> {
  fees: Record<'D' | 'T1' | 'T2' | 'T3' | 'W', Array<string | number>> & { J2?: Array<string | number> };
}
/** The full C7 manifest a worker or a relocation needs. */
export interface C7PoolManifest extends C7OperationManifest {
  identity: string; vks: Record<string, string>; vk_sha256: Record<string, string>;
}
export interface C7OperationContext {
  manifest: C7OperationManifest; domain: Uint8Array; assetId: Uint8Array; fee: string | bigint;
}
export interface C7DepositRequest extends C7OperationContext {
  amountAtomic: string | bigint; recipient: RecipientDescriptor;
  funding: Uint8Array; fundingValue: string | bigint;
}
export interface C7TransferRequest extends C7OperationContext {
  operation: 'T1' | 'T2' | 'T3'; spent: C7JoinNote; root: Uint8Array;
  outputs: Array<{ amountAtomic: string | bigint; recipient?: RecipientDescriptor; isChange?: boolean }>;
  /** The address of the spent note: the change goes there. */
  change: C7Descriptor;
}
export interface C7WithdrawalRequest extends C7OperationContext {
  spent: C7JoinNote; root: Uint8Array; amountAtomic: string | bigint; payoutScript: Uint8Array;
  /** The address of the spent note; needed when the withdrawal leaves change. */
  change?: C7Descriptor;
}
/** Private witness and output plaintexts. Do not send this object to a service. */
export interface C7OperationPrepared {
  operation: 'D' | 'T1' | 'T2' | 'T3' | 'W'; input: Record<string, unknown>; publics: string[];
  created: Array<{ note: Uint8Array; cm: Uint8Array; record: Uint8Array }>;
  blob: Uint8Array; resources: Array<{ cm: string; nf: string }>; payout: Uint8Array; funding: Uint8Array;
  network: Uint8Array; pool: Uint8Array;
}
export interface C7OperationWallet {
  prepareDeposit(request: C7DepositRequest): C7OperationPrepared;
  prepareTransfer(request: C7TransferRequest): C7OperationPrepared;
  prepareWithdrawal(request: C7WithdrawalRequest): C7OperationPrepared;
  prove(prepared: C7OperationPrepared, options: Parameters<C7JoinWallet['prove']>[1]): Promise<C7ProofResult>;
}
export declare function createC7OperationWallet(options: { expectedGenesis: string; expectedCommitment: string; kind?: 'xna' }): C7OperationWallet;

/** Private result: note plaintext and balances belong in the wallet worker. `index` is the position of the note in
 * the note tree and `sequence` the transition that created it. `path` is filled by `scan.notePath(note)`. */
export interface C7RecoveredNote {
  note: Uint8Array; cm: Uint8Array; nf: Uint8Array; amountAtomic: string;
  index: number; sequence: number; height: number; txid: string; address?: NzkAddressRef;
  reserved: boolean; spendable: boolean; root: Uint8Array | null; path: Uint8Array[] | null;
}
/** How far a scan got. Notes are found from `detectedFrom` on; the balance is final once `detectionComplete`.
 * Notes are offered for payment only when `readyToPay`: the nullifiers of the pool history were checked against the
 * nullifier root of the live state (`spendsVerified`). */
export interface C7ScanStatus { detectedFrom: number; detectionComplete: boolean; spendsVerified: boolean; readyToPay: boolean }
/** The public state of one pool, kept between scans of a session and by the transactions built on them: the trees
 * as subtree roots and frontiers, the sealed chunks as the parts the node serves, and the recent transitions. With a
 * `checkpointStore` it is also kept in the application's store. It holds public data only. */
export declare class C7PoolState {
  constructor();
  /** Forgets everything: the next scan reads the pool again, from the store or from the node. */
  clear(): void;
  readonly chunkCount: number;
  readonly tailCount: number;
  readonly sequence: number;
}
/** A store in memory with the contract of the application's store: for a wallet that keeps nothing between sessions. */
export declare class C7MemoryStore implements JournalStore {
  read(key: string): Promise<string | null>;
  compareAndSwap(key: string, expected: string | null, replacement: string): Promise<boolean>;
  remove(key: string): Promise<void>;
  keys(): string[];
}
export interface C7PoolScan {
  profile: typeof C7_PROFILE; genesis: string; commitment: string; tip: { height: number; hash: string };
  /** The live state of the pool, its opening and the number of transitions since the birth. */
  statePoint: string; opening: string; sequence: number;
  reserveAtomic: string; reserveScript: string | null; reservePoint: string | null;
  /** The note root that mature notes are spendable under. */
  root: Uint8Array | null;
  status: C7ScanStatus;
  /** The pool state the scan read into: give it to `buildC7Transaction` through this scan. */
  pool: C7PoolState;
  notes: C7RecoveredNote[]; balanceAtomic: string; spendableAtomic: string;
  /** The wallet's notes that were spent, and the transition that spent each. */
  spent: Array<{ cm: string; nf: string; amountAtomic: string; sequence: number }>;
  /** The path of a mature note under `root`. Fills `note.path` and `note.root`. */
  notePath(note: C7RecoveredNote): Promise<{ path: Uint8Array[]; root: Uint8Array }>;
  /** The transition with these nullifiers and commitments (hex), searched in the transitions after `from`.
   * `txid` is null when it is sealed in a chunk and does not touch the wallet's notes. */
  transitionWith(values: { nfs: string[]; cms: string[]; from?: number }): Promise<{ sequence: number; txid: string | null } | null>;
  /** True when nullifier `nf` (hex) is spent in the pool. */
  spentNullifier(nf: string, options?: { from?: number }): Promise<boolean>;
}
/** Progress of a scan. `state`: a sealed chunk read; `rows`: transitions after the chunks; `reorganized`: rows
 * dropped after a reorganization; `sealed`: a chunk sealed by the wallet; `detecting`: a chunk read for the
 * wallet's notes; `verifying`: the chain checked; `spends`: the indexed trees of the pool brought to the tip, by
 * `step`; `complete`.
 *
 * The steps of `spends`: `values` (the nullifiers and commitments of chunk `chunk` of `chunks` read), `levels` (the
 * saved levels of the trees read), `indexed-trees` (the trees hashed from the values: the first time only, minutes in a
 * large pool), `settling` (the saved base moved on, every 1,024 settled transitions) and `applying` (the transitions
 * after the base). `done` and `total` count the work of a step. */
export interface C7ScanProgress {
  phase: 'state' | 'rows' | 'reorganized' | 'sealed' | 'detecting' | 'verifying' | 'spends' | 'complete';
  height?: number; target?: number; strategy?: 'blocks' | 'spent-index' | 'pool-history' | 'pool-rows';
  chunk?: number; chunks?: number; kept?: number; dropped?: number;
  step?: 'values' | 'levels' | 'indexed-trees' | 'settling' | 'applying'; done?: number; total?: number;
}
/** Threads that test the view tags of records for one account (createC7ViewTagPool). */
export interface C7ViewTagPool {
  readonly threads: number;
  /** The places (0 to count - 1) of the 148-byte compact records whose view tag matches, in order. */
  matches(records: Uint8Array, count: number): Promise<number[]>;
  /** Stops the threads and wipes the key. */
  close(): void;
}
/** The places of the compact records whose view tag matches for this incoming view key. About one record in 256
 * that is not the account's matches as well: the scanner then tests each in full. */
export declare function c7ViewTagMatches(viewKey: Uint8Array, records: Uint8Array, count: number): number[];
/** View tag matching spread over `workers`: browser Workers started on `@neuraiproject/neurai-privacy/view-tag-worker`,
 * or Node workers that call serveC7ViewTags(parentPort). `viewKey` is `identity.incomingViewKey()`: it reads the notes
 * paid to the account and cannot spend them; give it only to threads of this application. */
export declare function createC7ViewTagPool(options: { viewKey: Uint8Array; workers: Array<Worker | any> }): C7ViewTagPool;
/** Answers the requests of createC7ViewTagPool on `port`: a worker's global scope, or Node's parentPort. */
export declare function serveC7ViewTags(port: any): void;
/** Where the scanner asks for a part of a sealed chunk before it asks the node. `hash` is the SHA-256 the node
 * listed for that part of chunk `index`; bytes with another hash are not used. */
export type C7PoolChunkSource = (chunk: { index: number; hash: string; poolId: string; part: 'state' | 'records' }) => Promise<Uint8Array | null> | Uint8Array | null;
/** Largest chunk file that `c7PoolChunkFiles` reads by default. */
export declare const MAX_C7_POOL_CHUNK_BYTES: number;
/** A chunk source that reads `<hash>.bin` under `baseUrl`, or what `fetchChunk(name)` answers. */
export declare function c7PoolChunkFiles(options: { baseUrl?: string; fetchChunk?: (name: string) => Promise<Response>; maxBytes?: number }): C7PoolChunkSource;
/** Fully validating trusted RPC is required; this scanner does not implement SPV.
 * `auto` (default) reads the buried part of the state thread from sealed chunks
 * (`getprivacypoolchunks`) and the rest in pages with `getprivacypoolupdates`,
 * as compact rows when the node serves them and as transactions otherwise, and
 * continues with `getspentinfo` when the node cannot serve pages; a node
 * without a spent index falls back to block replay.
 *
 * Errors with a `code`: `C7_STATE_DROPPED` (the kept state disagreed with the chain and was dropped; scan again),
 * `C7_HEAD_RACE` (another tab published first), `C7_CHAIN_MOVED` (the chain changed during the scan); the scanner
 * retries these itself a few times. `C7_INDEX_UNAVAILABLE`, `C7_CHUNKS_UNAVAILABLE`, `C7_ROWS_UNAVAILABLE` and
 * `C7_HISTORY_UNAVAILABLE` say what the node cannot serve for the strategy asked. */
export declare function scanC7Pool(options: { strategy?: 'auto' | 'blocks' | 'spent-index' | 'pool-history' | 'pool-rows' | 'pool-chunks'; rpc: PoolRpc;
  deployment: C7Deployment; identity: C7WalletIdentity;
  reserved?: Array<{ cm: string; nf: string }>; signal?: AbortSignal;
  /** Where the pool state is kept between sessions: the store of the operation journal. The head is encrypted with
   * the wallet's storage key; the other entries are public data named by their hash. */
  checkpointStore?: JournalStore;
  /** The pool state kept in memory: give the same object to every scan of a session. */
  pool?: C7PoolState;
  /** The height of the first block that can hold notes of this wallet. Older sealed history is not read for them. */
  birthHeight?: number | null;
  /** Time for reading older sealed history for the wallet's notes in this scan; the rest is read by later scans. */
  detectionBudgetMs?: number;
  /** Threads that test view tags while older sealed history is read for the wallet's notes: the scanner then tests in
   * full only the records whose tag matches. Without them, or when they fail, every record is tested here. */
  viewTags?: C7ViewTagPool | null;
  /** `provisional` returns before the spends of the pool are verified (`status.readyToPay` false). */
  until?: 'ready' | 'provisional';
  /** Called with the result before the spends of the pool are verified, for a balance to show while they are. */
  onState?: (scan: C7PoolScan) => void;
  /** Pool transitions per `getprivacypoolupdates` page (1 to 1000, default 20; each is about 15–25 kB raw). */
  historyPageLimit?: number;
  /** Compact rows per `getprivacypoolupdates` page (1 to 1000, default 1000; each is 37 to 609 bytes). */
  rowsPageLimit?: number;
  /** Sealed chunks are taken from here when it has them, and from the node otherwise. */
  chunkSource?: C7PoolChunkSource;
  onProgress?: (progress: C7ScanProgress) => void }): Promise<C7PoolScan>;

/** C7 TEST proof worker. Persistent reservations are supplied by the application. */
export declare function startC7PoolWorker(options: {
  scope?: PoolWorkerScope | any; snarkjs?: SnarkjsLike; manifest: C7PoolManifest;
  deployment: C7Deployment;
  domain: string; assetId: string; network?: 'testnet' | 'regtest';
  expectedGenesis: string; expectedCommitment: string;
  artifacts: C7Artifacts;
  fetchArtifact?: (path: string) => Promise<Response>; artifactBaseUrl?: string;
  /** Static copies of the sealed chunks of the pool history (`<hash>.bin`). Optional: the node serves them too. */
  fetchChunk?: (name: string) => Promise<Response>; chunkBaseUrl?: string;
  reservations: Array<{ cm: string; nf: string }>; maxArtifactBytes?: number; singleThread?: boolean; buildTransactions?: boolean; durableJournal?: boolean;
  /** Threads (2 to 64) that test view tags while older pool history is searched for the wallet's notes.
   * `spawnViewTagWorker()` starts one: a Worker on `@neuraiproject/neurai-privacy/view-tag-worker`. They are started
   * only through it, so `singleThread` (which removes the Worker constructor from the worker's scope while it runs)
   * does not stop them: keep the constructor in the closure before starting this worker. Where workers cannot be
   * started inside a worker, leave it out: the search runs in this thread. */
  viewTagThreads?: number; spawnViewTagWorker?: () => Worker | any;
}): { stop(): void };

/** Public-only relocation; callers must verify the proof and immutable intent first. */
export interface C7Packet {
  network: Uint8Array; pool: Uint8Array; operation: 'D' | 'T1' | 'T2' | 'T3' | 'W' | 'J2'; publics: Uint8Array[]; proof: Uint8Array;
  publication: Uint8Array; payout: Uint8Array; funding: Uint8Array; cms: Uint8Array[]; nfs: Uint8Array[]; fee: bigint; packetId: string;
}
export interface C7BuiltTransaction {
  raw: string; txid: string; packetId: string; form: string; feeAtomic: string; amountAtomic: string; reserveAtomic: string;
  inputPoints: Array<{ txid: string; vout: number }>; funding: { index: number; point: string; valueAtomic: string; script: string } | null;
  intent: C7Intent; transcript: string; poolSequence: number | null;
}
export declare function readC7Packet(packet: Uint8Array, options: { kind?: 'xna'; manifest: C7OperationManifest }): C7Packet;
/** A transition of the pool from its birth, for callers that read the pool themselves. */
export interface C7PoolEvent { form: string; cms: string[]; nfs: string[]; rootIndex: number | null }
/** Builds the transaction on the state the scan read: the public trees come from `scan.pool` (kept between
 * transactions, with only what was confirmed since applied) or from `scan.events`, and their opening must be
 * `scan.opening`. `poolSequence` is the transition the transaction follows. */
export declare function buildC7Transaction(options: { packet: Uint8Array;
  scan: Pick<C7PoolScan, 'opening' | 'statePoint' | 'reserveAtomic' | 'reservePoint' | 'reserveScript'> & ({ pool: C7PoolState; sequence?: number } | { events: C7PoolEvent[]; sequence?: number });
  manifest: C7PoolManifest; deployment: C7Deployment; funding?: { point: string; valueAtomic: string; script: string } }): Promise<C7BuiltTransaction>;

/** Deprecated names, kept for one release: the same functions as their C7 names. */
export {
  startC7PoolWorker as startC6PoolWorker, createC7JoinWallet as createC6JoinWallet, createC7OperationWallet as createC6OperationWallet,
  scanC7Pool as scanC6Pool, readC7Packet as readC6Packet, buildC7Transaction as buildC6Transaction,
};
/** @deprecated Renamed to C7JoinManifest. */ export type C6JoinManifest = C7JoinManifest;
/** @deprecated Renamed to C7JoinNote. */ export type C6JoinNote = C7JoinNote;
/** @deprecated Renamed to C7JoinRequest. */ export type C6JoinRequest = C7JoinRequest;
/** @deprecated Renamed to C7JoinPrepared. */ export type C6JoinPrepared = C7JoinPrepared;
/** @deprecated Renamed to C7ProofResult. */ export type C6JoinResult = C7ProofResult;
/** @deprecated Renamed to C7JoinWallet. */ export type C6JoinWallet = C7JoinWallet;
/** @deprecated Renamed to C7OperationManifest. */ export type C6OperationManifest = C7OperationManifest;
/** @deprecated Renamed to C7OperationContext. */ export type C6OperationContext = C7OperationContext;
/** @deprecated Renamed to C7DepositRequest. */ export type C6DepositRequest = C7DepositRequest;
/** @deprecated Renamed to C7TransferRequest. */ export type C6TransferRequest = C7TransferRequest;
/** @deprecated Renamed to C7WithdrawalRequest. */ export type C6WithdrawalRequest = C7WithdrawalRequest;
/** @deprecated Renamed to C7OperationPrepared. */ export type C6OperationPrepared = C7OperationPrepared;
/** @deprecated Renamed to C7OperationWallet. */ export type C6OperationWallet = C7OperationWallet;
/** @deprecated Renamed to C7RecoveredNote. */ export type C6RecoveredNote = C7RecoveredNote;
/** @deprecated Renamed to C7PoolScan. */ export type C6PoolScan = C7PoolScan;
/** @deprecated Renamed to C7Packet. */ export type C6Packet = C7Packet;
/** @deprecated Renamed to C7BuiltTransaction. */ export type C6BuiltTransaction = C7BuiltTransaction;
