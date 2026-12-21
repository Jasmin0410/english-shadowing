import React from 'react';
import { LANGS, useI18n } from '../i18n.js';

/** 介面語言切換：EN／中。文章翻譯也會跟著換成這個語言。 */
export default function LangToggle() {
  const { lang, setLang, t } = useI18n();
  return (
    <div className="lang-toggle" role="group" aria-label={t('langLabel')}>
      {LANGS.map(([id, label]) => (
        <button
          key={id}
          type="button"
          aria-pressed={lang === id}
          lang={id === 'zh' ? 'zh-Hant' : 'en'}
          onClick={() => setLang(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
