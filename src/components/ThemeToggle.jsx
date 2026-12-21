import React, { useEffect, useState } from 'react';
import { useI18n } from '../i18n.js';
import { MoonIcon, SunIcon } from './Icons.jsx';

const KEY = 'en-reader:theme';
const media = () => window.matchMedia?.('(prefers-color-scheme: dark)');

function saved() {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
}

/** 淺色／深色切換。沒按過就跟隨系統；按過之後記住選擇。 */
export default function ThemeToggle() {
  const { t } = useI18n();
  const [theme, setTheme] = useState(
    () =>
      document.documentElement.dataset.theme || saved() || (media()?.matches ? 'dark' : 'light'),
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // 使用者還沒選過時，系統切換深淺色就跟著變
  useEffect(() => {
    const mq = media();
    if (!mq) return undefined;
    const onChange = (e) => {
      if (!saved()) setTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const dark = theme === 'dark';
  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* 存不了就只在這次有效 */
    }
  };

  return (
    <button
      type="button"
      className="icon-btn"
      onClick={toggle}
      aria-label={dark ? t('themeToLight') : t('themeToDark')}
      title={dark ? t('themeLight') : t('themeDark')}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
