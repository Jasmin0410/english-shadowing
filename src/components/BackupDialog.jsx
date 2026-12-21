import React, { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n.js';
import { newId } from '../lib/storage.js';

export default function BackupDialog({ articles, onImport, onClose, onBackedUp, storageOk }) {
  const { t } = useI18n();
  const mine = articles.filter((a) => !a.sample);
  const exportText = JSON.stringify(
    mine.map(({ title, body }) => ({ title, body })),
    null,
    2,
  );
  const [text, setText] = useState(exportText);
  const [msg, setMsg] = useState('');
  const area = useRef(null);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setMsg(t('copiedClipboard'));
      onBackedUp?.();
    } catch {
      area.current?.select();
      setMsg(t('copyFailed'));
    }
  };

  const doImport = () => {
    try {
      const data = JSON.parse(text);
      if (!Array.isArray(data)) throw new Error('not array');
      const items = data
        .filter((a) => a && typeof a.body === 'string')
        .map((a) => ({
          id: newId(),
          title: typeof a.title === 'string' && a.title ? a.title : t('untitled'),
          body: a.body,
          createdAt: Date.now(),
        }));
      if (items.length === 0) throw new Error('empty');
      onImport(items);
      setMsg(t('importedN', { n: items.length }));
    } catch {
      setMsg(t('badJson'));
    }
  };

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="backup-title">
        <h2 id="backup-title">{t('backup')}</h2>
        {!storageOk && (
          <p className="notice" role="status">
            {t('backupStorageFail')}
          </p>
        )}
        <p className="hint">{t('backupHint')}</p>
        <label className="field stack" htmlFor="backup-text">
          <span>{t('backupContent')}</span>
          <textarea
            id="backup-text"
            ref={area}
            rows={12}
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
          />
        </label>
        {msg && (
          <p className="count" role="status">
            {msg}
          </p>
        )}
        <div className="dialog-actions">
          <button type="button" className="btn ghost" onClick={onClose}>
            {t('close')}
          </button>
          <button type="button" className="btn ghost" onClick={doImport}>
            {t('import')}
          </button>
          <button type="button" className="btn primary" onClick={copy}>
            {t('copy')}
          </button>
        </div>
      </div>
    </div>
  );
}
