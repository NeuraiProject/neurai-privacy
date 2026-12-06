/* Main-thread entry: public data only, no private keys or notes. Safe to load in any page. */
export { createWalletServiceRpc } from './wallet-service-rpc.js';
export { ATOMIC_PER_XNA, MAX_ATOMIC, rpcAmountToSatoshis, parseXna, formatXna } from './amounts.js';
export { LEGACY_P2PKH, POOL_READ_RPC_METHODS, isPoolReadRpc, assertPoolChain, confirmedPoolCoins, checkPoolCoin,
  withdrawalScript, recheckInputs, admitTransaction, inspectFundingTransaction, publishTransaction,
  publicationStatus } from './pool-client.js';
export { validateC7Deployment, c7Intent } from './c7-deployment.js';
export { POOL_FORMS, WORK_WEIGHT_PER_POSEIDON_PERMUTATION, POOL_MIN_RELAY_FEE_PER_KVB, poolPoseidonWork, poolVirtualSize,
  poolRequiredFee, assertPoolFee } from './pool-fee.js';
export { IndexedDbJournalStore } from './journal-store.js';
export { C7WorkerClient } from './c7-worker-client.js';
export { C7_BIRTH_MARGIN, c7WalletBirth, C7_CHUNK_STATE_BYTES, C7_CHUNK_RECORDS_BYTES, c7PoolDownloadEstimate } from './c7-birth.js';

// Deprecated names, kept for one release: they are the same objects as their C7 names.
export { IndexedDbJournalStore as IndexedDbSponsorStore } from './journal-store.js';
export { C7WorkerClient as C6WorkerClient } from './c7-worker-client.js';
