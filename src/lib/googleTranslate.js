// 用 Google 翻譯把英文翻成繁體中文（zh-TW）。
// 用的是 Google 翻譯網頁版使用的免費端點（不需要金鑰，但不是官方 API，用量大可能被暫時限制）。
// 結果會快取在 localStorage，同一句不會重複查。

const ENDPOINT = 'https://translate.googleapis.com/translate_a/single';
const CACHE_KEY = 'en-reader:v1:gt-cache';
const CACHE_MAX = 3000;

const memory = new Map(); // `${target}|${text}` → Promise<string>
const cacheKey = (text, target) => `${target}|${String(text ?? '').trim()}`;
let disk = null;

function loadDisk() {
  if (disk) return disk;
  try {
    disk = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') || {};
  } catch {
    disk = {};
  }
  return disk;
}

function saveDisk(key, zh) {
  const d = loadDisk();
  d[key] = zh;
  const keys = Object.keys(d);
  if (keys.length > CACHE_MAX) for (const k of keys.slice(0, keys.length - CACHE_MAX)) delete d[k];
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(d));
  } catch {
    /* 存不下就算了，只是下次要重查 */
  }
}

/** 已經查過的就直接拿（不發請求）。 */
export const cachedTranslation = (text, target) => loadDisk()[cacheKey(text, target)];

/** 開啟 Google 翻譯網頁（翻譯失敗時給使用者的備案）。 */
export const googleTranslateUrl = (text, target) =>
  `https://translate.google.com/?sl=en&tl=${target}&op=translate&text=${encodeURIComponent(text)}`;

/** @returns {Promise<string>} 失敗時 reject */
export function translate(text, target) {
  const q = String(text ?? '').trim();
  if (!q) return Promise.resolve('');
  const key = cacheKey(q, target);
  const hit = loadDisk()[key];
  if (hit) return Promise.resolve(hit);
  if (!memory.has(key)) {
    const url = `${ENDPOINT}?client=gtx&sl=en&tl=${target}&dt=t&q=${encodeURIComponent(q)}`;
    const p = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        const zh = (data?.[0] ?? [])
          .map((seg) => seg?.[0] ?? '')
          .join('')
          .trim();
        if (!zh) throw new Error('empty');
        saveDisk(key, zh);
        return zh;
      })
      .catch((e) => {
        memory.delete(key); // 失敗的下次重試
        throw e;
      });
    memory.set(key, p);
  }
  return memory.get(key);
}
