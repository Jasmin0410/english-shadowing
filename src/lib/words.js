// 把句子切成單字和其他符號，讓單字可以滑過／點選看翻譯。
// don't、well-known、o'clock 算一個單字；純數字不算。

const WORD = /[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu;

/** @returns {{ text: string, word: boolean }[]} 全部接起來會等於原句 */
export function splitWords(text) {
  const s = String(text ?? '');
  const out = [];
  let last = 0;
  for (const m of s.matchAll(WORD)) {
    if (m.index > last) out.push({ text: s.slice(last, m.index), word: false });
    out.push({ text: m[0], word: /\p{L}/u.test(m[0]) });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ text: s.slice(last), word: false });
  return out;
}

export const countWords = (text) => (String(text ?? '').match(WORD) || []).length;
