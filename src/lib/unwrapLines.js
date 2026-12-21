// 從網頁、PDF、Email 貼上的文章常常每行都折行，而網站遇到換行就斷句，
// 所以貼上或匯入時先把折行接回來。只在貼上時做：之後使用者自己按的換行要保留。

import { DIALOGUE_TAG } from './splitSentences.js';

const LIST_ITEM = /^\s*(?:[-*•–—]\s|\d+[.)]\s|[\p{L} .'’]{1,20}:\s)/u; // 清單、對話（Tom: …）
const SENTENCE_END = /[.!?…:。！？]["”’')\]]*$/;
// 這些字後面一定還有字，不會是一行的結尾
const UNFINISHED =
  /(?:,|\b(?:a|an|the|and|or|but|of|to|in|on|at|for|from|with|by|as|if|that|my|your|his|her|its|our|their|is|are|was|were|be|I|Mr\.|Mrs\.|Ms\.|Dr\.))$/;

/** 一整段都折行：行數夠多、每行長度差不多，而且至少有一行從小寫開始 */
function looksWrapped(lines) {
  if (lines.length < 3) return false;
  const longest = Math.max(...lines.map((l) => l.length));
  return (
    longest >= 40 &&
    lines.slice(0, -1).every((l) => l.length >= longest * 0.6) &&
    lines.slice(1).some((l) => /^\p{Ll}/u.test(l))
  );
}

export function unwrapLines(text) {
  return String(text ?? '')
    .replace(/\r\n?/g, '\n')
    .split(/(\n[ \t]*\n\s*)/) // 空行一定是分段；保留原本的空行
    .map((block, i) => {
      if (i % 2) return block;
      const lines = block.split('\n').map((l) => l.trim());
      const wrapped = looksWrapped(lines);
      return lines.reduce((out, line) => {
        const last = out.slice(out.lastIndexOf('\n') + 1);
        // 引號後面換行接「某人說」（"Really?"／Tom asked.）也是同一句
        const join =
          !LIST_ITEM.test(line) &&
          (wrapped ||
            (/[?!]["”’']$/.test(last) && DIALOGUE_TAG.test(line)) ||
            UNFINISHED.test(last) ||
            (/^\p{Ll}/u.test(line) && !SENTENCE_END.test(last)));
        if (!join) return `${out}\n${line}`;
        // 行尾用連字號拆開的單字：exam-／ple → example
        if (/\p{Ll}-$/u.test(last) && /^\p{Ll}/u.test(line)) return out.slice(0, -1) + line;
        return `${out} ${line}`;
      });
    })
    .join('');
}
