// 英文文章斷句。規則：
// 1. 換行一定斷句（使用者可用換行強制拆句）。貼上時的折行由 unwrapLines.js 先接好。
// 2. . ! ? 之後斷句（也認得全形的 。！？）；後面接小寫就不斷（Yahoo! is…、5 ft. tall），除非整篇都用小寫打字。
// 3. 短的引號內不斷句；引號裡超過 LONG_QUOTE 個單字時，裡面的句子會分開，比較好跟讀。
//    引號以 . ! ? 收尾時，看後面接什麼：
//    "Are you okay?" Tom asked. 是同一句；She said, "I'm tired." Then she left. 是兩句。
// 4. 縮寫（Mr.、e.g.、a.m.、U.S.）、小數點（4.5）、網址（example.com）、清單編號（1.）不斷句。
// 5. 刪節號後面接大寫、而且前面不只一個字才斷句（Well... I think 不斷）。

import { countWords } from './words.js';

const LONG_QUOTE = 12;
const ENDS = new Set(['.', '!', '?', '…', '。', '！', '？']);
const CLOSER_OF = { '“': '”', '‘': '’', '「': '」', '『': '』', '《': '》' };
const TAIL =
  /^[.!?。！？)\]）］”’」』》]*(?:\[\d+\])*(?:\s*\p{Extended_Pictographic}(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u200d|\ufe0f)*)*/u;

