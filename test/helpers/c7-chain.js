/* In-memory chain for offline C7 runtime tests. It answers the read-only RPC
 * calls the scanner and the worker make, from blocks the test mines. It checks
 * no script or proof: the node does that. Pool transactions are stored as raw
 * hex and decoded with the library's own reader. */
import { createHash } from 'node:crypto';
import { readC7RawTransaction } from '../../src/c7-raw-transaction.js';
import { c7PoolTransportId } from '../../src/c7-scan.js';

const sha = text => createHash('sha256').update(text).digest('hex');
const BURN = 'tBURNXXXXXXXXXXXXXXXXXXXXXXXVZLroy';
export const xna = atomic => { const n = BigInt(atomic); return `${n / 100000000n}.${String(n % 100000000n).padStart(8, '0')}`; };
export const P2PKH = '76a914' + '44'.repeat(20) + '88ac';

const CREATED = [1, 1, 1, 2, 3, 0, 1, 0, 1], SPENT = [0, 0, 1, 1, 1, 1, 1, 1, 2];
/** The transcript of a pool transaction: the five tree items of the witness of its input 0. */
function transcriptOf(rawHex) {
  const w = readC7RawTransaction(rawHex).inputs[0].witness.map(item => Buffer.from(item, 'hex'));
  if (w.length < 13 || !w[0].equals(Buffer.of(0x10))) throw new Error('state input is not a MAST spend');
  return { w, transcript: Buffer.concat(w.slice(1, 6)) };
}
/** The opening of the state a pool transaction spends: the one before its transition. */
export const openingBefore = rawHex => transcriptOf(rawHex).transcript.subarray(2, 147).toString('hex');

/** The compact row of a pool transaction (c7-compact-v2, or c7-compact-v1 of nodes from before 2026-12), read from
 * the witness of its input 0 by position, as the node does: form, root index, nullifiers, commitments, in v2 the
 * root of the note tree after the transition (the first 32 bytes of the opening it creates) when it creates notes,
 * and the records without their constant head and tag. Written from the layout in the node's documentation, not
 * from the scanner under test. */
export function compactRow(rawHex, format = 'c7-compact-v2') {
  const { w, transcript } = transcriptOf(rawHex), form = transcript[1];
  const created = [1, 1, 1, 2, 3, 0, 1, 0, 1][form], spent = form < 2 ? 0 : form === 8 ? 2 : 1;
  const commitmentsAt = 292 + 32 * Math.max(spent, 1), pathsAt = commitmentsAt + 32 * created;
  if (transcript.length !== pathsAt + (spent ? 4 + 1024 : 0) + 2120 * spent + 3144 * created + (created ? 1024 : 0)) throw new Error('transcript length');
  if (w.length !== (created ? 14 : 13)) throw new Error('witness layout');
  const parts = [Buffer.of(form), spent ? transcript.subarray(pathsAt, pathsAt + 4) : Buffer.alloc(0),
    transcript.subarray(292, 292 + 32 * spent), transcript.subarray(commitmentsAt, pathsAt)];
  if (format === 'c7-compact-v2' && created) parts.push(transcript.subarray(147, 179));
  const publication = Buffer.concat(w.slice(8, 10)), first = (form === 8 ? 66 : 34) + 32 * created;
  for (let i = 0; i < created; i++) {
    const at = first + 230 * i;
    parts.push(publication.subarray(at + 1, at + 34), publication.subarray(at + 99, at + 214));
  }
  return Buffer.concat(parts).toString('hex');
}

const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
const shown = id => Buffer.from(id, 'hex').reverse();
/** The two parts of a sealed chunk of pool history, written from the layout in the node's documentation: the state
 * part ("NPS2": name of the row layout, pool id, index, SHA-256 of the state part before, the opening of the state
 * before the chunk and the rows without their records) and the records part ("NPR2": pool id, index, SHA-256 of
 * the state part, and the height, txid and records of each transition). `rows` are {height, txid, row} with v2
 * rows. */
