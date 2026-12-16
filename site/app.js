import {
  APP, continueFrom, dueAt, empty, hasDate, isDue, merge, open, parse, parseLocal, rate, reset, restore, serialize, statusOf, totals,
} from './progress.js';
import { createSync } from './sync.js';

const $ = id => document.getElementById(id);
const $$ = (selector, el = document) => [...el.querySelectorAll(selector)];

const cards = new Map($$('article').map(el => [el.id, el]));
const links = new Map($$('#tree a').map(el => [el.dataset.id, el]));
const branches = $$('#tree details');
const ids = [...links.keys()];
const titleOf = id => links.get(id).querySelector('.title').textContent;
const idsIn = branch => $$('a', branch).map(a => a.dataset.id);

const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const STATUS = {
  none: { mark: '', text: 'Not rated' },
  known: { mark: '✓', text: 'Knew it' },
  due: { mark: '↻', text: 'Due for review' },
  review: { mark: '↻', text: 'Review again' },
};

/* ---------- Progress saved in this browser ---------- */

let saveFailed = false, newerFound = false;
function readLocal() {
  let text = null;
  try {
    text = localStorage.getItem(APP);
    return parseLocal(text);
  } catch (e) {
    newerFound = !!e.newer;
    // Damaged data is set aside, not deleted, so the site can go on saving.
    if (text && !newerFound) try { localStorage.setItem(`${APP}.damaged`, text); } catch {}
    return empty();
  }
}
let progress = readLocal();

function saveLocal() {
  newerFound = false;
  progress = merge(progress, readLocal()); // another tab may have saved something newer
  try {
    if (newerFound) throw new Error('Another tab runs a newer version of this site'); // don't overwrite it
    localStorage.setItem(APP, serialize(progress));
    saveFailed = false;
  } catch { saveFailed = true; }
}

function change(next, { urgent = false } = {}) {
  progress = next;
  saveLocal();
  draw();
  if (urgent) sync.now(); else sync.soon();
}

/* ---------- Where you are ---------- */

let view = 'overview'; // 'overview', 'sync' or a question id
let queue = null;      // the questions in the current review, or null

// The order that Previous and Next follow: the review, or what the tree shows.
const order = () => queue ?? ids.filter(id => !links.get(id).parentElement.hidden);
function neighbour(step) {
  const list = order(), i = list.indexOf(view);
  if (i >= 0) return list[i + step];
  // The open question is hidden by a filter, so go to the closest one that isn't.
  const at = ids.indexOf(view);
  return step > 0 ? list.find(id => ids.indexOf(id) > at) : list.findLast(id => ids.indexOf(id) < at);
}

function hideAnswer(card) {
  card.querySelector('.answer').hidden = true;
  card.querySelector('.reveal').hidden = false;
  for (const d of $$('details', card)) d.open = false;
}

function route() {
  const wanted = decodeURIComponent(location.hash.slice(1));
  view = cards.has(wanted) || wanted === 'sync' ? wanted : 'overview';
  if (queue && view !== 'overview' && !queue.includes(view)) queue = null;

  for (const el of $$('[data-view]')) el.hidden = el.dataset.view !== (cards.has(view) ? 'question' : view);
  for (const [id, card] of cards) card.hidden = id !== view;
  closeMenu();

  if (cards.has(view)) {
    hideAnswer(cards.get(view));
    const link = links.get(view);
    link.closest('details').open = true;
    document.title = `${titleOf(view)} · Java Interview Deep Dive`;
    change(open(progress, view));
    link.scrollIntoView({ block: 'nearest' });
  } else {
    document.title = 'Java Interview Deep Dive';
    draw();
  }
  scrollTo(0, 0);
}
const go = id => { if (location.hash.slice(1) === id) route(); else location.hash = id; };

/* ---------- Drawing ---------- */

const bar = t => ['known', 'review'].map(k => `<span class="${k}" style="width:${100 * t[k] / t.total}%"></span>`).join('');
const day = time => new Date(time).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
function ago(time) {
  const midnight = t => new Date(t).setHours(0, 0, 0, 0);
  const days = Math.round((midnight(Date.now()) - midnight(time)) / 86_400_000);
  return days <= 0 ? 'today' : days === 1 ? 'yesterday' : days < 14 ? `${days} days ago` : `on ${day(time)}`;
}

