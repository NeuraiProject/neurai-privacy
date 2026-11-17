/* Poseidon work and minimum network fee of pool transactions.
 *
 * From the NIP-028 height on (testnet from block 10) the script work of a
 * transaction counts in its virtual size: each Poseidon permutation weighs 80,
 * so a block's budget of 100,000 permutations weighs a full block of
 * 8,000,000. A pool transaction runs the public-tree transition, which
 * OP_ZKVERIFY charges before it checks the proof, and the OP_POSEIDON of its
 * leaf over public data: the publication hash and the deposit or payout
 * digest. Both depend on the form alone, so the minimum fee is known before
 * proving. Mirrors C6PoseidonWork and PortableTransitionWork of the node.
 */
import { formatXna } from './amounts.js';

export const POOL_FORMS = Object.freeze(['D0', 'D1', 'T1', 'T2', 'T3', 'W_partial_no_change', 'W_partial_change',
  'W_full_no_change', 'J2']);
/** Weight of one Poseidon permutation from the NIP-028 height on. */
export const WORK_WEIGHT_PER_POSEIDON_PERMUTATION = 80;
/** The node's default minimum relay fee: 0.01 XNA per 1,000 vbytes, in satoshis. */
export const POOL_MIN_RELAY_FEE_PER_KVB = 1000000n;

const PUBLICATION_SIZE = 4096;
const permutations = bytes => Math.floor(bytes / 62) + 1;
const ascii = text => new TextEncoder().encode(text).length;

/** Permutations OP_ZKVERIFY charges for the transition of `form` (profile 3). */
function transitionWork(index) {
  const outputs = index < 2 || index === 6 || index === 8 ? 1 : index < 5 ? index - 1 : 0;
  const spend = index >= 2 ? 1 : 0, nullifiers = index === 8 ? 2 : spend;
  return 6 + 134 * nullifiers + 198 * outputs + 32 * spend + 64 * (outputs > 0 ? 1 : 0) + (index < 2 ? 1 : 0);
}

/** Poseidon permutations a pool transaction of `form` ('D0' .. 'J2') runs. */
export function poolPoseidonWork(form) {
  const index = POOL_FORMS.indexOf(form);
  if (index < 0) throw new Error('Unknown pool transaction form: ' + form);
  let work = transitionWork(index);
  // The leaf hashes the publication in two halves after its tag; withdrawals
  // without a publication commit to a constant instead.
  if (form !== 'W_partial_no_change' && form !== 'W_full_no_change') {
    const tag = form === 'J2' ? ascii('NeuraiPoolC6/J2/data\x01') : ascii('NIP045/dat\x03');
    work += permutations(tag) + 2 * permutations(32 + PUBLICATION_SIZE / 2);
  }
  // Deposit digest: tag, amount (8 bytes) and commitment.
  if (form === 'D0' || form === 'D1') work += permutations(ascii('NIP045/dep\x01') + 8 + 32);
  // Payout digest: tag, a one-byte length and the payout script (34 bytes at most).
  if (form.startsWith('W_')) work += permutations(ascii('NeuraiPoolC6/pay\x01') + 1 + 34);
  return work;
}

/** Virtual sizes without the script work, measured on testnet and rounded up
 *  (they depend only on the form); deposits include a signed P2PKH or ECDSA
 *  funding input, and a PQ one adds about 1,000. */
const BASE_VSIZE = Object.freeze({ D: 4100, W: 4800, T1: 4600, T2: 5400, T3: 6200, J2: 6200 });
const OPERATION_FORMS = Object.freeze({ D: ['D0', 'D1'], W: ['W_partial_no_change', 'W_partial_change', 'W_full_no_change'],
  T1: ['T1'], T2: ['T2'], T3: ['T3'], J2: ['J2'] });

/**
 * Virtual size of the transaction of an operation ('D', 'W', 'T1'..'T3',
 * 'J2'), with its Poseidon work. `form` narrows it to one form (a withdrawal
 * with change is 'W_partial_change'); otherwise the costliest form counts.
 */
export function poolVirtualSize(operation, { form, pqFunding = false } = {}) {
  const forms = OPERATION_FORMS[operation];
  if (!forms) throw new Error('Unknown pool operation: ' + operation);
  if (form !== undefined && !forms.includes(form)) throw new Error(`Form ${form} is not a ${operation} transaction`);
  const work = Math.max(...(form === undefined ? forms : [form]).map(poolPoseidonWork));
  const base = BASE_VSIZE[operation] + (operation === 'D' && pqFunding ? 1000 : 0);
  return Math.max(base, Math.ceil(work * WORK_WEIGHT_PER_POSEIDON_PERMUTATION / 4));
}

/**
 * Minimum pool fee, in satoshis, that pays the network for the transaction of
 * an operation at `feeRatePerKvB` (satoshis per 1,000 vbytes; the node's
 * minimum relay fee by default). Pass the node's current rate, which also
 * reflects a full mempool, and add a margin for a fee level to keep holding.
 */
export function poolRequiredFee(operation, { feeRatePerKvB = POOL_MIN_RELAY_FEE_PER_KVB, form, pqFunding = false } = {}) {
  const rate = BigInt(feeRatePerKvB);
  if (rate < 0n) throw new Error('Negative fee rate');
  const vsize = BigInt(poolVirtualSize(operation, { form, pqFunding }));
  return (vsize * rate + 999n) / 1000n;
}

/** Throws before proving when `fee` (satoshis) cannot pay the network. */
export function assertPoolFee(operation, fee, options = {}) {
  const required = poolRequiredFee(operation, options);
  if (BigInt(fee) < required) {
    const vsize = poolVirtualSize(operation, options);
    throw new Error(`The pool fee (${formatXna(BigInt(fee))} XNA) does not cover the network fee of this ` +
      `${options.form ?? operation} transaction (${formatXna(required)} XNA for ${vsize} vbytes with its Poseidon work); ` +
      'choose a higher fee');
  }
  return required;
}
