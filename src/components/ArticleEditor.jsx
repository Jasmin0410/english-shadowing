import React, { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n.js';
import { parseArticle } from '../lib/articleText.js';
import { splitSentences } from '../lib/splitSentences.js';
import { unwrapLines } from '../lib/unwrapLines.js';
import PromptBuilder from './PromptBuilder.jsx';

const MAX_CHARS = 20000;

export default function ArticleEditor({ initial, onSave, onCancel }) {
  const { t } = useI18n();
  const [title, setTitle] = useState(initial.title);
  const [body, setBody] = useState(initial.body);
  const [tab, setTab] = useState('paste'); // paste | ai（只有新增時有分頁）
  const [fileMsg, setFileMsg] = useState('');
  const first = useRef(null);
  const bodyRef = useRef(null);
  const fileRef = useRef(null);
  const imageRef = useRef(null);
  const reading = useRef(null); // 正在辨識圖片時的 AbortController
  const [isReading, setIsReading] = useState(false);

  useEffect(() => () => reading.current?.abort(), []); // 關掉視窗就停止辨識

  useEffect(() => {
    first.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  // 放進一整篇文字：抓出「Title: …」或 # 標題、去掉 Markdown 符號
  const fill = (text, fallbackTitle = '') => {
    const parsed = parseArticle(text);
    const p = { ...parsed, body: unwrapLines(parsed.body) }; // 把每行的折行接回來
    setBody(p.body.slice(0, MAX_CHARS));
    if (!title.trim()) setTitle((p.title || fallbackTitle).slice(0, 80));
    return p;
  };

  // 從圖片辨識文字；已經有內容就接在後面
  const readFromImages = async (list) => {
    const files = [...list].filter((f) => f.type.startsWith('image/'));
    if (files.length === 0 || reading.current) return;
    const job = new AbortController();
    reading.current = job;
    setIsReading(true);
    try {
      const { readImages } = await import('../lib/ocr.js');
      const p = await readImages(files, {
        signal: job.signal,
        onProgress: (s) =>
          setFileMsg(
            s
              ? t('imageReading', { cur: s.index + 1, total: files.length, percent: s.percent })
              : t('imageLoading'),
          ),
      });
      if (job.signal.aborted) return;
      if (!p.body) {
        setFileMsg(t('imageEmpty'));
        return;
      }
      setBody((cur) => (cur.trim() ? `${cur.trimEnd()}\n\n${p.body}` : p.body).slice(0, MAX_CHARS));
      if (p.title) setTitle((cur) => (cur.trim() ? cur : p.title));
      setFileMsg(t('imageDone'));
    } catch {
      setFileMsg(job.signal.aborted ? '' : t('imageFailed'));
    } finally {
      reading.current = null;
      setIsReading(false);
    }
  };

  const onImage = (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    readFromImages(files);
  };

  const onPaste = (e) => {
    // 剪貼簿裡只有圖片（例如截圖）就辨識；同時有文字時以文字為主
    const pasted = e.clipboardData;
    if (pasted?.files.length > 0 && !pasted.getData('text')) {
      e.preventDefault();
      readFromImages(pasted.files);
      return;
    }
    const text = pasted?.getData('text');
    if (!text) return;
    if (body.trim()) {
      // 已經有內容：貼在游標處，只處理折行。用 insertText 才能照常復原（Ctrl+Z）
      const joined = unwrapLines(text);
      if (joined !== text.replace(/\r\n?/g, '\n')) {
        if (document.execCommand('insertText', false, joined)) e.preventDefault();
      }
      return;
    }
    e.preventDefault();
    fill(text);
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const p = fill(text, file.name.replace(/\.[^.]+$/, ''));
      setFileMsg(
        p.body.length > MAX_CHARS
          ? t('fileTruncated', { name: file.name, max: MAX_CHARS.toLocaleString() })
          : t('fileImported', { name: file.name }),
      );
    } catch {
      setFileMsg(t('fileFailed'));
    }
  };

  const sentences = splitSentences(body);
  const canSave = sentences.length > 0;

  const submit = (e) => {
    e.preventDefault();
    if (tab !== 'paste' || !canSave || isReading) return; // AI 分頁裡按 Enter 不要存檔
    // 手動打字的「Title: …」也在儲存時整理
    const p = parseArticle(body);
    const finalTitle = title.trim() || p.title || t('untitled');
    onSave({ title: finalTitle, body: p.title || p.body !== body.trim() ? p.body : body });
  };

  const tabs = initial.isNew;

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <form
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="editor-title"
        onSubmit={submit}
      >
        <h2 id="editor-title">{initial.isNew ? t('newArticle') : t('editArticle')}</h2>

        {tabs && (
          <div className="tabs" role="tablist" aria-label={t('addMethod')}>
            <button
              type="button"
              role="tab"
              id="tab-paste"
              aria-selected={tab === 'paste'}
              aria-controls="panel-paste"
              onClick={() => setTab('paste')}
            >
              {t('tabPaste')}
            </button>
            <button
              type="button"
              role="tab"
              id="tab-ai"
              aria-selected={tab === 'ai'}
              aria-controls="panel-ai"
              onClick={() => setTab('ai')}
            >
              {t('tabAi')}
            </button>
          </div>
        )}

        {tab === 'ai' ? (
          <div id="panel-ai" role="tabpanel" aria-labelledby="tab-ai">
            <PromptBuilder
              onDone={() => {
                setTab('paste');
                setTimeout(() => bodyRef.current?.focus(), 0);
              }}
            />
          </div>
        ) : (
          <div
            id="panel-paste"
            role={tabs ? 'tabpanel' : undefined}
            aria-labelledby={tabs ? 'tab-paste' : undefined}
          >
            <label className="field stack" htmlFor="article-title">
              <span>{t('title')}</span>
              <input
                id="article-title"
                ref={first}
                type="text"
                value={title}
                maxLength={80}
                placeholder={t('titlePlaceholder')}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>

            <label className="field stack" htmlFor="article-body">
              <span className="field-head">
                {t('body')}
                <span className="field-links">
                  <button
                    type="button"
                    className="link-btn"
                    disabled={isReading}
                    onClick={() => imageRef.current?.click()}
                  >
                    {t('importImage')}
                  </button>
                  <button
                    type="button"
                    className="link-btn"
                    disabled={isReading}
                    onClick={() => fileRef.current?.click()}
                  >
                    {t('importTxt')}
                  </button>
                </span>
              </span>
              <textarea
                id="article-body"
                ref={bodyRef}
                lang="en"
                rows={12}
                value={body}
                maxLength={MAX_CHARS}
                placeholder={t('bodyPlaceholder')}
                onChange={(e) => setBody(e.target.value)}
                onPaste={onPaste}
              />
            </label>
            <input ref={fileRef} type="file" accept=".txt,text/plain" hidden onChange={onFile} />
            <input ref={imageRef} type="file" accept="image/*" multiple hidden onChange={onImage} />
            {fileMsg && (
              <p className="count" role="status">
                {fileMsg}{' '}
                {isReading && (
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => reading.current?.abort()}
                  >
                    {t('imageStop')}
                  </button>
                )}
              </p>
            )}

            <p className="hint">{t('splitRules')}</p>
            <p className="count" aria-live="polite">
              {t('willSplit', { n: <b>{sentences.length}</b> })}
              {sentences.length > 0 &&
                t('firstSentence', { s: <span lang="en">{sentences[0].text.slice(0, 60)}</span> })}
            </p>

            <div className="dialog-actions">
              <button type="button" className="btn ghost" onClick={onCancel}>
                {t('cancel')}
              </button>
              <button type="submit" className="btn primary" disabled={!canSave || isReading}>
                {t('save')}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