function drawTree() {
  for (const [id, link] of links) {
    const status = statusOf(progress, id);
    link.dataset.status = status;
    link.querySelector('.mark').textContent = STATUS[status].mark;
    link.querySelector('.status').textContent = `, ${STATUS[status].text}`;
    if (id === view) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  }
  for (const branch of branches) {
    const t = totals(progress, idsIn(branch));
    branch.querySelector('.tally').textContent = `${t.known}/${t.total}`;
    branch.querySelector('.tally').title = `You knew ${t.known} of ${t.total}`;
    branch.querySelector('.bar').innerHTML = bar(t);
  }
}

function drawOverview() {
  const t = totals(progress, ids), next = continueFrom(progress, ids), started = t.none < t.total || progress.last;
  $('percent').textContent = `${Math.round(100 * t.known / t.total)}%`;
  $('summary').textContent = `You knew ${t.known} of ${count(t.total, 'question')}.`;
  $('total-bar').innerHTML = bar(t);
  for (const k of ['known', 'review', 'none']) $(`n-${k}`).textContent = t[k];

  $('continue').hidden = !next;
  if (next) {
    $('continue').href = `#${next}`;
    $('continue-label').textContent = started ? 'Continue' : 'Start';
    $('continue-title').textContent = titleOf(next);
  }
  $('all-rated').hidden = !!next;
  $('all-rated').textContent = t.toReview ? "You've rated every question. Now work through the ones to review."
    : "You've rated every question, and nothing is due for review today.";
  $('review').hidden = !t.toReview;
  $('review-label').textContent = `Review ${count(t.toReview, 'question')}`;
  const due = t.toReview - t.review;
  $('review-why').textContent = [t.review && `${t.review} marked “Review again”`, due && `${due} due`].filter(Boolean).join(', ');

  $('categories').replaceChildren(...branches.map(branch => {
    const inside = idsIn(branch), c = totals(progress, inside);
    const a = document.createElement('a');
    a.href = `#${inside.find(id => !progress.ratings[id]?.rating) ?? inside.find(id => statusOf(progress, id) !== 'known') ?? inside[0]}`;
    a.innerHTML = `<strong></strong><span class="bar">${bar(c)}</span><span class="detail">Knew it ${c.known} · Review again ${c.review} · Not rated ${c.none}</span>`;
    a.querySelector('strong').textContent = branch.querySelector('.name').textContent;
    return a;
  }));

  const recent = ids.filter(id => progress.ratings[id]?.rating && hasDate(progress.ratings[id]))
    .sort((a, b) => (progress.ratings[a].at < progress.ratings[b].at ? 1 : -1)).slice(0, 5);
  $('recent-box').hidden = !recent.length;
  $('recent').replaceChildren(...recent.map(id => {
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = `#${id}`;
    a.textContent = titleOf(id);
    li.append(a, ` ${STATUS[statusOf(progress, id)].text}, ${ago(progress.ratings[id].at)}`);
    return li;
  }));
}

function drawQuestion() {
  const card = cards.get(view), entry = progress.ratings[view], list = order(), i = list.indexOf(view);
  const rated = !!entry?.rating;
  for (const b of $$('[data-rate]', card)) b.setAttribute('aria-pressed', b.dataset.rate === entry?.rating);
  card.querySelector('.clear').hidden = !rated;
  card.querySelector('.when').textContent = !rated ? 'Rate yourself to save your progress.'
    : (hasDate(entry) ? `Rated “${STATUS[entry.rating].text}” ${ago(entry.at)}. ` : `Rated “${STATUS[entry.rating].text}”. `)
      + (entry.rating === 'review' ? "It stays in your review list until you know it."
        : isDue(entry) ? 'Due for review now.' : `Comes back for review on ${day(dueAt(entry))}.`);

  $('place').textContent = i < 0 ? '' : queue ? `Review: ${i + 1} of ${list.length}` : `${i + 1} of ${list.length}`;
  $('end-review').hidden = !queue;
  const previous = neighbour(-1), next = neighbour(1);
  $('previous').hidden = !previous;
  if (previous) $('previous').href = `#${previous}`;
  $('next').href = next ? `#${next}` : '#overview';
  $('next').textContent = next ? 'Next question' : queue ? 'Finish review' : 'Back to overview';
  $('next').classList.toggle('primary', rated);
}

