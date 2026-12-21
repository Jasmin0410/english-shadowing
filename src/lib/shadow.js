// 跟讀模式：一句唸完後留給使用者跟讀的時間。
// 跟讀大約需要和原句一樣長，再加一點反應時間。

import { countWords } from './words.js';

const MIN_MS = 1000;
const MAX_MS = 30000;

// 使用者可以選的停留時間：原句朗讀時間 × times + extra 毫秒
export const SHADOW_PAUSES = {
  short: { times: 1, extra: 300 },
  normal: { times: 1.2, extra: 800 },
  long: { times: 1.6, extra: 1200 },
  longer: { times: 2.2, extra: 1500 },
};
export const DEFAULT_SHADOW_PAUSE = 'longer';
const WORDS_PER_SECOND = 2.5; // 約每分鐘 150 字

/** 沒量到實際朗讀時間時，用單字數估計。數字唸起來比較長（1990 = nineteen ninety），每個數字多算半個字。 */
export function estimateSpeechMs(text, rate = 1) {
  const digits = (String(text).match(/[0-9]/g) || []).length;
  const words = countWords(text) + digits * 0.5;
  return (words / (WORDS_PER_SECOND * Math.max(0.1, rate))) * 1000 + 300;
}

/**
 * @param {number|null} spokenMs 實際朗讀時間（量不到就傳 null）
 * @param {string} text 句子
 * @param {number} rate 語速
 * @param {string} pause SHADOW_PAUSES 的 key
 */
export function shadowPauseMs(spokenMs, text, rate, pause) {
  const { times, extra } = SHADOW_PAUSES[pause] ?? SHADOW_PAUSES[DEFAULT_SHADOW_PAUSE];
  const base = spokenMs && spokenMs > 200 ? spokenMs : estimateSpeechMs(text, rate);
  return Math.round(Math.min(MAX_MS, Math.max(MIN_MS, base * times + extra)));
}
