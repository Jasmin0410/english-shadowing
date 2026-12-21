import React, { useEffect, useRef } from 'react';
import { useI18n } from '../i18n.js';

/** 說明：資料存在哪、翻譯、語音、AI、隱私。 */
export default function HelpDialog({ onClose }) {
  const { t } = useI18n();
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true }); // 不要因為聚焦在底部的按鈕而捲到最下面
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog help" role="dialog" aria-modal="true" aria-labelledby="help-title">
        <h2 id="help-title">{t('help')}</h2>
        {t('helpSections').map((sec) => (
          <section key={sec.h}>
            <h3>{sec.h}</h3>
            {sec.p.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
        ))}
        <div className="dialog-actions">
          <button type="button" className="btn primary" ref={closeRef} onClick={onClose}>
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
}
