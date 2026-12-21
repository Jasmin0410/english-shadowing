import { DEFAULT_SHADOW_PAUSE } from './shadow.js';
import { DEFAULT_ACCENT } from './voices.js';

const ARTICLES_KEY = 'en-reader:v1:articles';
const SETTINGS_KEY = 'en-reader:v1:settings';

export const DEFAULT_SETTINGS = {
  rate: 0.9, // 語速
  gap: 0, // 句間停頓（秒）
  repeat: false, // 單句重複
  listenMode: false, // 聽力模式：遮住還沒聽到的句子
  accent: DEFAULT_ACCENT, // 口音（地區碼）
  voiceURI: '', // 空字串 = 系統自動選擇
  shadowing: false, // 跟讀模式：每句後依長度停頓
  shadowPause: DEFAULT_SHADOW_PAUSE, // 跟讀時停留多久
  showTranslation: false, // 顯示中文翻譯（句子與單字）
};

// 預設範例文章（CEFR A2–B1 程度）
export const SAMPLE_ARTICLE = {
  id: 'sample-rainy-saturday',
  sample: true,
  title: 'A Rainy Saturday',
  body: `It rained all day last Saturday, so I stayed home.
I usually go for a run in the morning, but the park was too wet.
Instead, I made a cup of coffee and cleaned my desk.

Around noon, my friend Emma called me.
She asked, "Do you want to come over for lunch?"
I took the bus to her place and picked up some bread on the way.
We made tomato soup and talked for hours.
By the time I left, the rain had finally stopped.
It wasn't the day I had planned, but I really enjoyed it.`,
  createdAt: 0,
};

function read(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const isArticle = (a) =>
  a && typeof a.id === 'string' && typeof a.title === 'string' && typeof a.body === 'string';

export function loadArticles() {
  const saved = read(ARTICLES_KEY);
  if (Array.isArray(saved)) {
    // 沒被編輯過的舊範例文章（sample: true）換成目前的範例
    const list = saved.filter(isArticle).map((a) => (a.sample ? SAMPLE_ARTICLE : a));
    if (list.length > 0 || saved.length === 0) return list;
  }
  return [SAMPLE_ARTICLE];
}

export const saveArticles = (articles) => write(ARTICLES_KEY, articles);

export function loadSettings() {
  const saved = read(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...(saved && typeof saved === 'object' ? saved : {}) };
}

export const saveSettings = (settings) => write(SETTINGS_KEY, settings);

const PROMPT_KEY = 'en-reader:v1:prompt-options';
export const loadPromptOptions = () => {
  const saved = read(PROMPT_KEY);
  return saved && typeof saved === 'object' ? saved : {};
};
export const savePromptOptions = (options) => write(PROMPT_KEY, options);

const BACKUP_KEY = 'en-reader:v1:backup';
// 備份提醒用的紀錄；第一次讀取時記下開始使用的時間，30 天提醒從這裡算起
export function loadBackupMeta() {
  const saved = read(BACKUP_KEY);
  const meta = saved && typeof saved === 'object' ? saved : {};
  if (!meta.firstSeenAt) {
    meta.firstSeenAt = Date.now();
    write(BACKUP_KEY, meta);
  }
  return meta;
}
export const saveBackupMeta = (meta) => write(BACKUP_KEY, meta);

// 請瀏覽器把這個網站的資料標成「不要自動清理」。
// Chrome／Safari 會自己判斷、不會跳視窗；Firefox 可能會問使用者，所以只在有自己的文章時才呼叫。
export async function requestPersistentStorage() {
  try {
    if (!navigator.storage?.persist) return false;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export const newId = () => `a-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
