/* C7 notes against the vectors of the Neurai-DePIN reference (contrib/privacypool/privacy-c7,
 * src/test/data/privacy_c7_vectors.json): every intermediate value, both scanners, the
 * negative cases with their reason, nzk v3 addresses and C7 publications. The compact rows
 * of the pool history and their records come from src/test/data/privacy_pool_rows.json
 * (c7-compact-v2; c7-compact-rows-v1.json keeps the rows of nodes from before 2026-12), and
 * the two parts of sealed chunks from src/test/data/privacy_pool_chunks.json. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as sdk from '../src/index.js';
import { decodeC7Publication, encodeC7Publication } from '../src/c7-publication.js';
import { createHash } from 'node:crypto';
import { C7_COMPACT_FORMAT, decodeC7CompactRow } from '../src/c7-scan.js';
import { C7_COMPACT_FORMAT_V1, encodeC7CompactRow, decodeC7StatePart, encodeC7StatePart, decodeC7RecordsPart, encodeC7RecordsPart } from '../src/c7-pool-format.js';

const v = JSON.parse(readFileSync(new URL('./fixtures/c7-vectors.json', import.meta.url)));
const compact = JSON.parse(readFileSync(new URL('./fixtures/c7-compact-rows.json', import.meta.url)));
const compactV1 = JSON.parse(readFileSync(new URL('./fixtures/c7-compact-rows-v1.json', import.meta.url)));
const chunkVectors = JSON.parse(readFileSync(new URL('./fixtures/c7-pool-chunks.json', import.meta.url)));
const hex = b => Buffer.from(b).toString('hex');
const unhex = s => new Uint8Array(Buffer.from(s, 'hex'));
const inst = v.instance;
const scope = { network: 'testnet', domain: inst.domain, assetId: inst.asset_id };
const accounts = Object.fromEntries(v.accounts.map(a => [a.name,
  new sdk.C7Account(unhex(a.R), { family: a.family, account: a.account, domain: inst.domain, assetId: inst.asset_id })]));
const outcome = (fn, accept) => { try { fn(); return accept; } catch (e) { if (e instanceof sdk.C7Error) return e.reason; throw e; } };

test('C7 instance derivation', () => {
  const domain = sdk.c7PoolDomain({ genesis: inst.genesis, emission: `${inst.emission_txid}:${inst.emission_vout}`, identity: inst.identity });
  assert.equal(hex(domain), inst.domain);
  assert.equal(hex(sdk.c7XnaAssetId()), inst.asset_id);
  assert.equal(hex(sdk.c7Context(domain, sdk.c7XnaAssetId())), inst.ctx);
  assert.equal(hex(sdk.c7InstanceTag(domain, sdk.c7XnaAssetId())), inst.instance_tag);
  for (const identity of ['', 'A'.repeat(65), 'C7 TEST#POOL']) {
    assert.throws(() => sdk.c7PoolDomain({ genesis: inst.genesis, emission: `${inst.emission_txid}:3`, identity }));
  }
});

test('C7 addresses: keys, diversifiers, G_d, pk_d and nzk v3 text', () => {
  for (const a of v.addresses) {
    const descriptor = accounts[a.account].descriptor(a.branch, a.index);
    assert.equal(descriptor.owner, a.owner);
    assert.equal(descriptor.d, a.d);
    assert.equal(descriptor.view_pub, a.pk_d);
    assert.equal(sdk.encodeC7Address(descriptor, 'testnet'), a.text);
    assert.deepEqual(sdk.decodeC7Address(a.text, scope), descriptor);
    assert.equal(sdk.isC7Descriptor(descriptor), true);
  }
  for (const bad of v.addresses_invalid) {
    assert.equal(outcome(() => sdk.decodeC7Address(bad.text, scope), 'accepted'), bad.reason, bad.name);
  }
  assert.throws(() => accounts.A.descriptor(2, 0));
  assert.throws(() => accounts.A.descriptor(0, 2 ** 31));
});

test('C7 notes: sealing, both scanners and nullifiers', () => {
  for (const n of v.notes) {
    const account = accounts[n.to.account], descriptor = account.descriptor(n.to.branch, n.to.index);
    const sealed = sdk.sealC7Note({ descriptor, amountAtomic: n.amount, rho: unhex(n.rho) });
    assert.equal(hex(sealed.note), n.note);
    assert.equal(hex(sealed.cm), n.cm);
    assert.equal(hex(sealed.record), n.record);
    for (const checkTag of [true, false]) {
      const received = account.scan(unhex(n.record), unhex(n.cm), { full: false, checkTag });
      assert.deepEqual([received.status, received.ownership, received.chain, received.index, String(received.amountAtomic)],
        [n.receive_scan.status, n.receive_scan.ownership, n.receive_scan.branch, n.receive_scan.index, n.receive_scan.amount]);
    }
    const owned = account.scan(unhex(n.record), unhex(n.cm));
    assert.equal(owned.status, 'owned');
    assert.equal(hex(owned.nf), n.full_scan.nf);
    for (const [name, other] of Object.entries(accounts)) {
      if (name === n.to.account) continue;
      assert.ok(['vtag-mismatch', 'aead-failed'].includes(outcome(() => other.scan(unhex(n.record), unhex(n.cm)), 'owned')));
    }
  }
});

test('C7 negatives fail for the expected reason in both scanners', () => {
  assert.ok(v.negatives.length >= 22);
  for (const n of v.negatives) {
    const account = accounts[n.account], record = unhex(n.record), cm = unhex(n.cm);
    assert.equal(outcome(() => account.scan(record, cm, { full: false }), 'received'), n.receive, n.name + ' (receive-only)');
    assert.equal(outcome(() => account.scan(record, cm), 'owned'), n.full, n.name + ' (full)');
  }
});

test('C7 compact records give the note of the whole record', () => {
  for (const n of v.notes) {
    const account = accounts[n.to.account], record = unhex(n.record), cm = unhex(n.cm), short = sdk.c7CompactRecord(record);
    assert.equal(short.length, sdk.C7_COMPACT_RECORD_BYTES);
    assert.equal(hex(short), n.vtag.toString(16).padStart(2, '0') + n.epk + n.ct.slice(2 * 65, 2 * 180));
    assert.deepEqual(account.scan(short, cm), account.scan(record, cm));
    assert.deepEqual(account.scan(short, cm, { full: false, checkTag: false }), account.scan(record, cm, { full: false }));
  }
  assert.equal(outcome(() => sdk.c7CompactRecord(unhex(v.notes[0].record).subarray(1)), 'compact'), 'record-length');
  assert.equal(outcome(() => sdk.c7CompactRecord(Uint8Array.of(1, ...unhex(v.notes[0].record).subarray(1))), 'compact'), 'record-version');
});

test('C7 compact records: both scanners agree with the reference on every shared record', () => {
  assert.equal(compact.format, C7_COMPACT_FORMAT);
  assert.equal(compact.records.length, v.notes.length + v.negatives.length - 2, 'every record that a row can carry');
  const changed = {};
  for (const r of compact.records) {
    const account = accounts[r.account], record = unhex(r.compact), cm = unhex(r.cm);
    assert.equal(outcome(() => account.scan(record, cm, { full: false }), 'received'), r.receive, r.name + ' (receive-only)');
    assert.equal(outcome(() => account.scan(record, cm), 'owned'), r.full, r.name + ' (full)');
    if (r.receive === 'received') {
      const found = account.scan(record, cm, { full: false });
      assert.deepEqual([found.chain, found.index, String(found.amountAtomic)], [r.branch, r.index, r.amount]);
    }
    if (r.full === 'owned') assert.equal(hex(account.scan(record, cm).nf), r.nf);
    const whole = v.negatives.find(n => n.name === r.name);
    if (whole && whole.full !== r.full) changed[r.name] = r.full;
  }
  // Without the authentication tag the same records are refused by the checks of the note itself.
  assert.deepEqual(changed, { 'ct-altered': 'cm-mismatch', 'cm-other-in-publication': 'cm-mismatch', 'note-other-instance': 'cm-mismatch',
    'vtag-collision': 'note-malformed' });
});

test('C7 compact records: every bit that a row keeps is checked', () => {
  const n = v.notes[0], account = accounts[n.to.account], cm = unhex(n.cm), short = sdk.c7CompactRecord(unhex(n.record));
  assert.equal(account.scan(short, cm).status, 'owned');
  const reasons = new Set();
  for (let bit = 0; bit < 8 * short.length; bit++) {
    const altered = short.slice();
    altered[bit >> 3] ^= 1 << (bit & 7);
    const reason = outcome(() => account.scan(altered, cm), 'owned');
    assert.notEqual(reason, 'owned', 'bit ' + bit);
    reasons.add(reason);
    // Without the view tag filter (its byte is then not read) the note still has to be the one that was committed.
    if (bit % 8 === 0 && bit >= 8) assert.notEqual(outcome(() => account.scan(altered, cm, { full: false, checkTag: false }), 'received'), 'received', 'bit ' + bit);
  }
  for (const reason of ['vtag-mismatch', 'pk_d-mismatch', 'epk-mismatch', 'cm-mismatch']) assert.ok(reasons.has(reason), reason);
  assert.equal(outcome(() => account.scan(short, unhex(v.notes[1].cm)), 'owned'), 'cm-mismatch');
  for (const size of [147, 149, 229, 231]) assert.equal(outcome(() => account.scan(new Uint8Array(size), cm), 'owned'), 'record-length');
});

test('C7 compact rows: one row per form of the shared vectors', () => {
  assert.deepEqual(compact.rows.map(r => r.row.length / 2), [213, 213, 249, 429, 609, 37, 249, 37, 281]);
  for (const r of compact.rows) {
    const row = decodeC7CompactRow(unhex(r.row));
    assert.deepEqual([row.form, row.rootIndex, row.nfs.map(hex), row.cms.map(hex), row.noteRoot && hex(row.noteRoot), row.records.map(hex)],
      [r.form, r.root_index, r.nullifiers, r.commitments, r.note_root ?? null, r.records.map(record => hex(sdk.c7CompactRecord(unhex(record))))]);
    assert.equal(hex(encodeC7CompactRow(row)), r.row);
    // Without records: the row as a state part keeps it.
    const bare = decodeC7CompactRow(encodeC7CompactRow(row, { records: false }), C7_COMPACT_FORMAT, { records: false });
    assert.deepEqual([bare.form, bare.nfs.map(hex), bare.cms.map(hex), bare.noteRoot && hex(bare.noteRoot), bare.records], [row.form, row.nfs.map(hex), row.cms.map(hex), row.noteRoot && hex(row.noteRoot), null]);
  }
  const t2 = unhex(compact.rows[3].row), j2 = unhex(compact.rows[8].row), bad = (row, edit) => { const copy = row.slice(); return edit(copy) ?? copy; };
  assert.throws(() => decodeC7CompactRow(new Uint8Array(0)), /compact row form/);
  assert.throws(() => decodeC7CompactRow(bad(t2, row => { row[0] = 9; })), /compact row form/);
  assert.throws(() => decodeC7CompactRow(bad(t2, row => { row[0] = 2; })), /compact row length/);
  assert.throws(() => decodeC7CompactRow(t2.subarray(0, t2.length - 1)), /compact row length/);
  assert.throws(() => decodeC7CompactRow(Uint8Array.of(...t2, 0)), /compact row length/);
  assert.throws(() => decodeC7CompactRow(bad(t2, row => { row.fill(0, 5, 37); })), /compact row values/);
  assert.throws(() => decodeC7CompactRow(bad(t2, row => { row.fill(0xff, 37, 69); })), /compact row values/);
  // T2: form, root index, one nullifier, two commitments, then the note root.
  assert.throws(() => decodeC7CompactRow(bad(t2, row => { row.fill(0xff, 101, 133); })), /compact row values/);
  assert.throws(() => decodeC7CompactRow(bad(j2, row => { row.copyWithin(37, 5, 37); })), /compact row nullifiers/);
  assert.throws(() => decodeC7CompactRow(compact.rows[0].row), /compact row form/);
  assert.throws(() => decodeC7CompactRow(t2, 'c7-compact-v3'), /compact row format/);
  // A v2 row is not a v1 row: the note root makes it longer.
  assert.throws(() => decodeC7CompactRow(t2, C7_COMPACT_FORMAT_V1), /compact row length/);
});

test('C7 compact rows of nodes from before 2026-12 (c7-compact-v1) are still read', () => {
  assert.equal(compactV1.format, C7_COMPACT_FORMAT_V1);
  assert.deepEqual(compactV1.rows.map(r => r.row.length / 2), [181, 181, 217, 397, 577, 37, 217, 37, 249]);
  compactV1.rows.forEach((r, i) => {
    const row = decodeC7CompactRow(unhex(r.row), C7_COMPACT_FORMAT_V1), v2 = decodeC7CompactRow(unhex(compact.rows[i].row));
    assert.deepEqual([row.form, row.rootIndex, row.nfs.map(hex), row.cms.map(hex), row.noteRoot, row.records.map(hex)],
      [r.form, r.root_index, r.nullifiers, r.commitments, null, r.records.map(record => hex(sdk.c7CompactRecord(unhex(record))))]);
    assert.deepEqual([row.form, row.nfs.map(hex), row.cms.map(hex), row.records.map(hex)], [v2.form, v2.nfs.map(hex), v2.cms.map(hex), v2.records.map(hex)]);
    assert.equal(hex(encodeC7CompactRow(row, { format: C7_COMPACT_FORMAT_V1 })), r.row);
  });
});

test('C7 pool chunks: the state and records parts of the shared vectors', () => {
  assert.equal(chunkVectors.format, C7_COMPACT_FORMAT);
  assert.deepEqual(chunkVectors.chunks.map(c => c.rows.length), [4, 4, 4]);
  let previous = '00'.repeat(32);
  for (const c of chunkVectors.chunks) {
    const stateBytes = unhex(c.state_data), recordBytes = unhex(c.records_data);
    assert.equal(createHash('sha256').update(stateBytes).digest('hex'), c.state);
    assert.equal(createHash('sha256').update(recordBytes).digest('hex'), c.records);
    const part = decodeC7StatePart(stateBytes);
    assert.deepEqual([part.format, part.poolId, part.index, part.previous, hex(part.opening), part.columns.count], [C7_COMPACT_FORMAT, c.pool_id, c.index, c.previous, c.opening, c.rows.length]);
    assert.equal(c.previous, previous); previous = c.state;
    const records = decodeC7RecordsPart(recordBytes);
    assert.deepEqual([records.poolId, records.index, records.state, records.count], [c.pool_id, c.index, c.state, c.rows.length]);
    c.rows.forEach((r, i) => {
      const row = decodeC7CompactRow(unhex(r.row)), columns = part.columns.row(i), [r0, r1] = [i ? records.recordEnd[i - 1] : 0, records.recordEnd[i]];
      assert.deepEqual([columns.form, columns.rootIndex, columns.nfs.map(hex), columns.cms.map(hex), columns.noteRoot && hex(columns.noteRoot)],
        [row.form, row.rootIndex, row.nfs.map(hex), row.cms.map(hex), row.noteRoot && hex(row.noteRoot)]);
      assert.deepEqual([records.heights[i], records.txids[i], hex(records.records.subarray(148 * r0, 148 * r1))], [r.height, r.txid, row.records.map(hex).join('')]);
    });
    // The writers give the same bytes.
    assert.equal(hex(encodeC7StatePart({ poolId: part.poolId, index: part.index, previous: part.previous, opening: part.opening, columns: part.columns })), c.state_data);
    const rows = c.rows.map(r => ({ height: r.height, txid: r.txid, records: decodeC7CompactRow(unhex(r.row)).records }));
    assert.equal(hex(encodeC7RecordsPart({ poolId: c.pool_id, index: c.index, state: c.state, rows })), c.records_data);
  }
  const whole = unhex(chunkVectors.chunks[1].state_data), records = unhex(chunkVectors.chunks[1].records_data);
  const rowsAt = 5 + whole[4] + 32 + 4 + 32 + 145 + 4;
  assert.throws(() => decodeC7StatePart(chunkVectors.chunks[0].state_data), /state part bytes/);
  assert.throws(() => decodeC7StatePart(Uint8Array.of(0x4e, 0x50, 0x43, 0x32, ...whole.subarray(4))), /state part magic/);
  assert.throws(() => decodeC7StatePart(whole.subarray(0, rowsAt - 1)), /state part truncated/);
  assert.throws(() => decodeC7StatePart(Uint8Array.of(...whole.subarray(0, rowsAt - 4), 0, 0, 0, 0)), /state part rows/);
  assert.throws(() => decodeC7StatePart(whole.subarray(0, rowsAt + 37)), /state part truncated/);
  assert.throws(() => decodeC7StatePart(whole.subarray(0, whole.length - 1)), /state part truncated/);
  assert.throws(() => decodeC7StatePart(Uint8Array.of(...whole, 0)), /state part length/);
  // A state part of the format before: the format name is part of the bytes.
  const v1Name = Uint8Array.from('c7-compact-v1', ch => ch.charCodeAt(0));
  assert.throws(() => decodeC7StatePart(Uint8Array.of(...whole.subarray(0, 5), ...v1Name, ...whole.subarray(5 + whole[4]))), /state part format/);
  assert.throws(() => decodeC7RecordsPart(Uint8Array.of(0x4e, 0x50, 0x53, 0x32, ...records.subarray(4))), /records part magic/);
  assert.throws(() => decodeC7RecordsPart(records.subarray(0, records.length - 1)), /records part truncated/);
  assert.throws(() => decodeC7RecordsPart(Uint8Array.of(...records, 0)), /records part length/);
});

test('C7 publications carry 230-byte records', () => {
  const records = v.notes.map(n => unhex(n.record)), cms = v.notes.map(n => unhex(n.cm));
  const nf = new Uint8Array(32); nf[31] = 7;
  for (const [form, count] of [['D0', 1], ['T2', 2], ['T3', 3]]) {
    const publication = { cms: cms.slice(0, count), records: records.slice(0, count), ...(form === 'D0' ? {} : { nf }) };
    const blob = encodeC7Publication(form, publication);
    for (let i = 0; i < count; i++) assert.equal(blob[34 + 32 * count + 230 * i], 2);
    assert.ok(blob.slice(34 + 262 * count).every(b => b === 0));
    const decoded = decodeC7Publication(form, blob);
    assert.deepEqual(decoded.records.map(hex), publication.records.map(hex));
    // A record that does not start with 0x02 is not a C7 record.
    const other = blob.slice(); other[34 + 32 * count] = 1;
    assert.throws(() => decodeC7Publication(form, other), /Noncanonical C7 record/);
  }
});

test('C7 wallet identity recovers its notes and prepares operations', async () => {
  const a = v.accounts.find(x => x.name === 'A');
  const identity = sdk.C7WalletIdentity.fromRoot({ root: unhex(a.R), family: a.family, account: a.account,
    domain: inst.domain, assetId: inst.asset_id, network: 'testnet' });
  assert.equal(identity.generation, 'c7');
  const entries = v.notes.map(n => ({ record: unhex(n.record), cm: unhex(n.cm) }));
  const found = identity.scanRecords(entries);
  const mine = v.notes.filter(n => n.to.account === 'A');
  assert.deepEqual(found.map(f => hex(f.owned.nf)).sort(), mine.map(n => n.full_scan.nf).sort());
  // Highest used receiving index is 10^6: the next address is the one after it.
  assert.equal(identity.currentIndex(), 1_000_001);
  assert.equal(identity.addressAt(1, 0), v.addresses.find(x => x.account === 'A' && x.branch === 1 && x.index === 0).text);

  const ctx = sdk.c7Context(inst.domain, inst.asset_id);
  const manifest = { profile: sdk.C7_PROFILE, network: '11'.repeat(32), commitment: '22'.repeat(32), context: hex(ctx),
    fees: Object.fromEntries(['D', 'T1', 'T2', 'T3', 'W'].map(op => [op, ['10000000']])) };
  const wallet = sdk.createC7OperationWallet({ expectedGenesis: manifest.network, expectedCommitment: manifest.commitment });
  const D = unhex(inst.domain), AID = unhex(inst.asset_id);
  const deposit = identity.prepareC7Deposit(wallet, { manifest, fee: 10000000n, amountAtomic: 20000000000n,
    funding: new Uint8Array(36).fill(5), fundingValue: 20010000000n });
  const record = decodeC7Publication('D0', deposit.blob).records[0];
  assert.equal(record.length, 230);
  const self = accounts.A.scan(record, deposit.created[0].cm);
  assert.deepEqual([self.chain, self.index, self.amountAtomic], [1, 0, 20000000000n]);
  assert.throws(() => identity.prepareC7Deposit(wallet, { manifest, fee: 10000000n, amountAtomic: 20000000000n,
    funding: new Uint8Array(36).fill(5), fundingValue: 20010000000n,
    recipient: { domain: inst.domain, asset_id: inst.asset_id, owner: a.R.slice(0, 64), view_pub: '09' + '00'.repeat(31) } }), /version 3/);

  // Spend note n3 (A, change address 1/0, 21e17 atoms) from a one-leaf tree; the change goes back to that address.
  const n3 = v.notes.find(n => n.name === 'n3'), total = BigInt(n3.amount);
  const pair = (x, y) => sdk.encodeField(sdk.poseidonPermutation([0n, sdk.decodeField(x), sdk.decodeField(y)])[0]);
  const path = []; let root = unhex(n3.cm), zero = sdk.encodeField(0n);
  for (let i = 0; i < 32; i++) { path.push(zero); root = pair(root, zero); zero = pair(zero, zero); }
  const consumed = { note: unhex(n3.note), index: 0, path, root, address: { chain: 1, index: 0 } };
  const bob = sdk.decodeC7Address(v.addresses.find(x => x.account === 'B').text, scope);
  const transfer = identity.prepareC7Transfer(wallet, { manifest, fee: 10000000n, consumed, operation: 'T2',
    outputs: [{ recipient: bob, amountAtomic: 30000000000n }, { isChange: true, amountAtomic: total - 30010000000n }] });
  const records = decodeC7Publication('T2', transfer.blob).records;
  assert.equal(accounts.B.scan(records[0], transfer.created[0].cm).amountAtomic, 30000000000n);
  const change = accounts.A.scan(records[1], transfer.created[1].cm);
  assert.deepEqual([change.chain, change.index, change.amountAtomic], [1, 0, total - 30010000000n]);
  const withdrawal = identity.prepareC7Withdrawal(wallet, { manifest, fee: 10000000n, consumed, amountAtomic: 20000000000n,
    payoutScript: unhex('76a914' + '33'.repeat(20) + '88ac') });
  const left = decodeC7Publication('T1', withdrawal.blob).records[0];
  assert.equal(accounts.A.scan(left, withdrawal.created[0].cm).amountAtomic, total - 20010000000n);
  // Without the wallet's change address a C7 transfer cannot place its change.
  const keys = accounts.A.spendKeys(1, 0);
  assert.throws(() => wallet.prepareTransfer({ manifest, fee: 10000000n, domain: D, assetId: AID, root, operation: 'T2',
    spent: { note: consumed.note, index: 0, path, spendSecret: keys.spendSecret },
    outputs: [{ recipient: bob, amountAtomic: 30000000000n }, { isChange: true, amountAtomic: total - 30010000000n }] }), /C7 change address/);
  identity.lock();
});
