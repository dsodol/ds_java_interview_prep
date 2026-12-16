import test from 'node:test';
import assert from 'node:assert/strict';
import { continueFrom, dueAt, empty, merge, open, parse, parseLocal, rate, reset, restore, serialize, statusOf, totals } from '../site/progress.js';

const DAY = 86_400_000;
const T = Date.parse('2026-12-01T10:00:00Z');
const day = n => T + n * DAY;
const ids = ['a', 'b', 'c', 'd'];

test('merging keeps the newest entry for each question, in either order', () => {
  const desktop = rate(rate(empty(), 'a', 'known', day(0)), 'b', 'review', day(3));
  const laptop = rate(rate(empty(), 'a', 'review', day(1)), 'c', 'known', day(0));
  const merged = merge(desktop, laptop);
  assert.deepEqual(merged, merge(laptop, desktop));
  assert.deepEqual(Object.entries(merged.ratings).map(([id, r]) => [id, r.rating]), [['a', 'review'], ['b', 'review'], ['c', 'known']]);
});

test('two different entries with the same time merge the same way on every computer', () => {
  const one = rate(empty(), 'a', 'known', T), two = rate(empty(), 'a', 'review', T);
  assert.deepEqual(merge(one, two), merge(two, one));
});

test('the last question follows you to another computer', () => {
  const desktop = open(empty(), 'a', day(0)), laptop = open(empty(), 'b', day(1));
  assert.equal(merge(laptop, desktop).last.id, 'b');
});

test('clearing a rating is not undone by an older copy', () => {
  const before = rate(empty(), 'a', 'known', day(0));
  assert.equal(merge(before, rate(before, 'a', null, day(1))).ratings.a.rating, null);
});

test('a new rating wins even if this computer has a slow clock', () => {
  const ahead = rate(empty(), 'a', 'known', day(30));
  assert.equal(merge(ahead, rate(ahead, 'a', 'review', day(0))).ratings.a.rating, 'review');
});

test('known questions come back after longer and longer gaps', () => {
  let p = rate(empty(), 'a', 'known', day(0));
  assert.equal(dueAt(p.ratings.a), day(3));
  assert.equal(statusOf(p, 'a', day(2)), 'known');
  assert.equal(statusOf(p, 'a', day(3)), 'due');
  p = rate(p, 'a', 'known', day(3));
  assert.equal(dueAt(p.ratings.a), day(3 + 7));
  p = rate(p, 'a', 'known', day(3));
  assert.equal(p.ratings.a.streak, 2, 'a second click on the same day does not count again');
  for (let i = 0; i < 9; i++) p = rate(p, 'a', 'known', dueAt(p.ratings.a));
  assert.equal(dueAt(p.ratings.a) - Date.parse(p.ratings.a.at), 60 * DAY, 'the gap stops growing at 60 days');
  p = rate(p, 'a', 'review', day(900));
  assert.equal(rate(p, 'a', 'known', day(901)).ratings.a.streak, 1, 'forgetting starts over');
});

test('a question is due from the morning, even if it was studied in the evening', () => {
  const evening = new Date(2026, 11, 1, 21).getTime();
  const p = rate(empty(), 'a', 'known', evening);
  assert.equal(statusOf(p, 'a', new Date(2026, 11, 3, 23).getTime()), 'known');
  assert.equal(statusOf(p, 'a', new Date(2026, 11, 4, 8).getTime()), 'due');
});

test('totals count a due question as known and as something to review', () => {
  const p = rate(rate(empty(), 'a', 'known', day(0)), 'b', 'review', day(0));
  assert.deepEqual(totals(p, ids, day(10)), { total: 4, known: 1, review: 1, none: 2, toReview: 2 });
});

test('continue opens the last question until it is rated, then the next one without a rating', () => {
  assert.equal(continueFrom(empty(), ids), 'a');
  let p = open(empty(), 'b', day(0));
  assert.equal(continueFrom(p, ids), 'b');
  p = rate(p, 'b', 'known', day(0) + 1);
  assert.equal(continueFrom(p, ids), 'c');
  p = rate(rate(p, 'c', 'known', day(1)), 'd', 'review', day(1));
  assert.equal(continueFrom(p, ids), 'a', 'goes back to a question that was skipped');
  assert.equal(continueFrom(rate(p, 'a', 'known', day(1)), ids), null);
  assert.equal(continueFrom({ ...empty(), last: { id: 'deleted-question', at: new Date(T).toISOString() } }, ids), 'a');
});

test('a reset reaches other computers, and a backup can undo it', () => {
  const before = open(rate(rate(empty(), 'a', 'known', day(0)), 'b', 'review', day(0)), 'b', day(0));
  const backup = parse(serialize(before));
  const after = merge(before, reset(before, day(1)));
  assert.equal(totals(after, ids, day(1)).none, 4);
  const restored = merge(after, restore(after, backup, day(2)));
  assert.equal(totals(restored, ids, day(1)).none, 2);
  assert.equal(restored.ratings.a.at, before.ratings.a.at, 'the study date is kept');
});

test('restoring a backup keeps newer ratings', () => {
  const backup = rate(empty(), 'a', 'review', day(0));
  assert.equal(restore(rate(backup, 'a', 'known', day(1)), backup, day(2)).ratings.a.rating, 'known');
});

test('files: round trip, empty, damaged, foreign, newer and version 1', () => {
  const p = open(rate(empty(), 'a', 'known', T), 'b', T);
  assert.deepEqual(parse(serialize(p)), p);
  assert.deepEqual(parse(''), empty());
  assert.throws(() => parse('{"app": "ds_java_'), /damaged/);
  assert.throws(() => parse('{"app": "other"}'), /not a progress file/);
  assert.throws(() => parse('{"app": "ds_java_interview_prep", "version": 3}'), /newer version/);
  const v1 = parse('{"app":"ds_java_interview_prep","version":1,"ratings":{"a":{"rating":"known","at":"2026-12-01T10:00:00.000Z"}}}');
  assert.deepEqual(v1.ratings.a, { rating: 'known', streak: 1, at: '2026-12-01T10:00:00.000Z', changed: '2026-12-01T10:00:00.000Z' });
});

test('bad entries are dropped', () => {
  const at = new Date(T).toISOString();
  assert.deepEqual(merge({ ratings: { a: { rating: 'great', at }, b: { rating: 'known', at: 'soon' }, '<b>': { rating: 'known', at }, c: null }, last: { id: '<i>', at } }), empty());
});

test('ratings from the very first version are kept, and lose to any newer one', () => {
  const old = parseLocal('{"01-language-basics/02-integer-cache":"review"}');
  assert.equal(old.ratings['integer-cache'].rating, 'review');
  assert.equal(merge(old, rate(empty(), 'integer-cache', 'known', T)).ratings['integer-cache'].rating, 'known');
});
