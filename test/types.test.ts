import {
  C7WalletIdentity, C7_PROFILE, C7_COMPACT_RECORD_BYTES, c7CompactRecord, decodeC7Address, type RecipientDescriptor, type NzkPoolScope,
  type NzkAddressRef, type C7Descriptor,
} from '../src/index.js';
import { createWalletServiceRpc, type WalletServiceHello, type WalletServiceReply, type PoolRpc } from '../src/client.js';
import { C7WorkerClient, C6WorkerClient, IndexedDbJournalStore, IndexedDbSponsorStore, confirmedPoolCoins, publishTransaction,
  validateC7Deployment, c7Intent, type ReceivingInfo, type C7Deployment, type JournalStore } from '../src/client.js';
import { startC7PoolWorker, scanC7Pool, c7PoolChunkFiles, buildC7Transaction, C7PoolState, C7MemoryStore, readC7Packet, describeReceiving, loadVerifiedArtifact,
  createC7OperationWallet, createC7ViewTagPool, c7ViewTagMatches, serveC7ViewTags, type SnarkjsLike, type C7PoolManifest, type C7PoolScan, type C6PoolScan,
  type C7PoolChunkSource, type C7ScanStatus, type C7BuiltTransaction, type C7ViewTagPool } from '../src/worker.js';
import { c7WalletBirth, C7_BIRTH_MARGIN, type C7WorkerScan, type C7WalletBirth } from '../src/client.js';

const serviceHello: WalletServiceHello = {protocol: 'wss/2', exact_amounts: true, genesis_hash: 'a'.repeat(64),
  wallet_rpc: {methods: ['getblock'], amounts: 'rpc-native-units', numeric_encoding: 'safe-number-or-string'}};
const serviceRpc: PoolRpc = createWalletServiceRpc({hello: serviceHello, expectedGenesis: 'a'.repeat(64),
  request: async (_method, _params): Promise<WalletServiceReply> => ({result: null})});
// @ts-expect-error The expected chain must be independently pinned.
createWalletServiceRpc({hello: serviceHello, request: async () => ({result: null})});
void serviceRpc;

