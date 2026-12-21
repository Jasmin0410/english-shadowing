import React, { useEffect, useRef, useState } from 'react';
import {
  buildPrompt,
  DEFAULT_PROMPT_OPTIONS,
  LENGTHS,
  LEVELS,
  REGISTERS,
  TYPES,
} from '../lib/articlePrompt.js';
import { loadPromptOptions, savePromptOptions } from '../lib/storage.js';
import { useI18n } from '../i18n.js';

/** 選程度、類型、長度，產生一段可以貼給 ChatGPT／Claude 的指令。 */
export default function PromptBuilder({ onDone }) {
  const { t, lang } = useI18n();
  const [o, setO] = useState(() => ({ ...DEFAULT_PROMPT_OPTIONS, ...loadPromptOptions() }));
  const [msg, setMsg] = useState('');
  const area = useRef(null);
  const set = (patch) => {
    setO((cur) => ({ ...cur, ...patch }));
    setMsg('');
  };

  useEffect(() => {
    savePromptOptions(o);
  }, [o]);

  const prompt = buildPrompt(o, lang); // 指令用介面語言寫

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setMsg(t('copied'));
    } catch {
      area.current?.select();
      setMsg(t('copyFailed'));
    }
  };

  return (
    <div className="prompt-builder">
      <fieldset className="opt">
        <legend>{t('cefrLevel')}</legend>
        <div className="chip-row">
          {LEVELS.map(({ level, band }) => (
            <button
              key={level}
              type="button"
              className={`chip${o.level === level ? ' on' : ''}`}
              aria-pressed={o.level === level}
              onClick={() => set({ level })}
            >
              {level}
              <span className="chip-sub">{band[lang]}</span>
            </button>
          ))}
        </div>
        <p className="opt-note">{LEVELS.find((l) => l.level === o.level)?.desc[lang]}</p>
      </fieldset>

      <fieldset className="opt">
        <legend>{t('articleType')}</legend>
        <div className="chip-row">
          {TYPES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className={`chip${o.type === id ? ' on' : ''}`}
              aria-pressed={o.type === id}
              onClick={() => set({ type: id })}
            >
              {label[lang]}
            </button>
          ))}
        </div>
        {o.type === 'custom' && (
          <input
            type="text"
            className="opt-input"
            aria-label={t('customType')}
            placeholder={t('customTypePlaceholder')}
            maxLength={40}
            value={o.customType}
            onChange={(e) => set({ customType: e.target.value })}
          />
        )}
      </fieldset>

      <label className="field stack" htmlFor="prompt-topic">
        <span>{t('topic')}</span>
        <input
          id="prompt-topic"
          type="text"
          maxLength={80}
          placeholder={t('topicPlaceholder')}
          value={o.topic}
          onChange={(e) => set({ topic: e.target.value })}
        />
      </label>

      <div className="opt-grid">
        <fieldset className="opt">
          <legend>{t('length')}</legend>
          <div className="chip-row">
            {LENGTHS.map(({ id, label, sentences }) => (
              <button
                key={id}
                type="button"
                className={`chip${o.length === id ? ' on' : ''}`}
                aria-pressed={o.length === id}
                onClick={() => set({ length: id })}
              >
                {label[lang]}
                <span className="chip-sub">{sentences[lang]}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <label className="field" htmlFor="prompt-register">
          <span>{t('register')}</span>
          <select
            id="prompt-register"
            value={o.register}
            onChange={(e) => set({ register: e.target.value })}
          >
            {REGISTERS.map(({ id, label }) => (
              <option key={id} value={id}>
                {label[lang]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="field stack" htmlFor="prompt-output">
        <span>{t('promptOut')}</span>
        <textarea
          id="prompt-output"
          ref={area}
          rows={9}
          readOnly
          value={prompt}
          className="prompt-out"
        />
      </label>
      {msg && (
        <p className="count" role="status">
          {msg}
        </p>
      )}

      <div className="dialog-actions">
        <button type="button" className="btn" onClick={onDone}>
          {t('aiDone')}
        </button>
        <button type="button" className="btn primary" onClick={copy}>
          {t('copyPrompt')}
        </button>
      </div>
    </div>
  );
}
