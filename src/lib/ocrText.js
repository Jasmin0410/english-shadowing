// 把文字辨識的結果整理成文章：
// 圖片裡的文字每行都會折行，但網站遇到換行就斷句，所以要先把折行接回完整的段落。

const MIN_CONFIDENCE = 30; // 低於這個多半是把圖案誤認成文字
const SHORT_LINE = 0.7; // 比段落寬度短這麼多，代表這行是刻意換行，不是折行

const joinLines = (a, b) =>
  // 行尾用連字號拆開的單字：exam-／ple → example
  /\p{Ll}-$/u.test(a) && /^\p{Ll}/u.test(b) ? a.slice(0, -1) + b : `${a} ${b}`;

const clean = (s) =>
  String(s ?? '')
    .replace(/\s+/g, ' ')
    .replace(/(^|[\s"“])[|[\]l](?=[\s'’])/g, '$1I') // 單獨的 | [ ] l 幾乎都是大寫 I
    .trim();

/** 沒有成對的方括號是雜訊：[I'm → I'm */
const dropStrayBrackets = (s) =>
  s.replace(/\[(?![^[\]]*\])/g, '').replace(/(^|\])([^[\]]*)\]/g, '$1$2');

/** 一張圖片的辨識結果（Tesseract 的 blocks）→ 段落 */
export function blocksToParagraphs(blocks) {
  const out = [];
  for (const block of blocks ?? [])
    for (const para of block.paragraphs ?? []) {
      if (para.confidence < MIN_CONFIDENCE) continue;
      const lines = (para.lines ?? []).filter((l) => clean(l.text));
      const left = Math.min(...lines.map((l) => l.bbox.x0));
      const width = Math.max(...lines.map((l) => l.bbox.x1)) - left;
      let cur = '';
      lines.forEach((line, i) => {
        const text = clean(line.text);
        cur = cur ? joinLines(cur, text) : text;
        const next = lines[i + 1];
        const short = line.bbox.x1 - left < width * SHORT_LINE;
        if (!next || (short && /^[\p{Lu}\d"“‘•-]/u.test(clean(next.text)))) {
          out.push(dropStrayBrackets(cur));
          cur = '';
        }
      });
    }
  return out.filter((p) => /\p{L}/u.test(p)); // 去掉頁碼、分隔線
}

/**
 * 全部圖片的段落 → 標題和本文。
 * 跨頁、跨欄被切開的句子會接回來（全部大寫的是標題，不接）；第一段如果像標題（短、沒有句尾標點）就當成標題。
 */
export function paragraphsToArticle(paragraphs) {
  const list = [];
  for (const p of paragraphs) {
    const prev = list[list.length - 1];
    if (prev && /^\p{Ll}/u.test(p) && /\p{Ll}/u.test(prev) && !/[.!?]["”’)]*$/.test(prev))
      list[list.length - 1] = joinLines(prev, p);
    else list.push(p);
  }
  const looksLikeTitle =
    list.length > 1 &&
    list[0].length <= 80 &&
    /^[\p{Lu}\d"“]/u.test(list[0]) &&
    !/[.!?,;:]["”’)]*$/.test(list[0]);
  return {
    title: looksLikeTitle ? list[0] : '',
    body: (looksLikeTitle ? list.slice(1) : list).join('\n\n'),
  };
}
