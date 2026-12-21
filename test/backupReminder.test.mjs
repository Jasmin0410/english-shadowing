import assert from 'node:assert/strict';
import { backupReminder, markBackedUp, markReminded } from '../src/lib/backupReminder.js';

const DAY = 24 * 60 * 60 * 1000;
const t0 = Date.UTC(2026, 0, 1);
const fresh = { firstSeenAt: t0 };
const check = (count, meta, now = t0) => backupReminder({ count, meta, now });

// 沒有自己的文章：不提醒
assert.equal(check(0, fresh, t0 + 100 * DAY), null);
// 4 篇、還沒滿 30 天：不提醒
assert.equal(check(4, fresh, t0 + 29 * DAY), null);
// 第 5 篇：提醒
assert.equal(check(5, fresh), 'count');
// 按過「稍後」：篇數提醒不再出現
let m = markReminded(fresh, 5, t0);
assert.equal(check(6, m, t0 + DAY), null);
// 從上次提醒算 30 天後：再提醒
assert.equal(check(6, m, t0 + 30 * DAY), 'time');
// 第一次使用 30 天後，只有 1 篇也會提醒
assert.equal(check(1, fresh, t0 + 30 * DAY), 'time');
// 已經在 5 篇以上時備份過：不會因篇數提醒
m = markBackedUp(fresh, 5, t0);
assert.equal(check(7, m, t0 + DAY), null);
// 備份時只有 3 篇，之後到 5 篇：要提醒
m = markBackedUp(fresh, 3, t0);
assert.equal(check(5, m, t0 + DAY), 'count');
// 備份後 30 天：提醒
m = markBackedUp(fresh, 5, t0 + 10 * DAY);
assert.equal(check(5, m, t0 + 39 * DAY), null);
assert.equal(check(5, m, t0 + 40 * DAY), 'time');

console.log('通過備份提醒測試');
