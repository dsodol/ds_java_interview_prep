// Everything about progress data that doesn't touch the page: format, merging, review dates, totals.
//
// progress = {
//   ratings: { [question id]: { rating, streak, at, changed } },
//   last: { id, at } | null     // the question opened most recently
// }
// rating   'known', 'review' or null. null means it was cleared, and is kept so that other computers clear it too.
// streak   how many times in a row the question was known when it was due.
// at       when it was studied. changed: when this entry was written. The newest "changed" wins a merge.

export const APP = 'ds_java_interview_prep';
export const VERSION = 2;
export const INTERVALS = [3, 7, 14, 30, 60]; // days until a known question comes back, by streak

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DAY = 86_400_000;
const NO_DATE = '1970-01-01T00:00:00.000Z';

export const empty = () => ({ ratings: {}, last: null });
const isDate = value => typeof value === 'string' && !Number.isNaN(Date.parse(value));
const iso = value => new Date(value).toISOString();

function cleanEntry(entry) {
  if (!entry || typeof entry !== 'object' || ![null, 'known', 'review'].includes(entry.rating) || !isDate(entry.at)) return null;
  const streak = entry.rating !== 'known' ? 0 : Number.isInteger(entry.streak) && entry.streak > 0 ? entry.streak : 1;
  return { rating: entry.rating, streak, at: iso(entry.at), changed: iso(isDate(entry.changed) ? entry.changed : entry.at) };
}
const cleanLast = last => (last && ID.test(last.id) && isDate(last.at) ? { id: last.id, at: iso(last.at) } : null);

// On an exact tie, every computer must pick the same winner, so compare the content.
const newer = (a, b, key) => !b || a[key] > b[key] || (a[key] === b[key] && JSON.stringify(a) > JSON.stringify(b));

export function merge(...copies) {
  const ratings = {};
  let last = null;
  for (const copy of copies) {
    for (const [id, raw] of Object.entries(copy?.ratings ?? {})) {
      const entry = ID.test(id) && cleanEntry(raw);
      if (entry && newer(entry, ratings[id], 'changed')) ratings[id] = entry;
    }
    const seen = cleanLast(copy?.last);
    if (seen && newer(seen, last, 'at')) last = seen;
  }
  return { ratings: Object.fromEntries(Object.entries(ratings).sort(([a], [b]) => (a < b ? -1 : 1))), last };
}

/* ---------- Changes ---------- */

// Always later than the entry it replaces, even if this computer's clock is behind.
const after = (previous, now) => new Date(Math.max(now, previous ? Date.parse(previous) + 1 : 0)).toISOString();

export function rate(progress, id, rating, now = Date.now()) {
  const previous = progress.ratings[id];
  let streak = 0;
  if (rating === 'known') {
    // Only a question that was due moves to a longer interval. Clicking twice in a row changes nothing.
    streak = previous?.rating === 'known' ? previous.streak + (isDue(previous, now) ? 1 : 0) : 1;
  }
  const entry = { rating, streak, at: new Date(now).toISOString(), changed: after(previous?.changed, now) };
  return merge({ ...progress, ratings: { ...progress.ratings, [id]: entry } });
}

export function open(progress, id, now = Date.now()) {
  if (progress.last?.id === id) return progress;
  return merge({ ...progress, last: { id, at: after(progress.last?.at, now) } });
}

export const reset = (progress, now = Date.now()) =>
  Object.keys(progress.ratings).reduce((p, id) => rate(p, id, null, now), { ...progress, last: null });

// Brings back ratings from a backup. A rating made since then is kept, but a cleared one is restored.
export function restore(progress, backup, now = Date.now()) {
  const result = merge(progress, backup);
  for (const [id, entry] of Object.entries(merge(backup).ratings)) {
    const current = progress.ratings[id];
    if (entry.rating && !current?.rating) result.ratings[id] = { ...entry, changed: after(current?.changed, now) };
  }
  return result;
}

/* ---------- Questions to ask about progress ---------- */

export const hasDate = entry => entry.at > '2000';
export const dueAt = entry => Date.parse(entry.at) + INTERVALS[Math.min(entry.streak, INTERVALS.length) - 1] * DAY;
// Due from the start of that day, whatever time of day it was studied.
export const isDue = (entry, now = Date.now()) => entry?.rating === 'known' && new Date(dueAt(entry)).setHours(0, 0, 0, 0) <= now;

// 'none', 'review' (marked Review again), 'due' (known, but time to check again) or 'known'
export function statusOf(progress, id, now = Date.now()) {
  const entry = progress.ratings[id];
  if (!entry?.rating) return 'none';
  return entry.rating === 'review' ? 'review' : isDue(entry, now) ? 'due' : 'known';
}

// "known" includes questions that are due, so progress never goes backwards just because time passed.
export function totals(progress, ids, now = Date.now()) {
  const count = { total: ids.length, known: 0, review: 0, none: 0, toReview: 0 };
  for (const id of ids) {
    const status = statusOf(progress, id, now);
    count[status === 'due' ? 'known' : status]++;
    if (status === 'review' || status === 'due') count.toReview++;
  }
  return count;
}

// The last question if it hasn't been rated since it was opened. Otherwise the next one without a rating.
export function continueFrom(progress, ids) {
  const { last, ratings } = progress;
  const i = last ? ids.indexOf(last.id) : -1;
  if (i >= 0 && !(ratings[last.id]?.rating && ratings[last.id].changed >= last.at)) return last.id;
  return [...ids.slice(i + 1), ...ids.slice(0, i + 1)].find(id => !ratings[id]?.rating) ?? null;
}

/* ---------- Saving and loading ---------- */

export const serialize = progress => JSON.stringify({ app: APP, version: VERSION, ...merge(progress) }, null, 2) + '\n';

// Throws unless the text is empty or a progress file from this site.
export function parse(text) {
  if (!text.trim()) return empty();
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('it is damaged or only partly synced'); }
  if (data?.app !== APP) throw new Error('it is not a progress file from this site');
  if (!(data.version <= VERSION)) throw Object.assign(new Error('it was saved by a newer version of this site. Reload the page'), { newer: true });
  return merge(data);
}

// What this browser saved. The very first version used { "01-language-basics/01-pass-by-value": "known" }.
export function parseLocal(text) {
  if (!text) return empty();
  const data = JSON.parse(text);
  if (data?.app) return parse(text);
  return merge({
    ratings: Object.fromEntries(Object.entries(data).map(([path, rating]) =>
      [path.replace(/^.*\//, '').replace(/^\d+-/, ''), rating ? { rating, at: NO_DATE } : null])),
  });
}
