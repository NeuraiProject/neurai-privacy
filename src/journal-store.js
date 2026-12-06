/* Durable compare-and-swap is required. localStorage is not a transactional
 * store and must never be substituted for this adapter. No Node APIs. */
/** Durable compare-and-swap store for the encrypted C7 operation journal and
 * scan caches. The default database name is the one earlier releases used. */
export class IndexedDbJournalStore {
  #database;
  constructor({ indexedDB = globalThis.indexedDB, name = 'neurai-sponsor-journal-v1' } = {}) {
    if (!indexedDB || typeof name !== 'string' || !name) throw new Error('IndexedDB journal storage is required');
    this.#database = new Promise((resolve, reject) => {
      const request = indexedDB.open(name, 1);
      request.onupgradeneeded = () => request.result.createObjectStore('journals');
      request.onerror = () => reject(request.error ?? new Error('Journal database open failed'));
      request.onblocked = () => reject(new Error('Journal database upgrade is blocked'));
      request.onsuccess = () => resolve(request.result);
    });
  }
  async #run(key, expected, replacement, write) {
    const db = await this.#database;
    return new Promise((resolve, reject) => {
      // Strict durability is requested before returning a signature to a caller.
      const tx = write ? db.transaction('journals', 'readwrite', { durability: 'strict' }) : db.transaction('journals', 'readonly');
      const store = tx.objectStore('journals');
      const request = store.get(key);
      let result;
      request.onsuccess = () => {
        const current = request.result ?? null;
        if (write) { result = current === expected; if (result) store.put(replacement, key); }
        else result = current;
      };
      tx.oncomplete = () => resolve(result);
      tx.onabort = tx.onerror = () => reject(tx.error ?? new Error('Journal storage transaction failed'));
    });
  }
  read(key) { return this.#run(key, null, null, false); }
  compareAndSwap(key, expected, replacement) { return this.#run(key, expected, replacement, true); }
  /** Deletes an entry: pages of the pool state that no head names any more. */
  async remove(key) {
    const db = await this.#database;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('journals', 'readwrite');
      tx.objectStore('journals').delete(key);
      tx.oncomplete = () => resolve();
      tx.onabort = tx.onerror = () => reject(tx.error ?? new Error('Journal storage transaction failed'));
    });
  }
  async close() { (await this.#database).close(); }
}
