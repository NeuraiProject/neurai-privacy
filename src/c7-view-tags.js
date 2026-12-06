/* View tag matching in other threads, for the detection of a wallet's notes in sealed chunks of pool history.
 *
 * Testing a record of someone else costs one point decoding and one scalar multiplication; the records whose view tag
 * matches, about one in 256, are then scanned in full by the scanner, which holds the spending keys. The threads hold
 * only the incoming view key. */
import { c7ViewTagMatches } from './c7.js';

/** Answers view tag requests on `port`: a worker's global scope, or Node's parentPort. */
export function serveC7ViewTags(port) {
  const answer = ({ id, key, records, count }) => {
    let reply;
    try { reply = { id, places: c7ViewTagMatches(new Uint8Array(key), new Uint8Array(records), count) }; }
    catch (e) { reply = { id, error: String(e?.message ?? e) }; }
    port.postMessage(reply);
  };
  if (typeof port.on === 'function') port.on('message', answer); else port.onmessage = event => answer(event.data);
}

/** View tag matching spread over `workers`, each one running serveC7ViewTags (a Worker on c7-view-tag-worker.js in a
 * browser, or a Node worker): `matches(records, count)` gives the places that match, in order. */
export function createC7ViewTagPool({ viewKey, workers }) {
  if (!(viewKey instanceof Uint8Array) || viewKey.length !== 32 || !Array.isArray(workers) || workers.length < 1) throw Error('C7 view tags: options');
  const key = viewKey.slice(), pending = new Map();
  let next = 0, closed = false, broken = null;
  const settle = (id, data) => { const p = pending.get(id); if (!p) return; pending.delete(id); data.error !== undefined ? p.reject(Error('C7 view tags: ' + data.error)) : p.resolve(data.places); };
  const failAll = error => { for (const p of pending.values()) p.reject(error); pending.clear(); };
  // A thread that failed, even to start, answers nothing more: every later request is refused at once, and the
  // scanner tests those records itself.
  const fail = e => { broken ??= Error('C7 view tags: a thread failed: ' + (e?.message ?? e)); failAll(broken); };
  for (const worker of workers) {
    const onMessage = data => settle(data?.id, data ?? {}), onError = e => { e?.preventDefault?.(); fail(e); };
    if (typeof worker.on === 'function') { worker.on('message', onMessage); worker.on('error', onError); }
    else { worker.addEventListener('message', event => onMessage(event.data)); worker.addEventListener('error', onError); }
  }
  const ask = (worker, records, count) => new Promise((resolve, reject) => {
    const id = ++next; pending.set(id, { resolve, reject });
    const copy = records.slice(), k = key.slice();
    worker.postMessage({ id, key: k.buffer, records: copy.buffer, count }, [k.buffer, copy.buffer]);
  });
  return {
    threads: workers.length,
    async matches(records, count) {
      if (closed) throw Error('C7 view tags: closed');
      if (broken) throw broken;
      const size = 148, share = Math.ceil(count / workers.length), parts = [];
      for (let w = 0; w * share < count; w++) {
        const first = w * share, n = Math.min(share, count - first);
        parts.push(ask(workers[w], records.subarray(first * size, (first + n) * size), n).then(places => places.map(i => i + first)));
      }
      return (await Promise.all(parts)).flat();
    },
    close() { if (closed) return; closed = true; failAll(Error('C7 view tags: closed')); for (const worker of workers) worker.terminate(); key.fill(0); },
  };
}
