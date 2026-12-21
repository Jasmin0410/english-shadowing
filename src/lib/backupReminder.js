// 備份提醒：使用者自己的文章只存在本機，太久沒備份時提醒一次。
// 兩種時機：
//   1. 自己的文章達到 5 篇（之前沒在 5 篇以上時備份過），只提醒一次。
//   2. 距離上次備份或上次提醒（都沒有就從第一次使用算起）超過 30 天。

export const REMIND_COUNT = 5;
export const REMIND_DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;

/**
 * @param {{ count: number, meta: object, now: number }} p
 *   count：使用者自己的文章數（不含範例）
 *   meta：{ firstSeenAt, lastBackupAt, backupCount, lastRemindAt, countReminded }
 * @returns {'count' | 'time' | null}
 */
export function backupReminder({ count, meta, now }) {
  if (count <= 0) return null;
  if (count >= REMIND_COUNT && !meta.countReminded && (meta.backupCount ?? 0) < REMIND_COUNT) {
    return 'count';
  }
  const since = Math.max(meta.firstSeenAt ?? now, meta.lastBackupAt ?? 0, meta.lastRemindAt ?? 0);
  if (now - since >= REMIND_DAYS * DAY) return 'time';
  return null;
}

// 按「稍後」或打開備份視窗：這次的提醒算處理過了
export const markReminded = (meta, count, now) => ({
  ...meta,
  lastRemindAt: now,
  countReminded: meta.countReminded || count >= REMIND_COUNT,
});

// 成功複製備份
export const markBackedUp = (meta, count, now) => ({
  ...meta,
  lastBackupAt: now,
  backupCount: count,
  countReminded: meta.countReminded || count >= REMIND_COUNT,
});
