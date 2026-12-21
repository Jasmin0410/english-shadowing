import React from 'react';
import { useI18n } from '../i18n.js';
import { splitSentences } from '../lib/splitSentences.js';
import { PlusIcon } from './Icons.jsx';

export default function ArticleList({
  articles,
  activeId,
  onSelect,
  onAdd,
  onBackup,
  onHelp,
  className = '',
}) {
  const { t } = useI18n();
  return (
    <nav className={`side ${className}`} aria-label={t('articleList')}>
      <button type="button" className="btn primary wide" onClick={onAdd}>
        <PlusIcon width={18} height={18} /> {t('newArticle')}
      </button>
      <ul className="article-list">
        {articles.map((a) => {
          const n = splitSentences(a.body).length;
          return (
            <li key={a.id}>
              <button
                type="button"
                className={`article-item${a.id === activeId ? ' on' : ''}`}
                onClick={() => onSelect(a.id)}
                aria-current={a.id === activeId ? 'true' : undefined}
              >
                <span className="t" lang="en">
                  {a.title}
                </span>
                <span className="c">{t('sentencesCount', { n })}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" className="link-btn" onClick={onBackup}>
        {t('backup')}
      </button>
      <p className="local-note">
        {t('localNote')}{' '}
        <button type="button" className="link-btn" onClick={onHelp}>
          {t('helpMore')}
        </button>
      </p>
    </nav>
  );
}