async function c7CompileOnly(deployment: C7Deployment, manifest: C7PoolManifest, snarkjs: SnarkjsLike, worker: Worker) {
  const scope: NzkPoolScope = { network: 'testnet', domain: '00'.repeat(32), assetId: '11'.repeat(32) };
  const identity = await C7WalletIdentity.fromMnemonic({ family: 'legacy', mnemonic: 'words', passphrase: '', zkPassphrase: '',
    account: 0, domain: scope.domain, assetId: scope.assetId, network: scope.network });
  const address: string = identity.addressAt(0, identity.currentIndex());
  const descriptor: C7Descriptor = decodeC7Address(address, scope);
  const plain: RecipientDescriptor = descriptor;
  const scan: C7PoolScan = await scanC7Pool({ rpc: serviceRpc, deployment: validateC7Deployment(deployment), identity, strategy: 'spent-index' });
  const old: C6PoolScan = scan;
  const rows: C7PoolScan = await scanC7Pool({ rpc: serviceRpc, deployment: validateC7Deployment(deployment), identity,
    strategy: 'pool-rows', rowsPageLimit: 500 });
  await scanC7Pool({ rpc: serviceRpc, deployment, identity, strategy: 'pool-chunks', chunkSource: c7PoolChunkFiles({ baseUrl: 'https://files.example/pool/' }) });
  const source: C7PoolChunkSource = async ({ index, hash, poolId, part }) => index < 0 || hash + poolId === '' || part === 'records' ? null : new Uint8Array(0);
  await scanC7Pool({ rpc: serviceRpc, deployment, identity, chunkSource: source });
  // A balance to show while the spends are verified, and older history read for notes within a time budget.
  const status: C7ScanStatus = rows.status;
  const ready: boolean = status.readyToPay && status.spendsVerified && status.detectionComplete;
  const from: number = status.detectedFrom;
  await scanC7Pool({ rpc: serviceRpc, deployment, identity, birthHeight: 1000, detectionBudgetMs: 2000, until: 'provisional',
    onState: shown => { const balance: string = shown.balanceAtomic; void balance; }, onProgress: p => { const phase: string = p.phase; void phase; } });
  // @ts-expect-error The scan stops before or after the spends are verified, nowhere else.
  await scanC7Pool({ rpc: serviceRpc, deployment, identity, until: 'detected' });
  const spentAt: number | undefined = rows.spent[0]?.sequence;
  const found = await rows.transitionWith({ nfs: ['00'.repeat(32)], cms: [], from: 3 });
  const where2: string | null | undefined = found?.txid;
  const isSpent: boolean = await rows.spentNullifier('00'.repeat(32));
  const compact: Uint8Array = c7CompactRecord(new Uint8Array(230));
  const compactBytes: 148 = C7_COMPACT_RECORD_BYTES;
  // @ts-expect-error Rows are a strategy of the scanner, not a format option.
  await scanC7Pool({ rpc: serviceRpc, deployment: validateC7Deployment(deployment), identity, strategy: 'compact' });
  const where: NzkAddressRef | undefined = scan.notes[0]?.address;
  const receiving: ReceivingInfo = describeReceiving(identity, scan);
  const wallet = createC7OperationWallet({ expectedGenesis: manifest.network, expectedCommitment: manifest.commitment });
  const plan = identity.prepareC7Transfer(wallet, { manifest, fee: '10000000', consumed: scan.notes[0]!, operation: 'T1',
    outputs: [{ isChange: true, amountAtomic: '1' }] });
  const proved = await wallet.prove(plan, { api: snarkjs, wasm: new Uint8Array(), zkey: new Uint8Array(), vk: {} });
  await scan.notePath(scan.notes[0]!);
  const built: C7BuiltTransaction = await buildC7Transaction({ packet: proved.packet, scan, manifest, deployment });
  const after: number | null = built.poolSequence;
  // One object for the scans of a session keeps the pool state between them; a store keeps it between sessions.
  const pool = new C7PoolState();
  const lent: C7PoolScan = await scanC7Pool({ rpc: serviceRpc, deployment, identity, pool, checkpointStore: new C7MemoryStore() });
  const again: string = (await buildC7Transaction({ packet: proved.packet, scan: lent, manifest, deployment })).raw;
  // @ts-expect-error The builder answers a promise.
  const notYet: string = buildC7Transaction({ packet: proved.packet, scan: lent, manifest, deployment }).raw;
  // @ts-expect-error The state is the pool the scan read, or the transitions of the pool.
  await buildC7Transaction({ packet: proved.packet, scan: { ...lent, pool: undefined }, manifest, deployment });
  const intent: string = c7Intent(built.raw, deployment).operationId;
  if (readC7Packet(proved.packet, { manifest }).operation !== 'T1') throw new Error('operation');
  // @ts-expect-error The scanner needs a C7 wallet identity.
  await scanC7Pool({ rpc: serviceRpc, deployment, identity: {} });
  const store: JournalStore = new IndexedDbJournalStore({ name: 'neurai-c7-private-journal-v1' });
  const legacyStore: IndexedDbJournalStore = new IndexedDbSponsorStore();
  const removable: (key: string) => Promise<void> = new IndexedDbJournalStore().remove;
  const client = new C7WorkerClient({ worker, rpc: serviceRpc, store, onStage: (message, progress) => void [message, progress],
    onScan: reply => { const shown: C7WorkerScan = reply.result; const offered: string = shown.spendableAtomic; void offered; } });
  const legacyClient: C6WorkerClient = client;
  await client.derive({ family: 'ecdsa', mnemonic: 'words' });
  await client.derive({ family: 'ecdsa', mnemonic: 'words', birthHeight: 120000 });
  // @ts-expect-error Missing explicit family.
  await client.derive({ mnemonic: 'words' });
  // The birth block of words the application has just made goes into a new history.
  const birth: C7WalletBirth = await c7WalletBirth(serviceRpc, { margin: C7_BIRTH_MARGIN });
  await client.openJournal({ create: true, birth });
  // A scan that searches older history for notes for a few seconds at most; the next one goes on.
  await client.scan({ detectionBudgetMs: 3000 });
  // @ts-expect-error The budget is in milliseconds.
  await client.scan({ detectionBudgetMs: '3s' });
  // View tags tested in other threads, by the scanner or by the worker.
  const tags: C7ViewTagPool = createC7ViewTagPool({ viewKey: identity.incomingViewKey(), workers: [worker] });
  const places: number[] = await tags.matches(new Uint8Array(148), 1);
  const direct: number[] = c7ViewTagMatches(identity.incomingViewKey(), new Uint8Array(148), 1);
  await scanC7Pool({ rpc: serviceRpc, deployment, identity, viewTags: tags, onProgress: p => { const step: string | undefined = p.step; void step; } });
  tags.close();
  // @ts-expect-error The view key is bytes.
  createC7ViewTagPool({ viewKey: 'key', workers: [worker] });
  serveC7ViewTags({ postMessage() {}, onmessage: null });
  const coins = await confirmedPoolCoins(serviceRpc, [], { baseCurrency: 'XNA' });
  const txid: string = await publishTransaction(serviceRpc, { genesis: 'a'.repeat(64) }, { raw: built.raw, txid: built.txid, points: built.inputPoints });
  const bytes = await loadVerifiedArtifact({ path: 'D.zkey', artifacts: { files: {} }, fetchArtifact: p => fetch(p) });
  startC7PoolWorker({ manifest, deployment, domain: scope.domain, assetId: scope.assetId, expectedGenesis: manifest.network,
    expectedCommitment: manifest.commitment, artifacts: { files: {}, forms: {} as any }, artifactBaseUrl: '/privacy-c7/', reservations: [] }).stop();
  startC7PoolWorker({ manifest, deployment, domain: scope.domain, assetId: scope.assetId, expectedGenesis: manifest.network,
    expectedCommitment: manifest.commitment, artifacts: { files: {}, forms: {} as any }, artifactBaseUrl: '/privacy-c7/', reservations: [], singleThread: false,
    viewTagThreads: 4, spawnViewTagWorker: () => new Worker('view-tag-worker.js', { type: 'module' }) }).stop();
  if (manifest.profile !== C7_PROFILE) throw new Error('profile');
  void [plain, old, where, receiving, intent, legacyStore, legacyClient, coins, txid, bytes, ready, from, spentAt, where2, isSpent, after, again, notYet, removable, places, direct];
}
void c7CompileOnly;

import './c7-join-types.test.js';
import './c7-operation-types.test.js';
