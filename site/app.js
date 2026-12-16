import { APP, merge, parse, serialize, upgrade } from './progress.js';

const $ = id => document.getElementById(id);
const $$ = (selector, el = document) => [...el.querySelectorAll(selector)];
const cards = $$('article');

/* ---------- Progress in this browser ---------- */

const readLocal = () => {
  try { return upgrade(JSON.parse(localStorage.getItem(APP))); } catch { return {}; }
};
let ratings = readLocal();
const saveLocal = () => {
  ratings = merge(ratings, readLocal()); // another tab may have saved something newer
  try { localStorage.setItem(APP, serialize(ratings)); } catch {}
};
const ratingOf = card => ratings[card.id]?.rating ?? null;

/* ---------- Questions ---------- */

const LABEL = { known: 'Knew it', review: 'Review again' };

function drawRatings() {
  for (const card of cards) {
    const rating = ratingOf(card);
    card.querySelector('.rated').textContent = LABEL[rating] ?? '';
    for (const b of $$('[data-rate]', card)) b.setAttribute('aria-pressed', b.dataset.rate === rating);
  }
  const count = r => cards.filter(card => ratingOf(card) === r).length;
  $('count').textContent = `Showing ${cards.filter(c => !c.hidden).length} of ${cards.length}. Knew it: ${count('known')}. Review again: ${count('review')}. Not rated: ${count(null)}.`;
}

// Runs only when a filter changes, so a question doesn't vanish while you are rating it.
function applyFilters() {
  const module = $('module').value, level = $('level').value, status = $('status').value;
  for (const card of cards) {
    card.hidden = !((!module || card.parentElement.dataset.module === module)
      && (!level || card.dataset.level === level)
      && (!status || (ratingOf(card) ?? 'none') === status));
  }
  for (const section of $$('section[data-module]')) section.hidden = !$$('article:not([hidden])', section).length;
  $('empty').hidden = cards.some(c => !c.hidden);
  drawRatings();
}

for (const id of ['module', 'level', 'status']) $(id).addEventListener('change', applyFilters);

document.addEventListener('click', e => {
  const button = e.target.closest('button');
  if (button?.matches('.reveal')) {
    const answer = button.nextElementSibling;
    answer.hidden = !answer.hidden;
    button.setAttribute('aria-expanded', !answer.hidden);
    button.textContent = answer.hidden ? 'Show answer' : 'Hide answer';
  }
  if (button?.dataset.rate) {
    const card = button.closest('article');
    const rating = ratingOf(card) === button.dataset.rate ? null : button.dataset.rate;
    ratings = { ...ratings, [card.id]: { rating, at: new Date().toISOString() } };
    saveLocal();
    drawRatings();
    sync();
  }
});

/* ---------- Sync through a folder that OneDrive, Dropbox or similar keeps in sync ---------- */

const FILE = 'java-interview-progress.json';
// Sync apps name conflict copies after the original, such as java-interview-progress-LAPTOP.json.
const IS_COPY = /^java-interview-progress.*\.json$/i;
const canSync = 'showDirectoryPicker' in window;
let folder = null, ready = false;

const request = r => new Promise((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
async function store(mode, run) {
  const open = indexedDB.open(APP, 1);
  open.onupgradeneeded = () => open.result.createObjectStore('handles');
  const db = await request(open);
  try { return await request(run(db.transaction('handles', mode).objectStore('handles'))); } finally { db.close(); }
}

function show(message, { error = false } = {}) {
  $('sync-status').textContent = message;
  $('sync-status').classList.toggle('error', error);
  $('connect').hidden = !canSync || !!folder;
  $('reconnect').hidden = !folder || ready;
  $('disconnect').hidden = !folder;
}

async function syncOnce() {
  let main = '', found = {};
  for await (const entry of folder.values()) {
    if (entry.kind !== 'file' || !IS_COPY.test(entry.name)) continue;
    const text = await (await entry.getFile()).text();
    if (entry.name === FILE) main = text;
    try { found = merge(found, parse(text)); } catch (e) {
      throw new Error(`Couldn't read ${entry.name}: ${e.message}. Nothing in the folder was changed.`);
    }
  }
  ratings = merge(ratings, found);
  saveLocal();
  drawRatings();
  const next = serialize(ratings);
  if (next !== main) {
    const writer = await (await folder.getFileHandle(FILE, { create: true })).createWritable();
    await writer.write(next);
    await writer.close();
  }
}

// One sync at a time. A call made during a sync starts one more when it ends.
let running = false, again = false;
async function sync() {
  if (!folder || !ready) return;
  if (running) { again = true; return; }
  running = true;
  try {
    do { again = false; await syncOnce(); } while (again);
    show(`Synced with the folder “${folder.name}” at ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.`);
  } catch (e) {
    if (e.name === 'NotAllowedError') {
      ready = false;
      show('The browser needs your permission to open the sync folder again.');
    } else if (e.name === 'NotFoundError') {
      show(`Can't find the folder “${folder.name}”. Your ratings are still saved in this browser.`, { error: true });
    } else {
      show(e.message, { error: true });
    }
  } finally { running = false; }
}

$('connect').addEventListener('click', async () => {
  try {
    folder = await window.showDirectoryPicker({ id: 'java-interview', mode: 'readwrite' });
  } catch (e) {
    if (e.name !== 'AbortError') show(`Couldn't open that folder: ${e.message}`, { error: true });
    return;
  }
  ready = true;
  try { await store('readwrite', s => s.put(folder, 'folder')); } catch {}
  await sync();
});

$('reconnect').addEventListener('click', async () => {
  ready = await folder.requestPermission({ mode: 'readwrite' }) === 'granted';
  if (ready) await sync(); else show('Not connected. Your ratings are saved only in this browser.');
});

$('disconnect').addEventListener('click', async () => {
  folder = null;
  ready = false;
  try { await store('readwrite', s => s.delete('folder')); } catch {}
  show('Sync is off. Your ratings are saved only in this browser.');
});

document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
window.addEventListener('storage', e => {
  if (e.key === APP) { ratings = merge(ratings, readLocal()); drawRatings(); }
});

/* ---------- Export and import ---------- */

$('export').addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([serialize(ratings)], { type: 'application/json' }));
  link.download = FILE;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
});
$('import').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    ratings = merge(ratings, parse(await file.text()));
    saveLocal();
    drawRatings();
    $('import-status').textContent = 'Imported. The newest rating was kept for each question.';
    sync();
  } catch (error) {
    $('import-status').textContent = `Couldn't import ${file.name}: ${error.message}.`;
  }
});

/* ---------- Start ---------- */

saveLocal();
applyFilters();
show(canSync ? 'Sync is off. Your ratings are saved only in this browser.'
  : "This browser can't save to a folder. Use Chrome or Edge on a computer, or export and import a file instead.");
if (canSync) {
  try { folder = await store('readonly', s => s.get('folder')) ?? null; } catch {}
  if (folder) {
    ready = await folder.queryPermission({ mode: 'readwrite' }) === 'granted';
    if (ready) await sync(); else show('The browser needs your permission to open the sync folder again.');
  }
}
document.documentElement.dataset.ready = '';
