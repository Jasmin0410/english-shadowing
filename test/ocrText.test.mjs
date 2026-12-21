import assert from 'node:assert/strict';
import { blocksToParagraphs, paragraphsToArticle } from '../src/lib/ocrText.js';

const para = (lines, confidence = 90) => ({
  confidence,
  lines: lines.map(([text, x1 = 100]) => ({ text, bbox: { x0: 0, x1 } })),
});
const read = (...paragraphs) => blocksToParagraphs([{ paragraphs }]);

// 折行接回同一段，連字號拆開的單字也接回來
assert.deepEqual(
  read(para([['It rained all day, so I\n'], ['stayed at home for an exam-'], ['ple.', 10]])),
  ['It rained all day, so I stayed at home for an example.'],
);
// 刻意換行（這行很短、下一行大寫開頭）要保留
assert.deepEqual(read(para([['Milk', 20], ['Eggs', 20], ['A loaf of fresh brown bread']])), [
  'Milk',
  'Eggs',
  'A loaf of fresh brown bread',
]);
// 頁碼、誤認的圖案不要
assert.deepEqual(read(para([['12', 5]]), para([['~~ xq']], 12), para([['Hello.']])), ['Hello.']);
assert.deepEqual(read(para([["| think | can. |'m sure."]])), ["I think I can. I'm sure."]);
// 沒有成對的方括號是雜訊，成對的保留
assert.deepEqual(read(para([["[I'm tired [sic] of it."]])), ["I'm tired [sic] of it."]);
assert.deepEqual(blocksToParagraphs(null), []);

// 標題
assert.deepEqual(paragraphsToArticle(['A Rainy Day', 'It rained.', 'I slept.']), {
  title: 'A Rainy Day',
  body: 'It rained.\n\nI slept.',
});
assert.equal(paragraphsToArticle(['It rained.', 'I slept.']).title, '');
assert.deepEqual(paragraphsToArticle(['Hello there']), { title: '', body: 'Hello there' });
// 跨頁的句子接起來
assert.equal(
  paragraphsToArticle(['I went to the', 'park.', 'It was fun.']).body,
  'I went to the park.\n\nIt was fun.',
);
// 全部大寫的標題不能和小寫開頭的內文黏在一起
assert.equal(paragraphsToArticle(['MY DAY', 'hat a day.', 'Bye.']).title, 'MY DAY');
assert.deepEqual(paragraphsToArticle([]), { title: '', body: '' });
console.log('通過圖片文字整理測試');
