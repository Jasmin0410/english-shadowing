import assert from 'node:assert/strict';
import { buildPrompt, LEVELS, REGISTERS, TYPES } from '../src/lib/articlePrompt.js';
import { parseArticle, stripMarkdown } from '../src/lib/articleText.js';

// ── parseArticle ──
assert.deepEqual(parseArticle('Title: My Day\n\nI get up early. I eat breakfast.'), {
  title: 'My Day',
  body: 'I get up early. I eat breakfast.',
});
assert.deepEqual(parseArticle('**Title:** Weekend Plans\n\nI will meet a friend.'), {
  title: 'Weekend Plans',
  body: 'I will meet a friend.',
});
assert.deepEqual(parseArticle('# A Trip to London\n\nI saw **Big Ben**.\n\n---\n\nIt was fun.'), {
  title: 'A Trip to London',
  body: 'I saw Big Ben.\n\nIt was fun.',
});
assert.deepEqual(parseArticle('標題：咖啡\nI like coffee.'), {
  title: '咖啡',
  body: 'I like coffee.',
});
// 沒有標題：整段都是本文（句子裡剛好有 title 也不能當標題）
assert.deepEqual(parseArticle("I'm a student.\nThe title: unknown."), {
  title: '',
  body: "I'm a student.\nThe title: unknown.",
});
assert.deepEqual(parseArticle('   \n'), { title: '', body: '' });
// 不要誤刪正常內容裡的星號或數字
assert.equal(stripMarkdown('3 * 4 = 12'), '3 * 4 = 12');
assert.equal(stripMarkdown('I *really* like it'), 'I really like it');

// ── buildPrompt ──
const p = buildPrompt({ level: 'B1', type: 'news', topic: '颱風', length: 'short' }, 'zh');
assert.match(p, /CEFR B1（中級）/);
assert.match(p, /新聞：/);
assert.match(p, /【主題】颱風/);
assert.match(p, /5–8 句/);
assert.match(p, /正式的書面英文/); // 新聞自動用正式文體
assert.match(p, /Title: /); // 輸出格式要對得上 parseArticle
assert.match(p, /不要捏造/);

const d = buildPrompt({ type: 'daily', register: 'casual' }, 'zh');
assert.match(d, /輕鬆的口語/);
assert.match(d, /請自選一個符合類型/);

const c = buildPrompt({ type: 'custom', customType: '料理食譜' }, 'zh');
assert.match(c, /【文章類型】料理食譜/);

// 每個程度、類型都產生得出來，而且沒有殘留韓文版的內容
for (const lang of ['en', 'zh'])
  for (const { level } of LEVELS)
    for (const { id, register } of TYPES) {
      assert.ok(REGISTERS.some((r) => r.id === register && r.rule));
      const text = buildPrompt({ level, type: id }, lang);
      assert.ok(text.length > 200);
      assert.doesNotMatch(text, /[가-힣]|韓|Korea|TOPIK|undefined/);
    }

// 英文介面產生英文指令，預設是英文
const e = buildPrompt({ level: 'B2', type: 'travel', topic: 'Kyoto', length: 'long' });
assert.match(e, /CEFR B2 \(Upper intermediate\)/);
assert.match(e, /\[Article type\] Travel: /);
assert.match(e, /20–30 sentences/);
assert.match(e, /Title: \(English title\)/);
assert.doesNotMatch(e, /[\u4e00-\u9fff]/); // 不能混到中文

console.log('通過文章整理與 AI 指令測試');
