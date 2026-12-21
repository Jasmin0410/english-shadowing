import assert from 'node:assert/strict';
import { splitSentences } from '../src/lib/splitSentences.js';
import { unwrapLines } from '../src/lib/unwrapLines.js';

const cases = [
  [
    '句子中間的折行',
    'It rained all day last Saturday, so I\nstayed home and cleaned my\ndesk. Then I slept.',
    'It rained all day last Saturday, so I stayed home and cleaned my desk. Then I slept.',
  ],
  [
    '下一行大寫，但上一行還沒完',
    'I went there with\nTom and met Mr.\nLee.',
    'I went there with Tom and met Mr. Lee.',
  ],
  [
    '整段折行（有的行剛好以大寫開頭）',
    'My grandmother grew up in a small town near\nLondon before the war. She often told us about\nthe old market.',
    'My grandmother grew up in a small town near London before the war. She often told us about the old market.',
  ],
  ['連字號拆開的單字', 'This is an exam-\nple of it.', 'This is an example of it.'],
  ['空行分段要保留', 'First part.\n\nSecond part\nis here.', 'First part.\n\nSecond part is here.'],
  ['引號後的某人說', '"Really?"\nTom asked.\nHe left.', '"Really?" Tom asked.\nHe left.'],
  ['清單不接', 'Milk\nEggs\nBread', 'Milk\nEggs\nBread'],
  ['項目符號不接', 'Buy these:\n- milk\n- eggs', 'Buy these:\n- milk\n- eggs'],
  ['對話不接', "Tom: Hi, I'm Tom.\nAmy: Hello.", "Tom: Hi, I'm Tom.\nAmy: Hello."],
  ['一行一句不接', 'I get up early.\nI eat breakfast.', 'I get up early.\nI eat breakfast.'],
  ['Windows 換行', 'I like\r\ntea.', 'I like tea.'],
  ['空輸入', '', ''],
];
for (const [name, input, expected] of cases) assert.equal(unwrapLines(input), expected, name);

// 使用者自己按的換行：斷句時一定照著斷
assert.deepEqual(
  splitSentences('I stayed home\nbecause it rained.').map((s) => s.text),
  ['I stayed home', 'because it rained.'],
);
console.log(`通過 ${cases.length + 1} 項折行測試`);
