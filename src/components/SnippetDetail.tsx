/**
 * CodeSnap — Snippet Detail Component
 * 
 * Показывает полный просмотр сниппета с подсветкой синтаксиса,
 * кнопками копирования, редактирования и удаления.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Snippet, SnippetInput } from '../types';
import { StorageManager } from '../utils/storage';
import { copyToClipboard } from '../utils/export';
import { formatDate, timeAgo } from '../utils/export';
import { CodeBlock } from './CodeBlock';

interface Props {
  snippetId: string;
  onEdit: (snippet: SnippetInput) => void;
  onDelete: () => void;
  onBack: () => void;
}

export function SnippetDetail({ snippetId, onEdit, onDelete, onBack }: Props) {
  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    StorageManager.getSnippet(snippetId).then(s => {
      setSnippet(s);
      setLoading(false);
    });
  }, [snippetId]);

  const handleCopy = useCallback(async () => {
    if (!snippet) return;
    const ok = await copyToClipboard(snippet.code);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [snippet]);

  const handleDelete = useCallback(async () => {
    await StorageManager.deleteSnippet(snippetId);
    onDelete();
  }, [snippetId, onDelete]);

  const handleDuplicate = useCallback(async () => {
    if (!snippet) return;
    await StorageManager.duplicateSnippet(snippet.id);
    onDelete(); // Go back to list
  }, [snippet, onDelete]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full py-20">
        <div className="animate-spin h-6 w-6 border-2 border-purple-500 border-t-transparent rounded-full"/>
      </div>
    );
  }

  if (!snippet) {
    return (
      <div className="text-center py-20">
        <p style={{ color: 'var(--cs-text-secondary)' }}>Сниппет не найден</p>
        <button onClick={onBack} className="cs-btn-secondary mt-3 cursor-pointer">Назад</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-3">
        {/* Title and meta */}
        <div className="mb-3">
          <h2 className="text-lg font-bold" style={{ color: 'var(--cs-text-primary)' }}>
            {snippet.title}
          </h2>
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            <span className="text-xs px-2 py-0.5 rounded"
                  style={{ background: 'rgba(124,58,237,0.2)', color: 'var(--cs-accent-light)' }}>
              {snippet.language}
            </span>
            <span className="text-xs" style={{ color: 'var(--cs-text-secondary)' }}>
              {snippet.lineCount} строк · {snippet.charCount} символов
            </span>
            <span className="text-xs" style={{ color: 'var(--cs-text-secondary)' }}>
              {timeAgo(snippet.updatedAt)}
            </span>
            {snippet.isFavorite && <span className="text-yellow-400 text-sm">⭐</span>}
          </div>
          {snippet.description && (
            <p className="text-sm mt-2" style={{ color: 'var(--cs-text-secondary)' }}>
              {snippet.description}
            </p>
          )}
          {snippet.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {snippet.tags.map(tag => (
                <span key={tag} className="cs-tag">#{tag}</span>
              ))}
            </div>
          )}
          {snippet.sourceUrl && (
            <a href={snippet.sourceUrl} target="_blank" rel="noopener noreferrer"
               className="text-xs mt-2 block truncate hover:underline"
               style={{ color: 'var(--cs-accent-light)' }}
               title={snippet.sourceUrl}>
              🔗 {snippet.sourceTitle || snippet.sourceUrl}
            </a>
          )}
        </div>

        {/* Code block */}
        <div className="rounded-lg overflow-hidden" style={{ border: '1px solid var(--cs-border)' }}>
          <div className="flex items-center justify-between px-3 py-1.5"
               style={{ background: 'var(--cs-bg-tertiary)' }}>
            <span className="text-xs" style={{ color: 'var(--cs-text-secondary)' }}>
              {snippet.language}
            </span>
            <button onClick={handleCopy}
                    className="cs-btn-secondary text-xs flex items-center gap-1 cursor-pointer">
              {copied ? (
                <>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--cs-success)" strokeWidth="2">
                    <path d="M5 13l4 4L19 7"/>
                  </svg>
                  Скопировано!
                </>
              ) : (
                <>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="9" y="9" width="13" height="13" rx="2"/>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                  </svg>
                  Копировать
                </>
              )}
            </button>
          </div>
          <CodeBlock code={snippet.code} language={snippet.language} />
        </div>
      </div>

      {/* Actions */}
      <div className="px-3 py-3 border-t flex gap-2" style={{ borderColor: 'var(--cs-border)' }}>
        <button onClick={() => onEdit({
          title: snippet.title, code: snippet.code, language: snippet.language,
          description: snippet.description, tags: snippet.tags,
          sourceUrl: snippet.sourceUrl, sourceTitle: snippet.sourceTitle,
          isFavorite: snippet.isFavorite,
        })} className="cs-btn-primary flex-1 flex items-center justify-center gap-1 cursor-pointer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
          Редактировать
        </button>
        <button onClick={handleDuplicate}
                className="cs-btn-secondary cursor-pointer" title="Дублировать">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="9" y="9" width="13" height="13" rx="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </svg>
        </button>
        <button onClick={() => setConfirmDelete(true)}
                className="cs-btn-danger cursor-pointer" title="Удалить">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
        </button>
      </div>

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="absolute inset-0 flex items-center justify-center z-10"
             style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="rounded-lg p-4 mx-4" style={{ background: 'var(--cs-bg-secondary)', border: '1px solid var(--cs-border)' }}>
            <p className="text-sm mb-1">Удалить сниппет?</p>
            <p className="text-xs mb-3" style={{ color: 'var(--cs-text-secondary)' }}>
              "{snippet.title}" — это действие нельзя отменить
            </p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setConfirmDelete(false)}
                      className="cs-btn-secondary cursor-pointer">Отмена</button>
              <button onClick={handleDelete}
                      className="cs-btn-danger cursor-pointer">Удалить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
