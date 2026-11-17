import test from 'node:test';
import assert from 'node:assert/strict';
import {
  POOL_FORMS, WORK_WEIGHT_PER_POSEIDON_PERMUTATION, POOL_MIN_RELAY_FEE_PER_KVB, poolPoseidonWork, poolVirtualSize,
  poolRequiredFee, assertPoolFee, admitTransaction,
} from '../src/index.js';

test('Poseidon work by form: the node\'s values', () => {
  // C6PoseidonWork in the node; D0 and T2 are the work measured on testnet
  // for C7 (339 and 701), J2 the regtest metric of a C6 join (568 + 69).
  const expected = { D0: 339, D1: 339, T1: 503, T2: 701, T3: 899, W_partial_no_change: 173, W_partial_change: 504,
    W_full_no_change: 173, J2: 637 };
  assert.deepEqual(Object.keys(expected), [...POOL_FORMS]);
  for (const [form, work] of Object.entries(expected)) assert.equal(poolPoseidonWork(form), work, form);
  assert.throws(() => poolPoseidonWork('T4'), /Unknown pool transaction form/);
  assert.equal(WORK_WEIGHT_PER_POSEIDON_PERMUTATION, 80);
});

test('virtual size: the larger of the size without work and the work', () => {
  assert.equal(poolVirtualSize('D'), 6780);                                   // 339 x 80 / 4
  assert.equal(poolVirtualSize('D', { pqFunding: true }), 6780);              // the work still decides
  assert.equal(poolVirtualSize('T2'), 14020);
  assert.equal(poolVirtualSize('T3'), 17980);
  assert.equal(poolVirtualSize('J2'), 12740);
  assert.equal(poolVirtualSize('W'), 10080);                                  // costliest form: with change
  assert.equal(poolVirtualSize('W', { form: 'W_partial_change' }), 10080);
  assert.equal(poolVirtualSize('W', { form: 'W_full_no_change' }), 4800);     // 3,460 of work, below the size
  assert.throws(() => poolVirtualSize('W', { form: 'T1' }), /not a W transaction/);
  assert.throws(() => poolVirtualSize('X'), /Unknown pool operation/);
});

test('required fee: 0.1 XNA is short from T1 on at the minimum relay fee', () => {
  assert.equal(POOL_MIN_RELAY_FEE_PER_KVB, 1000000n);
  assert.equal(poolRequiredFee('D'), 6780000n);
  assert.equal(poolRequiredFee('T1'), 10060000n);                             // 503 x 20 vbytes
  assert.equal(poolRequiredFee('T2'), 14020000n);
  assert.equal(poolRequiredFee('W', { form: 'W_full_no_change' }), 4800000n);
  assert.equal(poolRequiredFee('T2', { feeRatePerKvB: 2000000n }), 28040000n);
  assert.equal(poolRequiredFee('T2', { feeRatePerKvB: '1000001' }), 14020015n);  // rounded up
  assert.throws(() => poolRequiredFee('T2', { feeRatePerKvB: -1n }), /Negative fee rate/);
});

test('assertPoolFee refuses a short level before proving', () => {
  assert.throws(() => assertPoolFee('T2', '10000000'),
    /pool fee \(0\.1 XNA\) does not cover the network fee of this T2 transaction \(0\.1402 XNA for 14020 vbytes/);
  assert.equal(assertPoolFee('T2', '20000000'), 14020000n);
  assert.equal(assertPoolFee('W', 10000000n, { form: 'W_partial_no_change' }), 4800000n);
  assert.throws(() => assertPoolFee('W', 10000000n, { form: 'W_partial_change' }), /W_partial_change transaction/);
});

test('admitTransaction reports the size the node priced', async () => {
  const rpc = async method => {
    assert.equal(method, 'testmempoolaccept');
    return [{ txid: '00'.repeat(32), allowed: false, vsize: 14020, 'reject-reason': '66: min relay fee not met' }];
  };
  await assert.rejects(admitTransaction(rpc, '00'),
    /66: min relay fee not met \(14020 vbytes with the script work; choose a higher fee\)/);
  const other = async () => [{ allowed: false, 'reject-reason': '18: txn-mempool-conflict' }];
  await assert.rejects(admitTransaction(other, '00'), /^Error: 18: txn-mempool-conflict$/);
});
