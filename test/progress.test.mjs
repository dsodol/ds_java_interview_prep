import test from 'node:test';
import assert from 'node:assert/strict';
import { merge, parse, serialize, upgrade } from '../site/progress.js';

const at = day => `2026-12-${String(day).padStart(2, '0')}T10:00:00.000Z`;

test('the newest rating wins for each question, whichever copy comes first', () => {
  const desktop = { records: { rating: 'known', at: at(10) }, enums: { rating: 'review', at: at(12) } };
  const laptop = { records: { rating: 'review', at: at(11) }, sealed: { rating: 'known', at: at(9) } };
  const expected = {
    enums: { rating: 'review', at: at(12) },
    records: { rating: 'review', at: at(11) },
    sealed: { rating: 'known', at: at(9) },
  };
  assert.deepEqual(merge(desktop, laptop), expected);
  assert.deepEqual(merge(laptop, desktop), expected);
});

test('clearing a rating is not undone by an older copy', () => {
  const merged = merge({ records: { rating: 'known', at: at(10) } }, { records: { rating: null, at: at(11) } });
  assert.equal(merged.records.rating, null);
});

test('bad entries are dropped', () => {
  assert.deepEqual(merge({ a: { rating: 'great', at: at(10) }, b: { rating: 'known', at: 'soon' }, '<b>': { rating: 'known', at: at(10) }, c: null }), {});
});

test('a saved file reads back the same', () => {
  const ratings = { records: { rating: 'known', at: at(10) } };
  assert.deepEqual(parse(serialize(ratings)), ratings);
});

test('an empty file is new, and anything else unexpected is refused', () => {
  assert.deepEqual(parse(''), {});
  assert.throws(() => parse('{"app": "ds_java_'), /damaged/);
  assert.throws(() => parse('{"app": "other"}'), /not a progress file/);
  assert.throws(() => parse('{"app": "ds_java_interview_prep", "version": 2}'), /newer version/);
});

test('ratings from the first version are kept, and lose to any newer rating', () => {
  const old = upgrade({ '01-language-basics/02-integer-cache': 'review' });
  assert.equal(old['integer-cache'].rating, 'review');
  assert.equal(merge(old, { 'integer-cache': { rating: 'known', at: at(1) } })['integer-cache'].rating, 'known');
});
