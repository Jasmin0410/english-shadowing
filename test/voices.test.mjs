import assert from 'node:assert/strict';
import { accentOf, listAccents, pickAccent, rankVoices } from '../src/lib/voices.js';

const v = (name, lang) => ({ name, lang, voiceURI: name });
const names = (list, accent) => rankVoices(list, accent).map((r) => r.voice.name);

assert.equal(accentOf(v('', 'en-US')), 'US');
assert.equal(accentOf(v('', 'en_GB')), 'GB'); // Android 用底線
assert.equal(accentOf(v('', 'en-GB-scotland')), 'GB');
assert.equal(accentOf(v('', 'en')), '');
assert.equal(accentOf(v('', 'ko-KR')), null);

const mac = [
  v('Albert', 'en-US'),
  v('Bad News', 'en-US'),
  v('Eddy (English (US))', 'en-US'),
  v('Nicky', 'en-US'),
  v('Samantha', 'en-US'),
  v('Daniel', 'en-GB'),
  v('Yuna', 'ko-KR'),
];
// 搞怪語音不列、Eloquence 排最後、預設語音優先
assert.deepEqual(names(mac, 'US'), ['Samantha', 'Nicky', 'Eddy (English (US))']);
assert.deepEqual(names(mac, 'GB'), ['Daniel']);
// 高品質語音優先
assert.equal(names([...mac, v('Google US English', 'en-US')], 'US')[0], 'Google US English');
assert.equal(names([...mac, v('Ava (Premium)', 'en-US')], 'US')[0], 'Ava (Premium)');

assert.deepEqual(listAccents([v('a', 'en-ZA'), v('b', 'en-IN'), ...mac]), ['US', 'GB', 'IN', 'ZA']);
// 裝置沒有想要的口音：先退回美式，再退回找得到的
assert.equal(pickAccent(['US', 'GB'], 'GB'), 'GB');
assert.equal(pickAccent(['US', 'GB'], 'AU'), 'US');
assert.equal(pickAccent(['GB'], 'US'), 'GB');
assert.equal(pickAccent([], 'US'), null);
console.log('通過語音與口音測試');
