import assert from 'node:assert/strict';
import { countWords, splitWords } from '../src/lib/words.js';

const words = (s) =>
  splitWords(s)
    .filter((w) => w.word)
    .map((w) => w.text);

const s = '"I don’t like well-known places," she said at 5 o\'clock.';
assert.deepEqual(words(s), [
  'I',
  'don’t',
  'like',
  'well-known',
  'places',
  'she',
  'said',
  'at',
  "o'clock",
]);
// 接起來要和原句一模一樣
for (const text of [s, '', '...', 'Café costs $4.50 (U.S. dollars)!'])
  assert.equal(
    splitWords(text)
      .map((w) => w.text)
      .join(''),
    text,
  );
assert.equal(countWords("It's 3 p.m. now."), 4);
console.log('通過單字切分測試');
