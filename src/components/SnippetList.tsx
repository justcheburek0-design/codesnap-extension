/**
 * CodeSnap — Snippet List Component
 * 
 * Displays all snippets with search, filtering, and selection.
 * Main view of the popup interface.
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Snippet } from '../types';
import { useSnippetFilter, useSnippetList, useSnippetActions, useTags } from '../hooks/useSnippets';
import { CodeBlock } from './CodeBlock';
import { formatDate, timeAgo } from '../utils/export';
import { getSupportedLanguages } from '../utils/language';

interface Props {
  onNewSnippet: () => void;
  onSelectSnippet: (id: string) => void;
}

export function SnippetList({ onNewSnippet, onSelectSnippet }: Props) {
  const filter = useSnippetFilter();
  const { snippets, total, loading, refetch } = useSnippetList(filter.filter, filter.sort);
  const { deleteSnippet, toggleFavorite } = useSnippetActions();
  const { tags } = useTags();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleToggleSelect = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    await deleteSnippet(id);
    setConfirmDelete(null);
    refetch();
  }, [deleteSnippet, refetch]);

  const handleBulkDelete = useCallback(async () => {
    for (const id of selectedIds) {
      await deleteSnippet(id);
    }
    setSelectedIds(new Set());
    refetch();
  }, [selectedIds, deleteSnippet, refetch]);

  const handleToggleFavorite = useCallback(async (id: string) => {
    await toggleFavorite(id);
    refetch();
  }, [toggleFavorite, refetch]);

  const toggleTag = useCallback((tag: string) => {
    filter.setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  }, [filter]);

  const toggleLang = useCallback((lang: string) => {
    filter.setSelectedLanguages(prev =>
      prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]
    );
  }, [filter]);

  const languages = useMemo(() => getSupportedLanguages(), []);

  const hasActiveFilters = filter.query || filter.selectedLanguages.length > 0 ||
    filter.selectedTags.length > 0 || filter.favoritesOnly;

  return (
    <div className="flex flex-col h-full">
      {/* Search bar */}
      <div className="px-3 pt-3 pb-2">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50" width="14"
                 height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
            <input
              type="text"
              placeholder="Поиск сниппетов..."
              value={filter.query}
              onChange={e => filter.setQuery(e.target.value)}
              className="cs-input pl-8 pr-8"
            />
            {filter.query && (
              <button onClick={() => filter.setQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100 cursor-pointer">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            )}
          </div>
          <button onClick={() => setShowFilters(f => !f)}
                  className={`cs-btn ${showFilters || hasActiveFilters ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' : 'cs-btn-secondary'}`}
                  title="Фильтры">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>
            </svg>
          </button>
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="mt-2 p-2 rounded-md space-y-2"
               style={{ background: 'var(--cs-bg-primary)', border: '1px solid var(--cs-border)' }}>
            {/* Language filter */}
            <div>
              <span className="text-xs font-medium" style={{ color: 'var(--cs-text-secondary)' }}>
                Язык:
              </span>
              <div className="flex flex-wrap gap-1 mt-1">
                {filter.selectedLanguages.map(lang => (
                  <button key={lang} onClick={() => toggleLang(lang)}
                          className="px-2 py-0.5 rounded text-xs bg-purple-500/30 text-purple-200
                                     hover:bg-purple-500/50 transition-colors cursor-pointer">
                    {lang} ×
                  </button>
                ))}
              </div>
            </div>

            {/* Favorites toggle */}
            <button onClick={() => filter.setFavoritesOnly(!filter.favoritesOnly)}
                    className={`px-2 py-1 rounded text-xs cursor-pointer transition-colors ${
                      filter.favoritesOnly
                        ? 'bg-yellow-500/20 text-yellow-300'
                        : 'bg-white/5 text-white/50'
                    }`}>
              ⭐ Только избранные
            </button>

            {/* Sort */}
            <div className="flex items-center gap-2">
              <span className="text-xs" style={{ color: 'var(--cs-text-secondary)' }}>Сортировка:</span>
              <select value={filter.sortField}
                      onChange={e => filter.setSortField(e.target.value as any)}
                      className="text-xs px-2 py-1 rounded"
                      style={{ background: 'var(--cs-bg-secondary)', color: 'var(--cs-text-primary)', border: '1px solid var(--cs-border)' }}>
                <option value="updatedAt">По дате обновления</option>
                <option value="createdAt">По дате создания</option>
                <option value="title">По названию</option>
                <option value="language">По языку</option>
              </select>
              <button onClick={() => filter.setSortDirection(d => d === 'asc' ? 'desc' : 'asc')}
                      className="p-1 rounded hover:bg-white/10 cursor-pointer" title="Порядок">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     strokeWidth="2" style={{ color: 'var(--cs-text-secondary)' }}>
                  {filter.sortDirection === 'desc'
                    ? <path d="M12 19V5M5 12l7-7 7 7"/>
                    : <path d="M12 5v14M5 12l7 7 7-7"/>
                  }
                </svg>
              </button>
            </div>

            {hasActiveFilters && (
              <button onClick={filter.resetFilters}
                      className="text-xs text-purple-400 hover:text-purple-300 cursor-pointer">
                Сбросить фильтры
              </button>
            )}
          </div>
        )}

        {/* Language quick-select */}
        {showFilters && (
          <div className="mt-2">
            <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto">
              {languages.filter(l => l.value !== 'plaintext').map(lang => (
                <button key={lang.value} onClick={() => toggleLang(lang.value)}
                        className={`px-1.5 py-0.5 rounded text-xs cursor-pointer transition-colors ${
                          filter.selectedLanguages.includes(lang.value)
                            ? 'bg-purple-500/30 text-purple-200'
                            : 'bg-white/5 text-white/40 hover:text-white/60'
                        }`}>
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Tag filter */}
        {tags.length > 0 && showFilters && (
          <div className="mt-2">
            <span className="text-xs font-medium" style={{ color: 'var(--cs-text-secondary)' }}>
              Теги:
            </span>
            <div className="flex flex-wrap gap-1 mt-1">
              {tags.map(tag => (
                <button key={tag} onClick={() => toggleTag(tag)}
                        className={`px-2 py-0.5 rounded-full text-xs cursor-pointer transition-colors ${
                          filter.selectedTags.includes(tag)
                            ? 'bg-purple-500/30 text-purple-200'
                            : 'bg-white/5 text-white/40 hover:text-white/60'
                        }`}>
                  #{tag}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bulk actions */}
      {selectedIds.size > 0 && (
        <div className="px-3 py-1.5 flex items-center justify-between"
             style={{ background: 'var(--cs-accent)', color: 'white' }}>
          <span className="text-xs">Выбрано: {selectedIds.size}</span>
          <button onClick={handleBulkDelete}
                  className="text-xs px-2 py-0.5 rounded bg-white/20 hover:bg-white/30 cursor-pointer">
            Удалить
          </button>
        </div>
      )}

      {/* Snippet list */}
      <div className="flex-1 overflow-y-auto px-3 pb-3">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin h-6 w-6 border-2 border-purple-500 border-t-transparent rounded-full"/>
          </div>
        ) : snippets.length === 0 ? (
          <div className="text-center py-12">
            <svg className="mx-auto mb-3 opacity-30" width="48" height="48" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
              <rect x="8" y="2" width="8" height="4" rx="1"/>
            </svg>
            <p className="text-sm" style={{ color: 'var(--cs-text-secondary)' }}>
              {hasActiveFilters ? 'Ничего не найдено' : 'Пока нет сниппетов'}
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--cs-text-secondary)' }}>
              Выделите код на любой странице и нажмите "Сохранить"
            </p>
          </div>
        ) : (
          <div className="space-y-2 pt-2">
            <div className="text-xs px-1" style={{ color: 'var(--cs-text-secondary)' }}>
              {total} {total === 1 ? 'сниппет' : total < 5 ? 'сниппета' : 'сниппетов'}
            </div>
            {snippets.map(snippet => (
              <SnippetCard
                key={snippet.id}
                snippet={snippet}
                isSelected={selectedIds.has(snippet.id)}
                onToggleSelect={() => handleToggleSelect(snippet.id)}
                onSelect={() => onSelectSnippet(snippet.id)}
                onDelete={() => setConfirmDelete(snippet.id)}
                onToggleFavorite={() => handleToggleFavorite(snippet.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* New snippet button */}
      <div className="px-3 py-3 border-t" style={{ borderColor: 'var(--cs-border)' }}>
        <button onClick={onNewSnippet}
                className="cs-btn-primary w-full flex items-center justify-center gap-2 cursor-pointer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          Новый сниппет
        </button>
      </div>

      {/* Delete confirmation dialog */}
      {confirmDelete && (
        <div className="absolute inset-0 flex items-center justify-center"
             style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="rounded-lg p-4 mx-4" style={{ background: 'var(--cs-bg-secondary)', border: '1px solid var(--cs-border)' }}>
            <p className="text-sm mb-3">Удалить этот сниппет?</p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setConfirmDelete(null)}
                      className="cs-btn-secondary cursor-pointer">Отмена</button>
              <button onClick={() => handleDelete(confirmDelete)}
                      className="cs-btn-danger cursor-pointer">Удалить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Single snippet card in the list */
interface SnippetCardProps {
  snippet: Snippet;
  isSelected: boolean;
  onToggleSelect: () => void;
  onSelect: () => void;
  onDelete: () => void;
  onToggleFavorite: () => void;
}

function SnippetCard({ snippet, isSelected, onToggleSelect, onSelect, onDelete, onToggleFavorite }: SnippetCardProps) {
  return (
    <div
      className={`rounded-lg p-3 transition-all duration-150 cursor-pointer ${isSelected ? 'ring-2 ring-purple-500' : ''}`}
      style={{
        background: isSelected ? 'rgba(124,58,237,0.1)' : 'var(--cs-bg-secondary)',
        border: `1px solid ${isSelected ? 'var(--cs-accent)' : 'var(--cs-border)'}`,
      }}
    >
      <div className="flex items-start gap-2">
        {/* Checkbox */}
        <button onClick={e => { e.stopPropagation(); onToggleSelect(); }}
                className="mt-1 flex-shrink-0 cursor-pointer">
          <div className={`w-4 h-4 rounded border-2 transition-colors ${
            isSelected ? 'bg-purple-500 border-purple-500' : 'border-gray-500 hover:border-purple-400'
          }`}>
            {isSelected && (
              <svg className="w-full h-full text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M5 13l4 4L19 7"/>
              </svg>
            )}
          </div>
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0" onClick={onSelect}>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium truncate" style={{ color: 'var(--cs-text-primary)' }}>
              {snippet.title}
            </h3>
            <span className="text-xs px-1.5 py-0.5 rounded flex-shrink-0"
                  style={{ background: 'rgba(124,58,237,0.2)', color: 'var(--cs-accent-light)' }}>
              {snippet.language}
            </span>
          </div>
          {snippet.description && (
            <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--cs-text-secondary)' }}>
              {snippet.description}
            </p>
          )}
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-xs" style={{ color: 'var(--cs-text-secondary)' }}>
              {snippet.lineCount} строк
            </span>
            <span className="text-xs" style={{ color: 'var(--cs-text-secondary)' }}>
              {timeAgo(snippet.updatedAt)}
            </span>
            {snippet.tags.length > 0 && (
              <span className="text-xs" style={{ color: 'var(--cs-text-secondary)' }}>
                {snippet.tags.map(t => `#${t}`).join(' ')}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <button onClick={e => { e.stopPropagation(); onToggleFavorite(); }}
                  className="p-1 rounded hover:bg-white/10 cursor-pointer"
                  title={snippet.isFavorite ? 'Убрать из избранного' : 'В избранное'}>
            <svg width="14" height="14" viewBox="0 0 24 24"
                 fill={snippet.isFavorite ? '#f59e0b' : 'none'}
                 stroke="#f59e0b" strokeWidth="2">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
          </button>
          <button onClick={e => { e.stopPropagation(); onDelete(); }}
                  className="p-1 rounded hover:bg-white/10 cursor-pointer" title="Удалить">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                 stroke="var(--cs-error)" strokeWidth="2">
              <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