export function poolChunkParts(poolId, index, previous, opening, rows) {
  const layout = Buffer.from('c7-compact-v2'), states = [], records = [];
  for (const r of rows) {
    const row = Buffer.from(r.row, 'hex'), f = row[0], created = CREATED[f], cut = (f < 2 ? 1 : 5) + 32 * (SPENT[f] + created) + (created ? 32 : 0);
    states.push(row.subarray(0, cut));
    records.push(u32(r.height), shown(r.txid), Buffer.of(created), row.subarray(cut));
  }
  const state = Buffer.concat([Buffer.from('NPS2'), Buffer.of(layout.length), layout, shown(poolId), u32(index), Buffer.from(previous, 'hex'), Buffer.from(opening, 'hex'),
    u32(rows.length), ...states]);
  const stateHash = createHash('sha256').update(state).digest('hex');
  const recordsPart = Buffer.concat([Buffer.from('NPR2'), shown(poolId), u32(index), Buffer.from(stateHash, 'hex'), u32(rows.length), ...records]);
  return { state, records: recordsPart, stateHash, recordsHash: createHash('sha256').update(recordsPart).digest('hex') };
}

export class C7Chain {
  constructor({ deployment, manifest }) {
    this.deployment = deployment;
    this.genesis = deployment.genesis;
    this.blocks = [];
    this.raw = new Map();
    // How getprivacypoolupdates answers. null: the node does not have the method. 'legacy': pages of
    // transactions, from a node that takes three parameters. 'witness': also leaves out the "witness" member when
    // the caller asks so, and knows no other option. 'current': also compact rows with {"format": "compact"}.
    this.history = null;
    // The layout of the compact rows, and whether each update names its block (nodes from 2026-12 on).
    this.rowsFormat = 'c7-compact-v2';
    this.rowsBlockhash = true;
    this.historyCalls = [];
    this.historyPages = [];
    // Tests set these to make the node fail a call or to alter a page before it is returned.
    this.historyFault = null;
    this.historyTamper = null;
    // How the node answers getprivacypoolchunks and getprivacypoolchunk. null: it does not have the methods.
    // Otherwise { rows, confirmations, format }: the transitions in a chunk and the confirmations that seal one,
    // 1024 and 150 in the node, and the layout ('c7-compact-v2' by default; a node from before 2026-12 lists
    // 'c7-compact-v1' chunks, which a wallet does not read).
    this.chunks = null;
    this.chunkCalls = [];
    // Tests set these to make the node fail a call or to alter a reply before it is returned.
    this.chunkFault = null;
    this.chunkTamper = null;
    const [birthTxid] = deployment.anchor.outpoint.split(':');
    const [emissionTxid, emissionVout] = deployment.emission.split(':');
    const owner = manifest.identity.slice(0, manifest.identity.indexOf('#')) + '!';
    const birth = { txid: birthTxid, vin: [{ txid: emissionTxid, vout: Number(emissionVout) }], vout: [
      { n: 0, value: '0.00000000', scriptPubKey: { hex: deployment.anchor.script, asset: { name: manifest.identity } } },
      { n: 1, value: '0.00000000', scriptPubKey: { hex: '76a914' + '00'.repeat(20) + '88ac', asset: { name: owner }, addresses: [BURN] } }] };
    this.blocks.push({ hash: deployment.anchor.hash, height: deployment.anchor.height, previousblockhash: sha('before-birth'), tx: [birth] });
  }
  get tip() { return this.blocks.at(-1); }
  /** Drops the last `depth` blocks, as a reorganization does: the blocks mined after it have other hashes. Returns
   * the pool transactions they held, in order, to be mined again or not. */
  reorg(depth) {
    const gone = this.blocks.splice(this.blocks.length - depth, depth);
    this.fork = (this.fork ?? 0) + 1;
    return gone.flatMap(b => b.tx.filter(t => this.raw.has(t.txid)).map(t => this.raw.get(t.txid)));
  }
  /** Mine a block with pool transactions (raw hex) and plain decoded transactions. */
  mine({ raws = [], txs = [] } = {}) {
    const height = this.tip.height + 1, hash = sha('block' + height + ':' + this.blocks.length + (this.fork ? ':' + this.fork : ''));
    const decoded = raws.map(raw => {
      const tx = readC7RawTransaction(raw);
      this.raw.set(tx.txid, raw);
      return { txid: tx.txid, vin: tx.inputs.map(i => ({ txid: i.txid, vout: i.vout })),
        vout: tx.outputs.map((o, n) => ({ n, value: xna(o.valueAtomic), scriptPubKey: { hex: o.script } })) };
    });
    this.blocks.push({ hash, height, previousblockhash: this.tip.hash, tx: [...txs, ...decoded] });
    return { hash, height, txids: decoded.map(t => t.txid) };
  }
  /** A confirmed transparent coin that can fund a deposit. */
  fund(valueAtomic, script = P2PKH) {
    const txid = sha('funding' + this.blocks.length + ':' + valueAtomic);
    this.mine({ txs: [{ txid, vin: [], vout: [{ n: 0, value: xna(valueAtomic), scriptPubKey: { hex: script } }] }] });
    return { point: `${txid}:0`, valueAtomic: String(valueAtomic), script };
  }
  spender(txid, index) {
    for (const block of this.blocks) for (const tx of block.tx) {
      const at = tx.vin.findIndex(i => i.txid === txid && i.vout === index);
      if (at >= 0) return { txid: tx.txid, index: at, height: block.height };
    }
    return null;
  }
  output(txid, index) {
    for (const block of this.blocks) for (const tx of block.tx) if (tx.txid === txid) return { block, out: tx.vout[index] };
    return null;
  }
  /** The confirmed transitions of the pool, in order. */
  thread() {
    const [txid, vout] = this.deployment.anchor.outpoint.split(':'), found = [];
    for (let point = { txid, vout: Number(vout) }, next; (next = this.spender(point.txid, point.vout)); point = { txid: next.txid, vout: 0 }) {
      const raw = this.raw.get(next.txid);
      found.push({ txid: next.txid, height: next.height, blockhash: this.blocks.find(b => b.height === next.height).hash, row: compactRow(raw), opening: openingBefore(raw) });
    }
    return found;
  }
  /** The sealed chunks of the pool: both parts of each with their SHA-256, and the transitions they cover. */
  sealed() {
    const { rows, confirmations } = this.chunks, thread = this.thread(), id = c7PoolTransportId(this.deployment.genesis, this.deployment.anchor.outpoint), found = [];
    for (let i = 0; (i + 1) * rows <= thread.length && this.tip.height - thread[(i + 1) * rows - 1].height + 1 >= confirmations; i++) {
      const covered = thread.slice(i * rows, (i + 1) * rows);
      found.push({ ...poolChunkParts(id, i, i ? found[i - 1].stateHash : '00'.repeat(32), covered[0].opening, covered), first: covered[0], last: covered.at(-1) });
    }
    return { id, thread, found };
  }
  rpc = async (method, params = []) => {
    switch (method) {
      case 'getblockchaininfo': return { chain: 'test', blocks: this.tip.height, zk_portable_tree: { active_for_next_block: true } };
      case 'getblockcount': return this.tip.height;
      case 'getbestblockhash': return this.tip.hash;
      case 'getblockhash': {
        const [h] = params;
        if (h === 0) return this.genesis;
        const block = this.blocks.find(b => b.height === h);
        if (!block) throw new Error('Block height out of range');
        return block.hash;
      }
      case 'getblock': {
        const block = this.blocks.find(b => b.hash === params[0]);
        if (!block) throw new Error('Block not found');
        return structuredClone(block);
      }
      case 'getrawtransaction': {
        const raw = this.raw.get(params[0]);
        if (!raw) throw new Error('No such transaction');
        return raw;
      }
      case 'getspentinfo': {
        const spent = this.spender(params[0].txid, params[0].index);
        if (!spent) throw new Error('Unable to get spent info');
        return spent;
      }
      case 'gettxout': {
        const [txid, index] = params;
        if (this.spender(txid, index)) return null;
        const found = this.output(txid, index);
        if (!found?.out) return null;
        return { bestblock: this.tip.hash, confirmations: this.tip.height - found.block.height + 1, value: found.out.value,
          scriptPubKey: structuredClone(found.out.scriptPubKey) };
      }
      case 'getprivacypoolupdates': {
        this.historyCalls.push(structuredClone(params));
        if (!this.history) throw new Error('Method not found');
        // A node from before the options parameter answers a fourth parameter with its usage text.
        if (this.history === 'legacy' && params.length > 3) throw new Error('getprivacypoolupdates pool ( cursor limit )');
        // The scanner always sends a cursor, so the first call without one is not modelled.
        const [pool, cursor, limit = 100, options = {}] = params, d = this.deployment, snapshot = cursor.snapshot;
        if (Object.keys(options).some(name => name !== 'witness' && (name !== 'format' || this.history !== 'current'))) throw new Error('options contains an unknown or duplicate field');
        if (this.historyFault?.(params, this.historyCalls.length)) throw new Error('Internal error');
        const rows = options.format === 'compact';
        if (`${pool.txid}:${pool.vout}` !== d.anchor.outpoint) throw new Error('Pool birth not found');
        const successor = at => { const spent = this.spender(at.txid, at.vout); return spent && spent.height <= snapshot.height ? spent : null; };
        const updates = [];
        let point = cursor.position, sequence = cursor.sequence;
        for (let next; updates.length < limit && (next = successor(point));) {
          const state = { txid: next.txid, vout: 0 }, raw = this.raw.get(next.txid);
          const blockhash = this.blocks.find(b => b.height === next.height).hash;
          const update = rows ? { sequence: ++sequence, txid: next.txid, height: next.height, ...(this.rowsBlockhash ? { blockhash } : {}), row: compactRow(raw, this.rowsFormat) } :
            { sequence: ++sequence, txid: next.txid, height: next.height, blockhash: this.blocks.find(b => b.height === next.height).hash,
              input_index: next.index, spent: point, state, raw };
          if (!rows && options.witness !== false) update.witness = readC7RawTransaction(raw).inputs.map(i => i.witness);
          updates.push(update);
          point = state;
        }
        const complete = !successor(point), at = this.output(point.txid, point.vout);
        const page = { pool_id: c7PoolTransportId(d.genesis, d.anchor.outpoint), genesis: this.genesis, commitment: d.commitment, snapshot,
          history_complete: complete, has_more: !complete, continuation: 'matching_state',
          current_state: complete ? { ...point, script: at.out.scriptPubKey.hex } : null,
          next_cursor: { ...cursor, position: point, sequence, anchor: { height: at.block.height, hash: at.block.hash }, complete },
          ...(rows ? { format: this.rowsFormat } : {}), updates };
        this.historyPages.push(page);
        const reply = structuredClone(page);
        this.historyTamper?.(reply, params);
        return reply;
      }
      case 'getprivacypoolchunks': case 'getprivacypoolchunk': {
        if (!this.chunks) throw new Error('Method not found');
        this.chunkCalls.push([method, ...params.slice(1)]);
        if (this.chunkFault?.(method, params)) throw new Error('Internal error');
        const { id, thread, found } = this.sealed(), { rows, confirmations, format = 'c7-compact-v2' } = this.chunks;
        let reply;
        if (method === 'getprivacypoolchunk') {
          const [, index, part] = params, chunk = found[index];
          if (!chunk) throw new Error(`Chunk ${index} is not sealed: the pool has ${found.length} sealed chunks`);
          if (part !== 'state' && part !== 'records') throw new Error('part must be "state" or "records"');
          reply = { index, part, hash: part === 'state' ? chunk.stateHash : chunk.recordsHash, first_sequence: index * rows + 1, rows,
            data: (part === 'state' ? chunk.state : chunk.records).toString('hex') };
        } else {
          const first = Math.floor((params[1] ?? 0) / rows), last = thread[found.length * rows - 1];
          const at = last && { height: last.height, hash: last.blockhash };
          reply = { pool_id: id, format, rows_per_chunk: rows, confirmations, snapshot: { height: this.tip.height, hash: this.tip.hash }, sealed: found.length, first,
            chunks: found.slice(first).map((c, k) => ({ index: first + k, state: c.stateHash, records: c.recordsHash, first_height: c.first.height, last_height: c.last.height, last_block: c.last.blockhash })),
            tail_cursor: last ? { version: 1, pool_id: id, position: { txid: last.txid, vout: 0 }, sequence: found.length * rows, anchor: at, snapshot: at, complete: true } : null };
        }
        this.chunkTamper?.(reply, method, params);
        return reply;
      }
      default: throw new Error('Unexpected RPC method ' + method);
    }
  };
}

/** A prover that returns the public signals the wallet expects. */
export const fakeProof = { pi_a: ['1', '2'], pi_b: [['1', '2'], ['3', '4']], pi_c: ['1', '2'] };
export const fakeProver = prepared => ({ wtns: { calculate: async () => {} },
  groth16: { prove: async () => ({ proof: fakeProof, publicSignals: prepared.publics.slice() }), verify: async () => true } });
