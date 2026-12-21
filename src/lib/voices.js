// 挑英文語音：依口音篩選，再依名稱判斷品質，讓網站自動用最好的一個。
// 名稱慣例：Edge 的 "Microsoft … Online (Natural)"、Apple 的 "(Premium)/(Enhanced)"、Chrome 的 "Google US English"。
export const HIGH_QUALITY = 70;
export const DEFAULT_ACCENT = 'US';

// macOS 內建的搞怪音效，不適合練習，完全不列出來
const NOVELTY =
  /^(?:albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|junior|kathy|organ|pipe organ|princess|ralph|superstar|trinoids|whisper|wobble|zarvox|fred)\b/i;
// Apple 的 Eloquence 語音，機械感很重，排在最後
const ROBOTIC = /^(?:eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
// Apple 各口音原本的預設語音，沒有高品質語音時優先用
const STANDARD = /^(?:samantha|daniel|karen|moira|rishi|tessa)\b/i;

/** 語音的口音（地區碼）：en-US／en_US → US；只有 en 的回傳空字串；不是英文回傳 null */
export function accentOf(voice) {
  const m = /^en(?:[-_]([a-z]{2}|\d{3})(?=[-_]|$))?(?:[-_]|$)/i.exec(voice.lang || '');
  return m ? (m[1] ?? '').toUpperCase() : null;
}

export function scoreVoice(v) {
  const n = String(v.name || '').toLowerCase();
  if (/natural|neural|online/.test(n)) return 100;
  if (/premium/.test(n)) return 90;
  if (/enhanced/.test(n)) return 80;
  if (/google/.test(n)) return 70;
  if (STANDARD.test(n)) return 10;
  if (ROBOTIC.test(n)) return -10;
  return 0;
}

const usable = (v) => accentOf(v) !== null && !NOVELTY.test(v.name || '');

// 常見口音排前面，其他照字母
const ORDER = ['US', 'GB', 'AU', 'CA', 'IN'];
const order = (a) => (ORDER.includes(a) ? ORDER.indexOf(a) : ORDER.length);

/** 這台裝置有哪些口音 */
export const listAccents = (voices) =>
  [...new Set(voices.filter(usable).map(accentOf))].sort(
    (a, b) => order(a) - order(b) || a.localeCompare(b),
  );

/** 實際使用的口音：裝置沒有想要的口音時改用美式，再沒有就用第一個找得到的 */
export function pickAccent(accents, wanted) {
  if (accents.includes(wanted)) return wanted;
  if (accents.includes(DEFAULT_ACCENT)) return DEFAULT_ACCENT;
  return accents[0] ?? null;
}

/** 只留指定口音的語音，分數高的排前面 */
export function rankVoices(voices, accent) {
  return voices
    .filter((v) => usable(v) && accentOf(v) === accent)
    .map((voice) => ({ voice, score: scoreVoice(voice) }))
    .sort((a, b) => b.score - a.score || a.voice.name.localeCompare(b.voice.name));
}
