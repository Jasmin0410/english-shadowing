import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n.js';
import { cachedTranslation, translate } from '../lib/googleTranslate.js';

const MARGIN = 8;

/** 滑過或點單字時的提示框：Google 翻譯的單字意思。rect 是單字的位置。 */
export default function WordTip({ word, rect, target }) {
  const ref = useRef(null);
  const [pos, setPos] = useState(null);
  const { t } = useI18n();
  const key = `${target}|${word}`;
  const [result, setResult] = useState(null); // { key, zh }；zh 是 null 代表查詢失敗
  // undefined = 查詢中，null = 失敗；換字時舊結果的 key 對不上，自動改用快取或顯示查詢中
  const zh = result?.key === key ? result.zh : cachedTranslation(word, target);

  useEffect(() => {
    let alive = true;
    translate(word, target).then(
      (r) => alive && setResult({ key, zh: r }),
      () => alive && setResult({ key, zh: null }),
    );
    return () => {
      alive = false;
    };
  }, [key, word, target]);

  // 先量提示框大小，再決定放在單字上方或下方、左右不超出畫面
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    const above = rect.top - height - MARGIN >= MARGIN;
    const top = above ? rect.top - height - MARGIN : rect.bottom + MARGIN;
    const center = rect.left + rect.width / 2;
    const left = Math.min(Math.max(center - width / 2, MARGIN), window.innerWidth - width - MARGIN);
    setPos({ top, left });
  }, [word, rect, zh]);

  return (
    <div
      ref={ref}
      className="word-tip"
      role="tooltip"
      style={pos ? { top: pos.top, left: pos.left } : { visibility: 'hidden', top: 0, left: 0 }}
    >
      {zh ? (
        <span lang="zh-Hant">{zh}</span>
      ) : (
        <span className="tip-muted">{zh === null ? t('wordTrFailed') : t('translating')}</span>
      )}
    </div>
  );
}
