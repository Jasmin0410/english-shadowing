import React, { useEffect, useMemo, useState } from 'react';
import ArticleEditor from './components/ArticleEditor.jsx';
import ArticleList from './components/ArticleList.jsx';
import BackupDialog from './components/BackupDialog.jsx';
import HelpDialog from './components/HelpDialog.jsx';
import InstallButton from './components/InstallButton.jsx';
import Controls from './components/Controls.jsx';
import { HelpIcon, ListIcon } from './components/Icons.jsx';
import Reader from './components/Reader.jsx';
import LangToggle from './components/LangToggle.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
import { useI18n } from './i18n.js';
import { useSpeech } from './hooks/useSpeech.js';
import { splitSentences } from './lib/splitSentences.js';
import { backupReminder, markBackedUp, markReminded } from './lib/backupReminder.js';
import {
  loadArticles,
  loadBackupMeta,
  loadSettings,
  newId,
  requestPersistentStorage,
  saveArticles,
  saveBackupMeta,
  saveSettings,
} from './lib/storage.js';

const CREATOR_GITHUB = 'https://github.com/Jasmin0410';

export default function App() {
  const { t } = useI18n();
  const [articles, setArticles] = useState(loadArticles);
  const [activeId, setActiveId] = useState(() => articles[0]?.id ?? null);
  const [settings, setSettings] = useState(loadSettings);
  const [editing, setEditing] = useState(null); // { mode: 'new' | 'edit', initial }
  const [backupOpen, setBackupOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const [backupMeta, setBackupMeta] = useState(loadBackupMeta);
  // 提醒時間只在打開網站時算一次，不需要每次重繪都重新取時間
  const [openedAt] = useState(Date.now);
  const ownCount = articles.filter((a) => !a.sample).length;
  const remind = backupReminder({ count: ownCount, meta: backupMeta, now: openedAt });

  useEffect(() => {
    // 寫進 localStorage（外部系統）後記下有沒有成功，失敗時顯示提示；這是 effect 的正當用途
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStorageOk(saveArticles(articles));
  }, [articles]);
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);
  useEffect(() => {
    saveBackupMeta(backupMeta);
  }, [backupMeta]);
  // 有自己的文章後，請瀏覽器不要自動清掉資料
  const hasOwn = ownCount > 0;
  useEffect(() => {
    if (hasOwn) requestPersistentStorage();
  }, [hasOwn]);

  const active = articles.find((a) => a.id === activeId) ?? articles[0] ?? null;
  const sentences = useMemo(
    () => splitSentences(active?.body ?? ''),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [active?.id, active?.body],
  );
  const speech = useSpeech(sentences, settings);

  // 快速鍵：空白鍵播放／暫停，左右鍵切句
  useEffect(() => {
    const onKey = (e) => {
      if (editing || backupOpen || helpOpen) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target?.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        speech.toggle();
      } else if (e.key === 'ArrowRight') speech.next();
      else if (e.key === 'ArrowLeft') speech.prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing, backupOpen, helpOpen, speech]);

  const select = (id) => {
    setActiveId(id);
    setListOpen(false);
  };

  const save = ({ title, body }) => {
    if (editing.mode === 'new') {
      const a = { id: newId(), title, body, createdAt: Date.now() };
      setArticles((list) => [...list, a]);
      setActiveId(a.id);
    } else {
      const id = active.id;
      setArticles((list) =>
        list.map((a) => (a.id === id ? { ...a, title, body, sample: false } : a)),
      );
    }
    setEditing(null);
  };

  const remove = () => {
    const rest = articles.filter((a) => a.id !== active.id);
    setArticles(rest);
    setActiveId(rest[0]?.id ?? null);
  };

  const dismissReminder = () => setBackupMeta((m) => markReminded(m, ownCount, Date.now()));
  const openBackup = () => {
    if (remind) dismissReminder();
    setBackupOpen(true);
  };

  const importArticles = (items) => {
    setArticles((list) => [...list, ...items]);
    setActiveId(items[0].id);
  };

  return (
    <div className="shell">
      <header className="top">
        <h1 className="brand">
          {/* 和分頁圖示同一個檔案（public/favicon.svg）；BASE_URL 讓放在子路徑時也找得到 */}
          <img
            className="logo"
            src={`${import.meta.env.BASE_URL}favicon.svg`}
            alt=""
            width="32"
            height="32"
          />
          <span className="brand-text">English Shadowing</span>
        </h1>
        <div className="top-actions">
          <LangToggle />
          <InstallButton />
          <button
            type="button"
            className="icon-btn"
            onClick={() => setHelpOpen(true)}
            aria-label={t('help')}
            title={t('help')}
          >
            <HelpIcon />
          </button>
          <ThemeToggle />
          <button
            type="button"
            className="btn ghost only-narrow"
            onClick={() => setListOpen((v) => !v)}
            aria-expanded={listOpen}
            aria-label={t('articles')}
          >
            <ListIcon width={16} height={16} /> <span className="btn-label">{t('articles')}</span>
          </button>
        </div>
      </header>

      <ArticleList
        className={listOpen ? 'open' : ''}
        articles={articles}
        activeId={active?.id}
        onSelect={select}
        onAdd={() => {
          setEditing({ mode: 'new', initial: { title: '', body: '', isNew: true } });
          setListOpen(false);
        }}
        onBackup={openBackup}
        onHelp={() => setHelpOpen(true)}
      />

      <main className="main">
        {!storageOk && (
          <p className="notice" role="status">
            {t('storageFail')}
          </p>
        )}
        {remind && storageOk && (
          <div className="notice reminder" role="status">
            <p>
              {t(remind === 'count' ? 'remindCount' : 'remindTime', { n: ownCount })}{' '}
              {t('remindAction')}
            </p>
            <div className="reminder-actions">
              <button type="button" className="btn ghost" onClick={dismissReminder}>
                {t('remindLater')}
              </button>
              <button type="button" className="btn primary" onClick={openBackup}>
                {t('remindNow')}
              </button>
            </div>
          </div>
        )}
        <Reader
          article={active}
          sentences={sentences}
          speech={speech}
          settings={settings}
          onSettings={setSettings}
          onEdit={() =>
            setEditing({ mode: 'edit', initial: { title: active.title, body: active.body } })
          }
          onDelete={remove}
        />
        <Controls
          speech={speech}
          settings={settings}
          onSettings={setSettings}
          total={sentences.length}
        />
      </main>

      <footer className="site-foot">
        <span>English Shadowing</span>
        <span aria-hidden="true">·</span>
        <span>{t('madeBy', { name: 'Jasmin' })}</span>
        <span aria-hidden="true">·</span>
        <a href={CREATOR_GITHUB} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
      </footer>

      {editing && (
        <ArticleEditor initial={editing.initial} onSave={save} onCancel={() => setEditing(null)} />
      )}
      {helpOpen && <HelpDialog onClose={() => setHelpOpen(false)} />}
      {backupOpen && (
        <BackupDialog
          articles={articles}
          storageOk={storageOk}
          onImport={importArticles}
          onBackedUp={() => setBackupMeta((m) => markBackedUp(m, ownCount, Date.now()))}
          onClose={() => setBackupOpen(false)}
        />
      )}
    </div>
  );
}
