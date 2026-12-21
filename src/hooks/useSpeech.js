import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { shadowPauseMs } from '../lib/shadow.js';
import { DEFAULT_ACCENT, listAccents, pickAccent, rankVoices } from '../lib/voices.js';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
const SUPPORTED = !!synth && typeof window.SpeechSynthesisUtterance === 'function';

// 錯誤只回傳代碼，顯示文字在 i18n.js 的 speechError.*
const KNOWN_ERRORS = new Set([
  'not-allowed',
  'language-unavailable',
  'voice-unavailable',
  'synthesis-unavailable',
]);

/**
 * 逐句朗讀。每一句是一個獨立的 SpeechSynthesisUtterance，
 * 用「這句唸完」的事件接下一句，不依賴不穩定的 boundary 事件。
 *
 * 暫停 = 取消目前這句並記住位置，繼續 = 從這句開頭重唸
 * （各瀏覽器的 pause/resume 行為不一致，這樣最穩）。
 */
export function useSpeech(sentences, settings) {
  const [voices, setVoices] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | playing | paused
  const [index, setIndex] = useState(0);
  const [error, setError] = useState('');
  const [wait, setWait] = useState(null); // 跟讀模式的停頓：{ index, ms }

  const sentencesRef = useRef(sentences);
  const settingsRef = useRef(settings);
  const accents = useMemo(() => listAccents(voices), [voices]);
  const accent = pickAccent(accents, settings.accent); // 裝置沒有選的口音時會改用別的
  const ranked = useMemo(() => rankVoices(voices, accent), [voices, accent]);
  const voicesRef = useRef(ranked);
  const token = useRef(0); // 每次開始、暫停、停止都加一，舊的回呼看到不一致就放棄
  const timer = useRef(0);
  const single = useRef(false); // 目前是不是「只唸一句」
  const resume = useRef(null); // 播放全部時暫停在哪一句（大播放鍵從這裡繼續）
  sentencesRef.current = sentences;
  settingsRef.current = settings;
  voicesRef.current = ranked;

  useEffect(() => {
    if (!SUPPORTED) return undefined;
    const load = () => setVoices(synth.getVoices());
    load();
    synth.addEventListener?.('voiceschanged', load);
    return () => synth.removeEventListener?.('voiceschanged', load);
  }, []);

  const halt = useCallback(() => {
    token.current += 1;
    clearTimeout(timer.current);
    setWait(null);
    if (SUPPORTED) synth.cancel();
  }, []);

  // once = 只唸這一句（點句子、句首 ▶）；否則一句接一句唸到最後（大播放鍵）
  const speakAt = useCallback(function speak(i, once = false) {
    const list = sentencesRef.current;
    if (!SUPPORTED || i < 0 || i >= list.length) return;
    clearTimeout(timer.current);
    single.current = once;
    resume.current = once ? null : i;
    const mine = ++token.current;
    synth.cancel();
    setIndex(i);
    setStatus('playing');
    setError('');
    setWait(null);

    // cancel() 之後馬上 speak() 在部分瀏覽器會被吃掉，稍等一下
    timer.current = setTimeout(() => {
      if (mine !== token.current) return;
      const s = settingsRef.current;
      const u = new window.SpeechSynthesisUtterance(list[i].text);
      u.lang = `en-${s.accent || DEFAULT_ACCENT}`;
      // 使用者指定的語音優先，否則用這個口音裡品質最高的語音
      const voice =
        (s.voiceURI && voicesRef.current.find((r) => r.voice.voiceURI === s.voiceURI)?.voice) ||
        voicesRef.current[0]?.voice;
      if (voice) {
        u.voice = voice;
        u.lang = voice.lang;
      }
      u.rate = s.rate;

      let startedAt = 0;
      u.onstart = () => {
        startedAt = performance.now();
      };

      u.onend = () => {
        if (mine !== token.current) return;
        const cur = settingsRef.current;
        const spoken = startedAt ? performance.now() - startedAt : null;

        // 只唸一句：唸完就停；開了「單句重複」就一直重複這句，直到按暫停
        if (once) {
          if (!cur.repeat) {
            setStatus('idle');
            return;
          }
          let ms = Math.max(600, cur.gap * 1000);
          if (cur.shadowing) {
            ms = shadowPauseMs(spoken, list[i].text, cur.rate, cur.shadowPause);
            setWait({ index: i, ms, id: Date.now() });
          }
          timer.current = setTimeout(() => mine === token.current && speak(i, true), ms);
          return;
        }

        // 播放全部：一句接一句唸到最後
        const next = i + 1;
        const atEnd = next >= sentencesRef.current.length;
        const finish = () => {
          setWait(null);
          setStatus('idle');
          setIndex(0);
          resume.current = null;
        };

        // 跟讀模式：依這句實際唸了多久留跟讀時間（最後一句也留時間）
        if (cur.shadowing) {
          const ms = shadowPauseMs(spoken, list[i].text, cur.rate, cur.shadowPause);
          setWait({ index: i, ms, id: Date.now() });
          timer.current = setTimeout(() => {
            if (mine !== token.current) return;
            if (atEnd) finish();
            else speak(next);
          }, ms);
          return;
        }

        if (atEnd) {
          finish();
          return;
        }
        const gap = Math.max(0, cur.gap) * 1000;
        if (gap === 0) speak(next);
        else timer.current = setTimeout(() => mine === token.current && speak(next), gap);
      };

      u.onerror = (e) => {
        if (mine !== token.current) return;
        if (e.error === 'canceled' || e.error === 'interrupted') return;
        setStatus('idle');
        setError(KNOWN_ERRORS.has(e.error) ? e.error : 'failed');
      };

      synth.speak(u);
    }, 40);
  }, []);

  const pause = useCallback(() => {
    halt();
    setStatus((s) => (s === 'playing' ? 'paused' : s));
  }, [halt]);

  const stop = useCallback(() => {
    halt();
    setStatus('idle');
    setIndex(0);
    setError('');
    resume.current = null;
  }, [halt]);

  // 大播放鍵：播放全部。剛才播放全部時暫停過就從那句繼續，否則從第一句開始
  const playAll = useCallback(() => speakAt(resume.current ?? 0), [speakAt]);
  const toggle = useCallback(() => {
    if (status === 'playing') pause();
    else playAll();
  }, [status, pause, playAll]);

  const jump = useCallback(
    (delta) => {
      const n = sentencesRef.current.length;
      if (n === 0) return;
      const target = Math.min(n - 1, Math.max(0, index + delta));
      if (status === 'playing') speakAt(target, single.current);
      else {
        halt();
        setIndex(target);
        resume.current = target; // 停著時用 ← → 選句，大播放鍵從這句開始
      }
    },
    [index, status, speakAt, halt],
  );

  // 換文章或改內容時停止
  useEffect(() => {
    stop();
  }, [sentences, stop]);

  // 離開頁面時停止
  useEffect(() => () => halt(), [halt]);

  return {
    supported: SUPPORTED,
    voices: ranked, // 目前口音的語音 [{ voice, score }]，高品質在前
    accents, // 這台裝置有的口音（地區碼）
    accent, // 實際使用的口音
    voicesLoaded: voices.length > 0,
    status,
    index,
    error,
    wait,
    play: speakAt,
    playAll,
    playOne: (i) => speakAt(i, true),
    toggle,
    pause,
    stop,
    next: () => jump(1),
    prev: () => jump(-1),
  };
}
