// Keeps progress in a folder that OneDrive, Dropbox or similar copies between computers.
import { APP, empty, merge, parse, serialize } from './progress.js';

export const FILE = 'java-interview-progress.json';
// Sync apps name conflict copies after the original, such as java-interview-progress-LAPTOP.json.
const IS_COPY = /^java-interview-progress.*\.json$/i;
const EVERY = 60_000;

const request = r => new Promise((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
async function handles(mode, run) {
  const opening = indexedDB.open(APP, 1);
  opening.onupgradeneeded = () => opening.result.createObjectStore('handles');
  const db = await request(opening);
  try { return await request(run(db.transaction('handles', mode).objectStore('handles'))); } finally { db.close(); }
}

// get() returns the current progress. absorb(progress) merges in what was found in the folder.
// report({ state, folder, message, time }) is called whenever the state changes:
// 'unsupported', 'off', 'paused' (needs permission), 'synced' or 'error'.
export function createSync({ get, absorb, report }) {
  const supported = 'showDirectoryPicker' in window;
  let folder = null, allowed = false, running = null, again = false, timer = 0;

  const tell = (state, extra = {}) => report({ state, folder: folder?.name, ...extra });

  async function syncOnce() {
    let main = null, found = empty();
    for await (const entry of folder.values()) {
      if (entry.kind !== 'file' || !IS_COPY.test(entry.name)) continue;
      const text = await (await entry.getFile()).text();
      if (entry.name === FILE) main = text;
      try { found = merge(found, parse(text)); } catch (e) {
        throw new Error(`Couldn't read ${entry.name}: ${e.message}. Nothing in the folder was changed.`);
      }
    }
    absorb(found);
    const next = serialize(get());
    if (next !== main) {
      const writer = await (await folder.getFileHandle(FILE, { create: true })).createWritable();
      await writer.write(next);
      await writer.close();
    }
  }

  async function loop() {
    try {
      do { again = false; await syncOnce(); } while (again && folder);
      if (folder) tell('synced', { time: new Date() });
    } catch (e) {
      if (!folder) return;
      if (e.name === 'NotAllowedError') { allowed = false; tell('paused'); }
      else if (e.name === 'NotFoundError') tell('error', { message: `Can't find the folder “${folder.name}”. It may have been moved or renamed.` });
      else tell('error', { message: e.message });
    }
  }

  // One sync at a time. A call made during a sync starts one more when it ends.
  function now() {
    clearTimeout(timer);
    if (!folder || !allowed) return Promise.resolve();
    if (running) { again = true; return running; }
    return running = loop().finally(() => { running = null; });
  }

  document.addEventListener('visibilitychange', now);
  setInterval(() => { if (!document.hidden) now(); }, EVERY);

  return {
    now,
    soon() { clearTimeout(timer); timer = setTimeout(now, 800); },

    async start() {
      if (!supported) return tell('unsupported');
      try { folder = await handles('readonly', s => s.get('folder')) ?? null; } catch {}
      if (!folder) return tell('off');
      allowed = await folder.queryPermission({ mode: 'readwrite' }) === 'granted';
      if (allowed) await now(); else tell('paused');
    },

    async connect() {
      const picked = await window.showDirectoryPicker({ id: 'java-interview', mode: 'readwrite' });
      await running;
      folder = picked;
      allowed = true;
      try { await handles('readwrite', s => s.put(folder, 'folder')); } catch {}
      await now();
    },

    async reconnect() {
      allowed = await folder.requestPermission({ mode: 'readwrite' }) === 'granted';
      if (allowed) await now(); else tell('paused');
    },

    async disconnect() {
      folder = null;
      allowed = false;
      tell('off');
      try { await handles('readwrite', s => s.delete('folder')); } catch {}
    },
  };
}
