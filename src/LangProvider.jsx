import React, { useEffect, useMemo, useState } from 'react';
import { initialLang, LANG_KEY, LangContext, makeT } from './i18n.js';

/** 提供介面語言。預設跟著瀏覽器；使用者自己切換過才存進 localStorage。 */
export default function LangProvider({ children }) {
  const [lang, setLangState] = useState(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  }, [lang]);

  const value = useMemo(() => {
    const setLang = (next) => {
      setLangState(next);
      try {
        localStorage.setItem(LANG_KEY, next);
      } catch {
        /* ignore */
      }
    };
    return { lang, setLang, t: makeT(lang) };
  }, [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}
