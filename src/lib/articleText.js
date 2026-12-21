// 整理使用者貼上的文章：抓出標題、去掉 AI 常加的 Markdown 符號。

const TITLE_LINE =
  /^\s*(?:#{1,6}\s*)?(?:\*\*)?\s*(?:題目|標題|标题|title)\s*[:：]\s*(?:\*\*)?\s*(.+?)\s*(?:\*\*)?\s*$/i;
const HEADING = /^\s*#{1,6}\s+(.+?)\s*#*\s*$/;

/** 去掉粗體／斜體／標題符號、分隔線，保留文字本身。 */
export function stripMarkdown(text) {
  return String(text ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .filter((line) => !/^\s*([-*_])\s*\1\s*\1[\s\-*_]*$/.test(line)) // --- *** ___
    .map((line) =>
      line
        .replace(/^\s*#{1,6}\s+/, '')
        .replace(/\*\*(.+?)\*\*/g, '$1')
        .replace(/__(.+?)__/g, '$1')
        .replace(/(^|[^*])\*(?!\s)([^*\n]+?)\*(?!\*)/g, '$1$2'),
    )
    .join('\n');
}

/**
 * 從貼上的文字中分出標題和本文。
 * 認得「Title: …」「標題：…」或第一行的 Markdown 標題（# …）。
 * @returns {{ title: string, body: string }} 沒有標題時 title 是空字串
 */
export function parseArticle(text) {
  const lines = String(text ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n');
  const first = lines.findIndex((l) => l.trim() !== '');
  if (first === -1) return { title: '', body: '' };

  let title = '';
  const m = lines[first].match(TITLE_LINE) || lines[first].match(HEADING);
  if (m) {
    title = stripMarkdown(m[1]).trim();
    lines.splice(first, 1);
  }

  const body = stripMarkdown(lines.join('\n'))
    .replace(/^\s*\n/, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return { title, body };
}
