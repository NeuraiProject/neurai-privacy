import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const esm = await import('@neuraiproject/neurai-privacy');
const cjs = require('@neuraiproject/neurai-privacy');
const browser = await import('@neuraiproject/neurai-privacy/browser');
const client = await import('@neuraiproject/neurai-privacy/client');
const worker = await import('@neuraiproject/neurai-privacy/worker');

for (const entry of [esm, cjs, browser]) {
  assert.equal(typeof entry.poseidonBytes, 'function');
  assert.equal(typeof entry.C7WalletIdentity, 'function');
  assert.equal(typeof entry.sealC7Note, 'function');
}
for (const entry of [esm, cjs, browser, client]) {
  assert.equal(typeof entry.createWalletServiceRpc, 'function');
  assert.equal(typeof entry.C7WorkerClient, 'function');
  assert.equal(typeof entry.IndexedDbJournalStore, 'function');
  assert.equal(typeof entry.validateC7Deployment, 'function');
  assert.equal(entry.C6WorkerClient, entry.C7WorkerClient);
  assert.equal(entry.IndexedDbSponsorStore, entry.IndexedDbJournalStore);
}
for (const entry of [esm, cjs, browser, worker]) {
  for (const name of ['startC7PoolWorker', 'scanC7Pool', 'buildC7Transaction', 'readC7Packet', 'createC7JoinWallet', 'createC7OperationWallet']) {
    assert.equal(typeof entry[name], 'function', name);
    assert.equal(entry[name.replace('C7', 'C6')], entry[name], name.replace('C7', 'C6'));
  }
}
// The birth block and the download estimate are asked for from the page; the pool state and the view tag threads
// live in the worker.
for (const entry of [esm, cjs, browser, client]) {
  for (const name of ['c7WalletBirth', 'c7PoolDownloadEstimate']) assert.equal(typeof entry[name], 'function', name);
  assert.equal(entry.C7_BIRTH_MARGIN, 10);
}
for (const entry of [esm, cjs, browser, worker]) {
  for (const name of ['C7PoolState', 'C7MemoryStore', 'c7PoolChunkFiles', 'createC7ViewTagPool', 'serveC7ViewTags', 'c7ViewTagMatches']) {
    assert.equal(typeof entry[name], 'function', name);
  }
}
// The page entry never loads a wallet identity.
assert.equal(client.C7WalletIdentity, undefined);
// C4, C5 and C6 are gone from every entry.
for (const entry of [esm, cjs, browser, client, worker]) {
  for (const name of ['NeuraiPrivacy', 'CliTestBackend', 'BrowserTestIdentity', 'ZkWalletIdentity', 'startPoolWorker', 'PoolWorkerClient',
    'prepareC4', 'prepareC5', 'C4_TESTNET_MANIFEST', 'SponsorJournal', 'C6SponsorFlow', 'c6SponsorWalletId', 'c6AssetMetadata', 'sealNote']) {
    assert.equal(entry[name], undefined, name);
  }
}

const expected = '067761295e881eec953a764e4d72bbccedf07472b57b9a3f754dcb5012441956';
for (const entry of [esm, cjs, browser]) {
  assert.equal(Buffer.from(entry.poseidonBytes(new Uint8Array())).toString('hex'), expected);
}
// Browser files, shared chunks included, must not import Node, @noble or @scure modules.
const chunks = (await readdir('dist/chunks')).filter(name => name.endsWith('.js')).map(name => `chunks/${name}`);
const browserFiles = ['browser.js', 'client.js', 'worker.js', 'c7-view-tag-worker.js', ...chunks];
const sources = new Map();
for (const file of browserFiles) {
  const bundle = await readFile(`dist/${file}`, 'utf8');
  assert.doesNotMatch(bundle, /from ["'](?:node:|@noble\/|@scure\/)/, file);
  sources.set(file, bundle);
}

// Shared code is emitted once: the scanner's transport tag lives in one file.
assert.equal(browserFiles.filter(file => sources.get(file).includes('Neurai/privacy-pool/transport/v1')).length, 1);

// The page entry loads no key or note cryptography: follow its static imports.
function closure(file, seen = new Set()) {
  if (seen.has(file)) return seen;
  seen.add(file);
  for (const [, target] of sources.get(file).matchAll(/(?:from|import)\s*["'](\.{1,2}\/[^"']+)["']/g)) {
    closure(join(dirname(file), target), seen);
  }
  return seen;
}
const clientCode = [...closure('client.js')].map(file => sources.get(file)).join('\n');
for (const primitive of ['chacha20poly1305', 'argon2', 'ristretto255', 'pbkdf2']) {
  assert.ok(!clientCode.includes(primitive), `client entry loads ${primitive}`);
}
// The view tag worker entry as a browser runs it, in a Node thread whose `self` posts to the thread's port. Each
// published record of the vectors comes in 256 copies, one per view tag, so exactly one copy of each matches.
{
  const { Worker } = await import('node:worker_threads');
  const entry = new URL('../dist/c7-view-tag-worker.js', import.meta.url).href;
  const thread = new Worker(`
    const { parentPort } = require('node:worker_threads');
    const early = [];
    globalThis.self = { postMessage: message => parentPort.postMessage(message) };
    parentPort.on('message', data => self.onmessage ? self.onmessage({ data }) : early.push(data));
    import(${JSON.stringify(entry)}).then(() => { for (const data of early.splice(0)) self.onmessage({ data }); });`, { eval: true });
  const ask = request => new Promise((resolve, reject) => {
    const onMessage = reply => { if (reply?.id === request.id) { thread.off('message', onMessage); thread.off('error', reject); resolve(reply); } };
    thread.on('message', onMessage); thread.once('error', reject);
    thread.postMessage(request);
  });
  try {
    const vectors = JSON.parse(await readFile(new URL('../test/fixtures/c7-compact-rows.json', import.meta.url), 'utf8'));
    const size = browser.C7_COMPACT_RECORD_BYTES, published = vectors.records.slice(0, 4).map(r => Buffer.from(r.compact, 'hex'));
    const count = published.length * 256, records = new Uint8Array(count * size);
    published.forEach((record, r) => { for (let tag = 0; tag < 256; tag++) { const at = (r * 256 + tag) * size; records.set(record, at); records[at] = tag; } });
    const key = new Uint8Array(32); key[0] = 7;
    const places = worker.c7ViewTagMatches(key, records, count);
    assert.equal(places.length, published.length);
    const reply = await ask({ id: 1, key: key.slice().buffer, records: records.slice().buffer, count });
    assert.deepEqual(reply.places, places);
    // A bad request gets an error and leaves the thread serving.
    const bad = await ask({ id: 2, key: new Uint8Array(32).buffer, records: records.slice().buffer, count });
    assert.equal(typeof bad.error, 'string');
    assert.deepEqual((await ask({ id: 3, key: key.slice().buffer, records: records.slice().buffer, count })).places, places);
  } finally { await thread.terminate(); }
}
console.log('Built Node, browser, client, worker and view tag worker entries are usable.');