// 後面一定還有字的縮寫，永遠不斷句
const NEVER_END = new Set(
  'mr mrs ms mx dr prof rev gen sen rep gov capt cmdr lt col sgt vs e.g i.e a.k.a cf approx'.split(
    ' ',
  ),
);
// 可能剛好在句尾的縮寫：後面接大寫字（星期、月份、時區除外）才斷句
const MAY_END = new Set('etc a.m p.m jr sr inc ltd co corp ave blvd rd dept est'.split(' '));
const AFTER_TIME =
  /^(?:(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day|January|February|March|April|May|June|July|August|September|October|November|December|[ECMP][SD]?T|GMT|UTC)\b/;
// 後面接數字時才是縮寫：No. 5、Jan. 3（單獨的 "No." 是完整的一句）
const BEFORE_NUMBER = new Set(
  'no nos fig vol ch pp p jan feb mar apr jun jul aug sep sept oct nov dec'.split(' '),
);
// U.S.、St.、人名縮寫（John F. Kennedy）後面常接大寫的專有名詞，所以只有接這些常見的句首字才斷句
const STARTER =
  /^(?:I|You|He|She|It|We|They|The|A|An|This|That|These|Those|There|Here|My|Your|His|Her|Its|Our|Their|And|But|So|Or|If|When|While|After|Before|Because|Although|Then|Now|Later|However|Also|In|On|At|For|From|With|As|By|To|What|Why|How|Who|Where|Is|Are|Was|Were|Do|Does|Did|Can|Could|Will|Would|Let|Please|Yes|No|Not|Most|Many|Some|One|Nobody|Everyone|Everybody|Someone|Nothing|Everything|People|Today|Tomorrow|Yesterday|Since|During|Instead|Maybe|Perhaps|Once|Every|Another|Finally|Have|Has|Had|Should|Thanks|Thank|Sorry)(?=['’\s,]|$)/;

const SPEECH_VERB =
  'said|says|asked|asks|replied|answered|shouted|yelled|cried|whispered|called|added|explained|wondered|thought|exclaimed|laughed|screamed|muttered|told|continued|repeated|demanded';
// 引號後面的「某人說」：Tom asked、I said、the old man shouted、said Tom
export const DIALOGUE_TAG = new RegExp(`^(?:[\\p{L}.'’-]+\\s+){0,3}(?:${SPEECH_VERB})\\b`, 'u');

const isDigit = (c) => c !== undefined && c >= '0' && c <= '9';
const isLetter = (c) => c !== undefined && /\p{L}/u.test(c);
const isUpper = (c) => c !== undefined && /\p{Lu}/u.test(c);
const isLower = (c) => c !== undefined && /\p{Ll}/u.test(c);

const wordsIn = (text) => text.trim().split(/\s+/).filter(Boolean).length;
// At 3 p.m. Tom left.：短短的介系詞開頭還不是完整的句子
const LEAD_IN = /^["“‘']?(?:At|By|Around|About|Until|From|After|Before|Since|On|In|Near|Outside)\s/;
// a B.、Plan B.、Vitamin C.：單一字母是名詞，不是人名縮寫
const LETTER_NOUN =
  /\b(?:an?|[Pp]lan|[Vv]itamin|[Gg]rade|[Tt]ype|[Cc]lass|[Gg]roup|[Pp]art|[Tt]eam)\s\p{Lu}$/u;

/** 句點是不是縮寫的一部分（不該斷句）。before = 這句到句點前的文字，rest = 句點後的文字 */
function isAbbreviation(before, rest) {
  const token = before.match(/[\p{L}.]+$/u)?.[0] ?? '';
  if (!token) return false;
  const next = rest.replace(/^[\s)\]”’"']+/, '');
  if (!next) return false; // 已經是結尾
  const lower = token.toLowerCase();
  const leadIn = LEAD_IN.test(before.trim()) && wordsIn(before) <= 4;

  if (NEVER_END.has(lower)) return true;
  // I said no. 5 people left. 的 no 不是「編號」
  if (lower === 'no' && /\b(?:said|say|says|answered|is|was)\s+no$/.test(before)) return false;
  if (BEFORE_NUMBER.has(lower) && isDigit(next[0])) return true;
  if (MAY_END.has(lower)) return leadIn || !/^[\p{Lu}"“‘'(]/u.test(next) || AFTER_TIME.test(next);
  // 代名詞 I 在句尾（So do I.）；後面接另一個縮寫才是人名（I. M. Pei）
  if (token === 'I') return /^\p{Lu}\./u.test(next);
  if (LETTER_NOUN.test(before)) return false;
  // St.、Ph.D.、U.S.、單一大寫字母
  if (/^(?:St|Mt|Ft|Ph\.D|\p{Lu}(?:\.\p{Lu})*)$/u.test(token)) return leadIn || !STARTER.test(next);
  return false;
}

/** 引號以 . ! ? 收尾後，要不要在引號後面斷句 */
function endsAfterQuote(mark, rest) {
  if (!/^\s/.test(rest)) return false;
  const next = rest.trimStart();
  if (!/^[\p{Lu}\d"“‘'(]/u.test(next)) return false; // 小寫開頭：she said
  // 句號收尾就是完整的一句（接「某人說」時英文會用逗號）；? ! 要再看後面是不是「某人說」
  return mark === '.' || mark === '。' || !DIALOGUE_TAG.test(next);
}

/** 整篇都不用大寫的打字習慣（i went home. then i slept.），這時小寫也可以是句首 */
function isLowercaseStyle(text) {
  if (/(?:^|\s)i(?=[\s'’])/.test(text) || /^\s*\p{Ll}(?!\p{Lu})/u.test(text)) return true;
  // 標點前至少四個字母，才不會算到 ft.、lbs. 這種縮寫
  const lower = text.match(/\p{L}{4}[.!?]\s+\p{Ll}/gu)?.length ?? 0;
  return lower >= 3 && lower > (text.match(/[.!?]\s+\p{Lu}/gu)?.length ?? 0);
}

export function splitSentences(text) {
  const out = [];
  const push = (raw) => {
    const t = raw.replace(/\s+/g, ' ').trim();
    if (t) out.push({ id: out.length, text: t });
  };

  const lowercaseStyle = isLowercaseStyle(String(text ?? ''));
  const paragraphs = String(text ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n');

  for (const para of paragraphs) {
    const chars = Array.from(para.trim());
    if (chars.length === 0) continue;

    let buf = '';
    const open = []; // 還沒關的引號：{ end: 結尾引號的位置, long: 是不是長引文 }
    const restAt = (i) => chars.slice(i, i + 120).join(''); // 判斷只需要看後面一小段
    // ’ 夾在字中間是撇號（It’s），不是引號；' 更容易混淆，前面有標點才算結尾引號（'Stop!'）
    const closes = (i) =>
      chars[i] === "'"
        ? /[.,!?…]/.test(chars[i - 1]) && !isLetter(chars[i + 1])
        : !(chars[i] === '’' && isLetter(chars[i + 1]));
    const findCloser = (closer, from) => {
      for (let j = from; j < chars.length; j++) if (chars[j] === closer && closes(j)) return j;
      return -1;
    };
    const closerFor = (i) => {
      const ch = chars[i];
      if (ch === '"') return isDigit(chars[i - 1]) ? null : '"'; // 5'10" 是英吋
      if (ch === "'")
        return (i === 0 || /[\s("“]/.test(chars[i - 1])) && isLetter(chars[i + 1]) ? "'" : null;
      return CLOSER_OF[ch];
    };
    /** 從 i 開始（可能有空格）是不是接著小寫；iPhone、eBay 這種可以當句首 */
    const lowerAfter = (i) => !lowercaseStyle && /^\s*\p{Ll}(?!\p{Lu})/u.test(restAt(i));

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const prev = chars[i - 1];
      const next = chars[i + 1];
      buf += ch;

      if (open.length > 0 && i === open[open.length - 1].end) {
        open.pop();
        if (open.length === 0 && ENDS.has(prev) && endsAfterQuote(prev, restAt(i + 1))) {
          push(buf);
          buf = '';
        }
        continue;
      }
      const closer = closerFor(i);
      if (closer) {
        // 找不到結尾引號就當成一般符號（忘了關的引號）
        const end = findCloser(closer, i + 1);
        if (end !== -1) {
          const long = countWords(chars.slice(i + 1, end).join('')) > LONG_QUOTE;
          open.push({ end, long });
        }
        continue;
      }

      if (!ENDS.has(ch)) continue;
      if (open.length > 0) {
        if (!open.every((q) => q.long)) continue;
        // 引號裡的最後一句留給結尾引號判斷
        let j = i + 1;
        while (ENDS.has(chars[j])) j++;
        if (j >= open[open.length - 1].end) continue;
      }

      // 刪節號（... 或 …）：讀完整串再判斷
      if (ch === '…' || (ch === '.' && next === '.')) {
        const before = buf.slice(0, -1);
        while (chars[i + 1] === '.' || chars[i + 1] === '…') buf += chars[++i];
        const sentenceNext = /^\s+["“‘'(]?\p{Lu}/u.test(restAt(i + 1));
        if (!sentenceNext || wordsIn(before) <= 1) continue;
        push(buf);
        buf = '';
        continue;
      }

      if (ch === '.') {
        if (isDigit(next)) continue; // 4.5、.5
        if (/^\d+\.$/.test(buf.trim())) continue; // 1. 2. 清單編號
        if (isLetter(next)) {
          // example.com、U.S.、Ph.D.；但「end.Next」是漏了空格，還是要斷
          const missingSpace = isUpper(next) && isLower(prev) && /\p{L}{3}\.$/u.test(buf);
          if (!missingSpace) continue;
        }
        if (isAbbreviation(buf.slice(0, -1), restAt(i + 1))) continue;
      }

      // 連續的標點、收尾括號／引號、註腳 [1]、表情符號都算在這一句，例如 "?!"、".)"、"! 😀"
      const tail = restAt(i + 1).match(TAIL)[0];
      if (lowerAfter(i + 1 + Array.from(tail).length)) continue; // Yahoo! is、(finally!) and
      buf += tail;
      i += Array.from(tail).length;
      push(buf);
      buf = '';
    }
    push(buf);
  }
  return out;
}