function draw() {
  drawTree();
  if (cards.has(view)) drawQuestion(); else if (view === 'overview') drawOverview();
  drawSaved();
}

/* ---------- Questions ---------- */

for (const [id, card] of cards) {
  card.querySelector('.reveal').addEventListener('click', e => {
    e.target.hidden = true;
    const answer = card.querySelector('.answer');
    answer.hidden = false;
    answer.focus({ preventScroll: true });
  });
  for (const b of $$('[data-rate]', card)) {
    b.addEventListener('click', () => change(rate(progress, id, b.dataset.rate), { urgent: true }));
  }
  card.querySelector('.clear').addEventListener('click', () => {
    change(rate(progress, id, null), { urgent: true });
    card.querySelector('[data-rate]').focus();
  });
}

$('review').addEventListener('click', () => {
  queue = ids.filter(id => ['review', 'due'].includes(statusOf(progress, id)));
  go(queue[0]);
});
$('end-review').addEventListener('click', () => { queue = null; go('overview'); });

/* ---------- Tree: filters and open categories ---------- */

// Runs only when a filter changes, so a question doesn't vanish from the tree while you are rating it.
let openBefore = null; // open categories before a filter was set
function filterTree() {
  const words = $('search').value.toLowerCase().split(/\s+/).filter(Boolean), level = $('level').value, wanted = $('status').value;
  const filtered = !!(words.length || level || wanted);
  if (filtered && !openBefore) openBefore = branches.filter(b => b.open);
  let shown = 0;
  for (const [id, link] of links) {
    const status = statusOf(progress, id), text = titleOf(id).toLowerCase();
    const match = words.every(w => text.includes(w)) && (!level || link.dataset.level === level)
      && (!wanted || wanted === status || (wanted === 'review' && status === 'due') || (wanted === 'known' && status === 'due'));
    link.parentElement.hidden = !match;
    shown += match;
  }
  for (const branch of branches) {
    branch.hidden = !$$('li:not([hidden])', branch).length;
    if (filtered) branch.open = true;
    else if (openBefore) branch.open = openBefore.includes(branch) || branch.contains(links.get(view) ?? null);
  }
  if (!filtered) openBefore = null;
  $('no-match').hidden = shown > 0;
  $('clear-filters').hidden = !filtered;
  if (cards.has(view)) drawQuestion();
}
for (const id of ['search', 'level', 'status']) $(id).addEventListener('input', filterTree);
$('clear-filters').addEventListener('click', () => {
  for (const id of ['search', 'level', 'status']) $(id).value = '';
  filterTree();
  $('search').focus();
});

const OPEN = `${APP}.open`; // which categories are open in the tree, on this computer only
{
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(OPEN)); } catch {}
  // On a first visit, open only the category you would continue with.
  const start = links.get(continueFrom(progress, ids) ?? ids[0]).closest('details').dataset.module;
  for (const b of branches) b.open = Array.isArray(saved) ? saved.includes(b.dataset.module) : b.dataset.module === start;
}
const isFiltered = () => !!($('search').value.trim() || $('level').value || $('status').value);
for (const branch of branches) branch.addEventListener('toggle', () => {
  if (isFiltered()) return; // opened to show matches, not by choice
  try { localStorage.setItem(OPEN, JSON.stringify(branches.filter(b => b.open).map(b => b.dataset.module))); } catch {}
});

function closeMenu() {
  document.body.classList.remove('menu');
  $('menu').setAttribute('aria-expanded', 'false');
}
$('menu').addEventListener('click', () => {
  $('menu').setAttribute('aria-expanded', document.body.classList.toggle('menu'));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('menu')) { closeMenu(); $('menu').focus(); }
});
$('tree').addEventListener('click', e => {
  const link = e.target.closest('a');
  if (!link) return;
  queue = null; // choosing from the tree leaves a review
  closeMenu();
});

