// Progress data: what it looks like, how two copies are merged, and how it is read from a file.
// A rating is { rating: 'known' | 'review' | null, at: ISO date }. null means the rating was cleared.

export const APP = 'ds_java_interview_prep';
const RATINGS = ['known', 'review', null];
const UNKNOWN_DATE = '1970-01-01T00:00:00.000Z';
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const valid = r => r && typeof r === 'object' && RATINGS.includes(r.rating) && !Number.isNaN(Date.parse(r.at));

// The newest rating wins, question by question.
export function merge(...copies) {
  const result = {};
  for (const copy of copies) {
    for (const [id, r] of Object.entries(copy ?? {})) {
      if (!ID.test(id) || !valid(r)) continue;
      const entry = { rating: r.rating, at: new Date(r.at).toISOString() };
      if (!result[id] || entry.at > result[id].at) result[id] = entry;
    }
  }
  return Object.fromEntries(Object.entries(result).sort(([a], [b]) => (a < b ? -1 : 1)));
}

// The first version of the site saved { "01-language-basics/01-pass-by-value": "known" }.
export function upgrade(saved) {
  if (!saved || typeof saved !== 'object') return {};
  if (saved.app === APP) return merge(saved.ratings);
  return merge(Object.fromEntries(Object.entries(saved)
    .filter(([, rating]) => rating === 'known' || rating === 'review')
    .map(([path, rating]) => [path.replace(/^.*\//, '').replace(/^\d+-/, ''), { rating, at: UNKNOWN_DATE }])));
}

export const serialize = ratings => JSON.stringify({ app: APP, version: 1, ratings: merge(ratings) }, null, 2) + '\n';

// Throws unless the text is empty or a progress file from this site.
export function parse(text) {
  if (!text.trim()) return {};
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('it is damaged or only partly synced'); }
  if (data?.app !== APP) throw new Error('it is not a progress file from this site');
  if (data.version !== 1) throw new Error('it was saved by a newer version of this site');
  return merge(data.ratings);
}
