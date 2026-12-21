import assert from 'node:assert/strict';
import { estimateSpeechMs, SHADOW_PAUSES, shadowPauseMs } from '../src/lib/shadow.js';

// 有量到朗讀時間：時間 × 1.2 + 0.8 秒
assert.equal(shadowPauseMs(2000, '', 1, 'normal'), 3200);
// 太短的量測值不可信，改用估計；很短的句子至少 1 秒
assert.equal(shadowPauseMs(50, 'Yes.', 1, 'normal'), 1640);
assert.equal(shadowPauseMs(300, 'Yes.', 1, 'short'), 1000);
// 每分鐘約 150 字：10 個字約 4 秒
assert.equal(estimateSpeechMs("I don't think we should go to the park today.", 1), 4300);
// 沒量到：長句比短句停得久，語速慢停得久，數字算長一點
const short = shadowPauseMs(null, 'I am a student.', 1);
const long = shadowPauseMs(null, 'I usually have lunch with my friends near the office.', 1);
assert.ok(long > short, `${long} > ${short}`);
assert.ok(shadowPauseMs(null, 'I am a student.', 0.6) > short);
assert.ok(estimateSpeechMs('In 1990', 1) > estimateSpeechMs('In May', 1));
// 使用者選的停留時間；沒選過或不認得就用預設的「很長」
assert.deepEqual(
  Object.keys(SHADOW_PAUSES).map((p) => shadowPauseMs(3000, '', 1, p)),
  [3300, 4400, 6000, 8100],
);
assert.equal(shadowPauseMs(3000, '', 1, 'unknown'), 8100);
assert.equal(shadowPauseMs(3000, '', 1), 8100);
// 上限 30 秒
assert.equal(shadowPauseMs(60000, '', 1), 30000);
console.log(`通過跟讀停頓測試（短句 ${short} ms、長句 ${long} ms）`);
