/* What an application asks the node before the first synchronisation of a C7 wallet: the birth block of wallet words
 * it makes now (no note of that wallet can be older, so the records of older pool history need not be read or
 * tested), and about how much the first reading downloads. */
import { validateC7Deployment } from './c7-deployment.js';

/** Blocks below the tip at which the birth block is taken: a reorganization shorter than this cannot move a payment
 * to the new wallet below it. */
export const C7_BIRTH_MARGIN = 10;

/** The birth block for wallet words made now: the block C7_BIRTH_MARGIN below the tip of the node the wallet trusts,
 * as {height, hash}. `rpc(method, params)` answers that node's RPC. Give it to openJournal({create: true, birth})
 * when the application has just made the words; never for imported words, which may have received notes before. */
export async function c7WalletBirth(rpc, { margin = C7_BIRTH_MARGIN } = {}) {
  if (typeof rpc !== 'function' || !Number.isSafeInteger(margin) || margin < 0) throw Error('C7 birth: options');
  const tip = await rpc('getblockcount', []);
  if (!Number.isSafeInteger(tip) || tip < 0) throw Error('C7 birth: tip');
  const height = Math.max(0, tip - margin), hash = await rpc('getblockhash', [height]);
  if (typeof hash !== 'string' || !/^[0-9a-f]{64}$/.test(hash)) throw Error('C7 birth: block hash');
  return { height, hash };
}

/** Bytes a sealed chunk of 1,024 transitions takes on average in a busy pool: its state part, which every wallet reads,
 * and its records part, read once to find the notes of a wallet. Estimates, for a warning before a download. */
export const C7_CHUNK_STATE_BYTES = 100000;
export const C7_CHUNK_RECORDS_BYTES = 250000;

/** About how many bytes the first synchronisation of a wallet downloads from the sealed history of the pool: every
 * state part, and the records parts of the chunks that end at or after `birthHeight` (all of them without one), as
 * {chunks, bytes}. Null when the node serves no sealed chunks: the history then comes in larger forms. For a warning
 * before a large download over mobile data; a wallet that read the pool before downloads only what is new. */
export async function c7PoolDownloadEstimate(rpc, deployment, { birthHeight = null } = {}) {
  if (typeof rpc !== 'function' || !(birthHeight === null || (Number.isSafeInteger(birthHeight) && birthHeight >= 0))) throw Error('C7 download estimate: options');
  const [txid, vout] = validateC7Deployment(deployment).anchor.outpoint.split(':');
  let list;
  try { list = await rpc('getprivacypoolchunks', [{ txid, vout: Number(vout) }, 0]); } catch { return null; }
  // The format of the chunks c7-pool-format.js reads (C7_COMPACT_FORMAT), named here to keep the client small.
  if (list?.format !== 'c7-compact-v2' || !Array.isArray(list.chunks)) return null;
  const searched = list.chunks.filter(c => birthHeight === null || !(c?.last_height < birthHeight)).length;
  return { chunks: list.chunks.length, bytes: list.chunks.length * C7_CHUNK_STATE_BYTES + searched * C7_CHUNK_RECORDS_BYTES };
}
