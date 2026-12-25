// Progress lives in IndexedDB, one record per picture:
// { id, mark, order, selected, finishedAt, updated }. `order` lists gems as they were placed.
let opening;
const open = () => (opening ??= new Promise((resolve, reject) => {
  const req = indexedDB.open('razzle-dazzle', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('progress', { keyPath: 'id' });
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
}).catch(err => { opening = null; throw err; }));

async function run(mode, action) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('progress', mode);
    const req = action(tx.objectStore('progress'));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

export const loadProgress = () => run('readonly', s => s.getAll());
export const saveProgress = record => run('readwrite', s => s.put(record));

export const setting = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* only a preference */ } },
};
