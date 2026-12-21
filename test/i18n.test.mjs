import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { langFromBrowser, makeT, MESSAGES } from '../src/i18n.js';

const { en, zh } = MESSAGES;

// 英文有的中文都要有；中文多出來的只能是翻譯功能的文案（英文介面沒有翻譯）
const ZH_ONLY = [
  'openInGoogle',
  'retry',
  'trFailed',
  'translate',
  'translateMark',
  'translateTitle',
  'translating',
  'wordTrFailed',
];
assert.deepEqual(
  Object.keys(en).filter((k) => !(k in zh)),
  [],
);
assert.deepEqual(
  Object.keys(zh)
    .filter((k) => !(k in en))
    .sort(),
  ZH_ONLY,
);

// 程式裡用到的 key 都存在
const src = new URL('../src/', import.meta.url);
for (const f of readdirSync(src, { recursive: true }).filter((n) => n.endsWith('.jsx')))
  for (const [, key] of readFileSync(new URL(f, src), 'utf8').matchAll(/\bt\('([^']+)'/g))
    assert.ok(key in zh, `${f} 用到不存在的文案：${key}`);

// 沒有殘留韓文版的內容
assert.doesNotMatch(JSON.stringify(MESSAGES), /[가-힣ㄱ-ㅎ]|韓|Korea|TOPIK/);

assert.equal(makeT('zh')('meta', { n: 3, w: 20 }), '共 3 句・20 個單字');
assert.equal(makeT('en')('accent.GB'), 'British');

// 預設語言跟著瀏覽器
assert.equal(langFromBrowser('zh-TW'), 'zh');
assert.equal(langFromBrowser('zh-Hant-HK'), 'zh');
assert.equal(langFromBrowser('en-US'), 'en');
assert.equal(langFromBrowser('ja'), 'en');
assert.equal(langFromBrowser(undefined), 'en');
console.log('通過介面文案測試');
