/**
 * CodeSnapeditor Component
 * 
 * Form for creating and editing snippets.
 * Supports auto language detection, tag management, and validation.
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { SnippetInput, Snippet, Language } from '../types';
import { useSnippetActions, useTags } from '../hooks/useSnippets';
import { detectLanguageFromContent, getSupportedLanguages } from '../utils/language';
import { CodeBlock } from './CodeBlock';

interface Props {
  snippet: SnippetInput | null; // null = new snippet mode
  onSave: () => void;
  onCancel: () => void;
}

export function SnippetEditor({ snippet, onSave, onCancel }: Props) {
  const [title, setTitle] = useState(snippet?.title || '');
  const [code, setCode] = useState(snippet?.code || '');
  const [language, setLanguage] = useState<Language>(snippet?.language || 'javascript');
  const [description, setDescription] = useState(snippet?.description || '');
  const [tagsInput, setTagsInput] = useState(snippet?.tags?.join(', ') || '');
  const [sourceUrl, setSourceUrl] = useState(snippet?.sourceUrl || '');
  const [sourceTitle, setSourceTitle] = useState(snippet?.sourceTitle || '');
  const [autoDetect, setAutoDetect] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { createSnippet, updateSnippet, saving } = useSnippetActions();
  const { tags: availableTags } = useTags();
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const codeRef = useRef<HTMLTextAreaElement>(null);

  // Auto-detect language from code content
  useEffect(() => {
    if (autoDetect && code.length > 10) {
      const detected = detectLanguageFromContent(code);
      if (detected !== 'plaintext') {
        setLanguage(detected);
      }
    }
  }, [code, autoDetect]);

  // Tag suggestions
  useEffect(() => {
    if (tagsInput) {
      const lastTag = tagsInput.split(',').pop()?.trim().toLowerCase() || '';
      if (lastTag.length > 0) {
        const suggestions = availableTags.filter(t =>
          t.toLowerCase().includes(lastTag) && !tagsInput.toLowerCase().includes(t.toLowerCase())
        );
        setSuggestedTags(suggestions);
        setShowSuggestions(suggestions.length > 0);
      } else {
        setShowSuggestions(false);
      }
    } else {
      setShowSuggestions(false);
    }
  }, [tagsInput, availableTags]);

  const parseTags = useCallback((): string[] => {
    return tagsInput
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);
  }, [tagsInput]);

  const validate = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) {
      newErrors.title = 'Название обязательно';
    }
    if (!code.trim()) {
      newErrors.code = 'Код не может быть пустым';
    }
    if (code.length > 100000) {
      newErrors.code = 'Код слишком длинный (макс. 100K символов)';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [title, code]);

  const handleSave = useCallback(async () => {
    if (!validate()) return;

    const input: SnippetInput = {
      title: title.trim(),
      code,
      language,
      description: description.trim(),
      tags: parseTags(),
      sourceUrl: sourceUrl.trim(),
      sourceTitle: sourceTitle.trim(),
      isFavorite: snippet?.isFavorite || false,
    };

    if (snippet) {
      // Update existing
      await updateSnippet((snippet as any).id, input);
    } else {
      await createSnippet(input);
    }
    onSave();
  }, [title, code, language, description, tagsInput, sourceUrl, sourceTitle, snippet, createSnippet, updateSnippet, onSave, parseTags, validate]);

  const addSuggestedTag = useCallback((tag: string) => {
    const currentTags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);
    currentTags[currentTags.length - 1] = tag;
    setTagsInput(currentTags.join(', ') + ', ');
    setShowSuggestions(false);
  }, [tagsInput]);

  // Get current page info when creating new
  useEffect(() => {
    if (!snippet && typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          setSourceUrl(tabs[0].url || '');
          setSourceTitle(tabs[0].title || '');
        }
      });
    }
  }, [snippet]);

  const languages = getSupportedLanguages();

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Title */}
        <div>
          <label className="text-xs font-medium block mb-1" style={{ color: 'var(--cs-text-secondary)' }}>
            Название *
          </label>
          <input
            type="text"
            value={title}
            onChange={e => { setTitle(e.target.value); setErrors(prev => ({ ...prev, title: '' })); }}
            placeholder="Мой сниппет"
            className={`cs-input ${errors.title ? 'border-red-500' : ''}`}
          />
          {errors.title && <p className="text-xs mt-0.5" style={{ color: 'var(--cs-error)' }}>{errors.title}</p>}
        </div>

        {/* Language */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium" style={{ color: 'var(--cs-text-secondary)' }}>
              Язык
            </label>
            <label className="flex items-center gap-1 text-xs cursor-pointer"
                   style={{ color: 'var(--cs-text-secondary)' }}>
              <input
                type="checkbox"
                checked={autoDetect}
                onChange={e => setAutoDetect(e.target.checked)}
                className="rounded"
              />
              Авто
            </label>
          </div>
          <select
            value={language}
            onChange={e => setLanguage(e.target.value as Language)}
            className="cs-input text-sm"
          >
            {languages.map(lang => (
              <option key={lang.value} value={lang.value}>{lang.label}</option>
            ))}
          </select>
        </div>

        {/* Code */}
        <div>
          <label className="text-xs font-medium block mb-1" style={{ color: 'var(--cs-text-secondary)' }}>
            Код *
          </label>
          <div className="relative">
            <textarea
              ref={codeRef}
              value={code}
              onChange={e => { setCode(e.target.value); setErrors(prev => ({ ...prev, code: '' })); }}
              placeholder="Вставьте или напишите код здесь..."
              rows={8}
              className={`cs-input font-mono text-xs resize-y ${errors.code ? 'border-red-500' : ''}`}
              style={{ minHeight: '120px', lineHeight: '1.5' }}
            />
            {code && (
              <div className="mt-2">
                <details className="text-xs">
                  <summary className="cursor-pointer" style={{ color: 'var(--cs-text-secondary)' }}>
                    Предпросмотр
                  </summary>
                  <div className="mt-1 rounded" style={{ border: '1px solid var(--cs-border)' }}>
                    <CodeBlock code={code} language={language} maxHeight={200} />
                  </div>
                </details>
              </div>
            )}
          </div>
          {errors.code && <p className="text-xs mt-0.5" style={{ color: 'var(--cs-error)' }}>{errors.code}</p>}
          <div className="flex justify-between mt-1">
            <span className="text-xs" style={{ color: 'var(--cs-text-secondary)' }}>
              {code.length} символов · {code.split('\n').length} строк
            </span>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="text-xs font-medium block mb-1" style={{ color: 'var(--cs-text-secondary)' }}>
            Описание
          </label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Что делает этот сниппет?"
            rows={2}
            className="cs-input text-sm resize-y"
          />
        </div>

        {/* Tags */}
        <div className="relative">
          <label className="text-xs font-medium block mb-1" style={{ color: 'var(--cs-text-secondary)' }}>
            Теги (через запятую)
          </label>
          <input
            type="text"
            value={tagsInput}
            onChange={e => setTagsInput(e.target.value)}
            placeholder="react, hooks, utility"
            className="cs-input text-sm"
          />
          {showSuggestions && (
            <div className="absolute z-10 mt-1 w-full rounded-md py-1 text-xs"
                 style={{ background: 'var(--cs-bg-tertiary)', border: '1px solid var(--cs-border)' }}>
              {suggestedTags.map(tag => (
                <button key={tag} onClick={() => addSuggestedTag(tag)}
                        className="block w-full text-left px-3 py-1.5 hover:bg-white/10 cursor-pointer">
                  #{tag}
                </button>
              ))}
            </div>
          )}
          {parseTags().length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {parseTags().map(tag => (
                <span key={tag} className="cs-tag">{tag}</span>
              ))}
            </div>
          )}
        </div>

        {/* Source URL */}
        <div>
          <label className="text-xs font-medium block mb-1" style={{ color: 'var(--cs-text-secondary)' }}>
            Источник
          </label>
          <input
            type="text"
            value={sourceUrl}
            onChange={e => setSourceUrl(e.target.value)}
            placeholder="https://example.com"
            className="cs-input text-sm"
          />
        </div>
      </div>

      {/* Save button */}
      <div className="px-3 py-3 border-t flex gap-2" style={{ borderColor: 'var(--cs-border)' }}>
        <button onClick={onCancel} className="cs-btn-secondary cursor-pointer" disabled={saving}>
          Отмена
        </button>
        <button onClick={handleSave}
                className="cs-btn-primary flex-1 cursor-pointer"
                disabled={saving}>
          {saving ? (
            <span className="flex items-center justify-center gap-2">
              <div className="animate-spin h-3 w-3 border-2 border-white border-t-transparent rounded-full"/>
              Сохранение...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                <polyline points="17,21 17,13 7,13 7,21"/>
                <polyline points="7,3 7,8 15,8"/>
              </svg>
              Сохранить
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
