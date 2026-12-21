import { useEffect, useState } from 'react';
import { cachedTranslation, translate } from '../lib/googleTranslate.js';

/**
 * 每句的 Google 翻譯，一句一句依序查（避免一次送太多請求）。
 * @returns {{ items: { zh?: string, failed?: boolean }[], failed: boolean, retry: () => void }}
 */
export function useSentenceTranslations(sentences, enabled, target) {
  const [done, setDone] = useState({}); // `${target}|句子` → 翻譯
  const [attempt, setAttempt] = useState(0);
  // 記下失敗的是哪一次查詢；換文章、換語言或按重試之後就對不上，自然不算失敗
  const [failure, setFailure] = useState(null);
  const failed =
    enabled &&
    failure !== null &&
    failure.sentences === sentences &&
    failure.target === target &&
    failure.attempt === attempt;

  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    (async () => {
      for (const s of sentences) {
        if (!alive) return;
        if (cachedTranslation(s.text, target)) continue;
        try {
          const zh = await translate(s.text, target);
          if (alive) setDone((d) => ({ ...d, [`${target}|${s.text}`]: zh }));
        } catch {
          if (alive) setFailure({ sentences, target, attempt }); // 一句失敗通常是連不上或被限制，先停下來
          return;
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [enabled, sentences, attempt, target]);

  const items = sentences.map((s) => {
    const zh = cachedTranslation(s.text, target) || done[`${target}|${s.text}`];
    return zh ? { zh } : { failed };
  });
  return { items, failed, retry: () => setAttempt((n) => n + 1) };
}
