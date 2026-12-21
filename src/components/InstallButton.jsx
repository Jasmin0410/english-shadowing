import React, { useEffect, useRef, useState } from 'react';
import { useInstall } from '../hooks/useInstall.js';
import { useI18n } from '../i18n.js';
import { InstallIcon, ShareIcon } from './Icons.jsx';

/** 頁首的「加到主畫面」按鈕：瀏覽器能直接安裝就叫出安裝視窗，不能的話顯示步驟說明。 */
export default function InstallButton() {
  const { t } = useI18n();
  const { platform, canPrompt, show, prompt } = useInstall();
  const [open, setOpen] = useState(false);

  if (!show) return null;
  const mobile = platform === 'ios' || platform === 'android' || platform === 'inapp';
  const label = mobile ? t('installMobile') : t('installDesktop');

  const onClick = async () => {
    if (canPrompt && platform !== 'ios') {
      await prompt();
      return;
    }
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        className="icon-btn"
        onClick={onClick}
        aria-label={label}
        title={label}
        aria-haspopup={canPrompt ? undefined : 'dialog'}
      >
        <InstallIcon />
      </button>
      {open && <InstallDialog platform={platform} onClose={() => setOpen(false)} />}
    </>
  );
}

function InstallDialog({ platform, onClose }) {
  const { t } = useI18n();
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true }); // 不要因為聚焦在底部的按鈕而捲到最下面
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const share = <ShareIcon width={18} height={18} className="inline-icon" />;
  let steps;
  if (platform === 'ios') {
    steps = [t('installIos1', { share }), t('installIos2'), t('installIos3')];
  } else if (platform === 'android') {
    steps = [t('installAndroid1'), t('installAndroid2'), t('installAndroid3')];
  } else {
    steps = null;
  }

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="dialog install"
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-title"
      >
        <h2 id="install-title">{t('installMobile')}</h2>
        <p className="hint">{t('installWhy')}</p>
        {platform === 'inapp' ? (
          <p className="notice" role="status">
            {t('installInApp')}
          </p>
        ) : (
          steps && (
            <ol className="install-steps">
              {steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          )
        )}
        <div className="dialog-actions">
          <button type="button" className="btn primary" ref={closeRef} onClick={onClose}>
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
}