/* ---------- Saving and sync ---------- */

let syncState = { state: 'off' };

function drawSaved() {
  const { state, folder, message, time } = syncState;
  const clock = time?.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const [short, long, bad] = newerFound
    ? ['Not saved', 'This page is out of date. Reload it to keep saving your progress.', true]
    : saveFailed
    ? ['Not saved', "This browser can't save your progress. It may be in private mode or out of space. Export a file before you close this page.", true]
    : {
        off: ['Saved', 'Your progress is saved in this browser only.'],
        unsupported: ['Saved', "Your progress is saved in this browser only. To sync, use Chrome or Edge on a computer. In this browser, you can move progress with a file."],
        paused: ['Sync paused', `Your browser needs permission to open the folder “${folder}” again. Until then, progress is saved in this browser only.`, true],
        synced: ['Synced', `Synced with the folder “${folder}” at ${clock}.`],
        error: ['Sync problem', `${message} Your progress is still saved in this browser.`, true],
      }[state];
  $('saved').textContent = short;
  $('saved').classList.toggle('bad', !!bad);
  $('sync-status').textContent = long;
  $('sync-status').classList.toggle('bad', !!bad);
  $('alert').hidden = !bad || view === 'sync';
  $('alert-text').textContent = long;
  $('alert-reconnect').hidden = saveFailed || newerFound || state !== 'paused';
  $('connect').hidden = state === 'unsupported' || state === 'synced' || state === 'paused';
  $('connect').textContent = state === 'error' ? 'Choose another folder' : 'Choose sync folder';
  $('reconnect').hidden = state !== 'paused';
  $('sync-now').hidden = state !== 'synced' && state !== 'error';
  $('disconnect').hidden = !folder;
  $('how-to-sync').hidden = state === 'unsupported';
}

const sync = createSync({
  get: () => progress,
  absorb(found) { progress = merge(progress, found); saveLocal(); draw(); },
  report(next) { syncState = next; drawSaved(); },
});

const say = text => { $('file-status').textContent = text; };
$('connect').addEventListener('click', async () => {
  try { await sync.connect(); } catch (e) {
    if (e.name !== 'AbortError') { syncState = { state: 'error', message: `Couldn't open that folder: ${e.message}.` }; drawSaved(); }
  }
});
for (const id of ['reconnect', 'alert-reconnect']) $(id).addEventListener('click', () => sync.reconnect());
$('sync-now').addEventListener('click', () => sync.now());
$('disconnect').addEventListener('click', () => sync.disconnect());

window.addEventListener('storage', e => {
  if (e.key === APP) { progress = merge(progress, readLocal()); draw(); }
});

/* ---------- Backup and reset ---------- */

function exportFile() {
  const d = new Date(), pad = n => String(n).padStart(2, '0');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([serialize(progress)], { type: 'application/json' }));
  link.download = `java-interview-backup-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
$('export').addEventListener('click', () => { exportFile(); say('Exported. Look in your downloads.'); });
$('import').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const before = JSON.stringify(progress.ratings), backup = parse(await file.text());
    change(restore(progress, backup), { urgent: true });
    filterTree();
    say(JSON.stringify(progress.ratings) === before ? 'Nothing to import. You already have everything in that file.'
      : 'Imported. Where you had a newer rating, it was kept.');
  } catch (error) { say(`Couldn't import ${file.name}: ${error.message}.`); }
});

$('reset').addEventListener('click', () => {
  const t = totals(progress, ids);
  $('reset-text').textContent = `This clears ${count(t.total - t.none, 'rating')}${syncState.folder ? ' here and on your other synced computers' : ''}. Only a backup file can bring them back.`;
  $('reset-dialog').showModal();
});
$('reset-export').addEventListener('click', exportFile);
$('reset-dialog').addEventListener('close', () => {
  if ($('reset-dialog').returnValue !== 'reset') return;
  $('reset-dialog').returnValue = '';
  change(reset(progress), { urgent: true });
  filterTree();
  say('Progress reset.');
});

/* ---------- Start ---------- */

saveLocal();
filterTree();
window.addEventListener('hashchange', route);
route();
await sync.start();
document.documentElement.dataset.ready = '';
