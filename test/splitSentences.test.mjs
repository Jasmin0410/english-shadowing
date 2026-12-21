import assert from 'node:assert/strict';
import { splitSentences } from '../src/lib/splitSentences.js';
import { SAMPLE_ARTICLE } from '../src/lib/storage.js';

const texts = (s) => splitSentences(s).map((x) => x.text);

// 用 | 標出預期的斷點；接起來就是輸入
const cases = [
  ['基本斷句', "I'm a student.| I get up early!| Do you?"],
  ['小數點', 'It costs 4.5 dollars.| Version 3.1 is out.'],
  ['網址與檔名', 'Go to example.com now.| I use Node.js at work.'],
  ['稱謂', 'Mr. Lee met Mrs. Chen and Dr. Smith.| Prof. Brown was late.'],
  ['e.g. i.e. vs.', 'Bring snacks, e.g. fruit.| It was cats vs. dogs.| One day, i.e. Monday.'],
  ['a.m. p.m. 在句中', 'I wake up at 7 a.m. on weekdays.| We met at 5 p.m. Friday.'],
  ['a.m. p.m. 在句尾', 'I got home at 9 p.m.| Dinner was cold.'],
  ['etc.', 'I bought milk, eggs, etc. at the shop.| We had tea, cake, etc.| Then we left.'],
  ['括號裡的 etc.', 'Fruit (apples, etc.) is healthy.| Eat it.'],
  [
    'U.S. U.K.',
    'The U.S. Army is large.| He lives in the U.S.| He likes it.| The U.K. is smaller.',
  ],
  ['人名縮寫', 'John F. Kennedy was president.| J. K. Rowling writes books.'],
  ['代名詞 I 在句尾', "So do I.| Let's go.| She is taller than I.| Tom is not."],
  ['St.', "We visited St. Patrick's Cathedral.| It was on Main St.| It was big."],
  ['Ph.D.', 'She has a Ph.D. in physics.| He has a Ph.D.| He is smart.'],
  ['No. 與單獨的 No', 'Take bus No. 5 today.| No.| I walked.'],
  ['月份縮寫', 'It opens on Jan. 3 this year.| See you in March.'],
  ['引號後接 she said', '"I\'m tired," she said.| We went home.'],
  ['問號引號後接人名', '"Are you okay?" Tom asked.| "Yes!" I said.| He smiled.'],
  ['驚嘆號引號後接一般句子', 'She shouted, "Stop!"| The car stopped.'],
  ['句號在引號內', 'She said, "I\'m tired."| Then she left.'],
  ['引號內多句不斷', '"I\'m tired. Let\'s go home," he said.| I agreed.'],
  ['連續引號', '"How are you?"| "Fine."| "Good."'],
  ['彎引號', '“It’s late. Let’s go,” she said.| “Okay.”| We left.'],
  ['英式單引號與撇號', '‘It’s late. Don’t wait,’ he said.| I didn’t.'],
  ['句點在引號外', 'He used the word "go".| I left.'],
  ['沒關的引號不影響後面', 'He said "hello.| Then he left.| I waved.'],
  ['英吋', 'He is 5\'10" tall.| She is taller.| "Really?" I asked.'],
  ['刪節號接小寫或只有一個字', "Well... maybe.| So... I think it's fine.| Wait… What?"],
  ['刪節號接大寫', "I don't know...| Let's go.| He left…| Then it rained."],
  [
    '標點後接小寫不斷',
    'Yahoo! is a company.| He came (finally!) and sat.| It was "Go!" and he ran.',
  ],
  ['單位與日期縮寫', "She's 5 ft. tall.| It weighs 10 lbs. or so.| On Tues. we ate."],
  ['iPhone 可以當句首', 'I like it.| iPhones are expensive.'],
  ['直的單引號', "'Really?' she asked.| 'Yes.'| We left the boys' room."],
  [
    '長引文裡的句子分開',
    '"I\'m tired.| I want to go home.| It has been a very long day at work," she said.| OK.',
  ],
  ['句首的時間不斷', 'At 3 p.m. Tom left.| In the U.S. Most agreed.'],
  ['單一字母是名詞', 'She got a B.| Nobody knew.| Plan B.| Vitamins help.'],
  ['no 不是編號', 'I said no.| 5 people left.| Take bus no. 5 today.'],
  ['註腳與表情符號', 'Wash it.[1]| Dry it.[2][3]| So fun! 😀👍🏽| Bye.'],
  ['連續標點', 'Really?!| Yes.'],
  ['括號收尾', '(He was late.)| We started.'],
  ['漏空格', 'This is the end.|Next one.'],
  ['全部小寫', 'i went home.| then i slept.'],
  ['清單編號', '1. First thing.|\n2. Second thing.'],
  ['換行強制斷句', 'First line|\nSecond line'],
  ['Windows 換行', 'One.|\r\nTwo.'],
  ['空輸入', '  \n \n'],
];

for (const [name, marked] of cases) {
  const expected = marked
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  assert.deepEqual(texts(marked.replaceAll('|', '')), expected, name);
}

const sample = texts(SAMPLE_ARTICLE.body);
assert.equal(sample.length, 9, `範例文章句數：${sample.length}`);

console.log(`通過 ${cases.length + 1} 項斷句測試`);
