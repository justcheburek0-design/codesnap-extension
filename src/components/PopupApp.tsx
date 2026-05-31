/**
 * CodeSnap — Main Popup Application
 * 
 * Root component for the extension popup. Manages tab navigation
 * between SnippetList, SnippetEditor, and Settings views.
 */

import React, { useState, useCallback } from 'react';
import { SnippetList } from './SnippetList';
import { SnippetEditor } from './SnippetEditor';
import { SnippetDetail } from './SnippetDetail';
import { SettingsPanel } from './SettingsPanel';
import { StatsPanel } from './StatsPanel';
import { ImportExportPanel } from './ImportExportPanel';
import { SnippetInput } from '../types';

type ActiveView = 'list' | 'editor' | 'detail' | 'settings' | 'stats' | 'import-export';

export function PopupApp() {
  const [view, setView] = useState<ActiveView>('list');
  const [selectedSnippetId, setSelectedSnippetId] = useState<string | null>(null);
  const [editingSnippet, setEditingSnippet] = useState<SnippetInput | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey(k => k + 1), []);

  const handleNewSnippet = useCallback(() => {
    setEditingSnippet(null);
    setView('editor');
  }, []);

  const handleEditSnippet = useCallback((id: string) => {
    setSelectedSnippetId(id);
    setView('detail');
  }, []);

  const handleEditFromDetail = useCallback((snippet: SnippetInput) => {
    setEditingSnippet(snippet);
    setView('editor');
  }, []);

  const handleSaveComplete = useCallback(() => {
    refresh();
    setView('list');
    setEditingSnippet(null);
  }, [refresh]);

  const handleDeleteComplete = useCallback(() => {
    refresh();
    setView('list');
    setSelectedSnippetId(null);
  }, [refresh]);

  const handleBack = useCallback(() => {
    if (view === 'editor') {
      setEditingSnippet(null);
      setView('list');
    } else if (view === 'detail') {
      setView('list');
      setSelectedSnippetId(null);
    } else {
      setView('list');
    }
  }, [view]);

  return (
    <div className="w-[420px] min-h-[560px] max-h-[600px] flex flex-col overflow-hidden"
         style={{ background: 'var(--cs-bg-primary)' }}>
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b"
              style={{ borderColor: 'var(--cs-border)' }}>
        <div className="flex items-center gap-2">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-purple-500">
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <rect x="8" y="2" width="8" height="4" rx="1" stroke="currentColor" strokeWidth="2"/>
            <path d="M9 12h6M9 16h6M9 8h1" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <h1 className="text-sm font-bold" style={{ color: 'var(--cs-accent-light)' }}>
            CodeSnap
          </h1>
        </div>
        <div className="flex items-center gap-1">
          {view !== 'list' && (
            <button onClick={handleBack}
                    className="p-1.5 rounded hover:bg-white/10 transition-colors cursor-pointer"
                    title="Назад">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth="2" strokeLinecap="round" style={{ color: 'var(--cs-text-secondary)' }}>
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
            </button>
          )}
          <button onClick={() => setView('stats')}
                  className={`p-1.5 rounded hover:bg-white/10 transition-colors cursor-pointer ${view === 'stats' ? 'bg-white/10' : ''}`}
                  title="Статистика">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 strokeWidth="2" strokeLinecap="round" style={{ color: 'var(--cs-text-secondary)' }}>
              <path d="M18 20V10M12 20V4M6 20v-6"/>
            </svg>
          </button>
          <button onClick={() => setView('import-export')}
                  className={`p-1.5 rounded hover:bg-white/10 transition-colors cursor-pointer ${view === 'import-export' ? 'bg-white/10' : ''}`}
                  title="Импорт/Экспорт">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 strokeWidth="2" strokeLinecap="round" style={{ color: 'var(--cs-text-secondary)' }}>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>
            </svg>
          </button>
          <button onClick={() => setView('settings')}
                  className={`p-1.5 rounded hover:bg-white/10 transition-colors cursor-pointer ${view === 'settings' ? 'bg-white/10' : ''}`}
                  title="Настройки">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 strokeWidth="2" strokeLinecap="round" style={{ color: 'var(--cs-text-secondary)' }}>
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-hidden">
        {view === 'list' && (
          <SnippetList
            key={refreshKey}
            onNewSnippet={handleNewSnippet}
            onSelectSnippet={handleEditSnippet}
          />
        )}
        {view === 'editor' && (
          <SnippetEditor
            snippet={editingSnippet}
            onSave={handleSaveComplete}
            onCancel={handleBack}
          />
        )}
        {view === 'detail' && selectedSnippetId && (
          <SnippetDetail
            snippetId={selectedSnippetId}
            onEdit={handleEditFromDetail}
            onDelete={handleDeleteComplete}
            onBack={handleBack}
          />
        )}
        {view === 'settings' && <SettingsPanel />}
        {view === 'stats' && <StatsPanel />}
        {view === 'import-export' && <ImportExportPanel onImportComplete={refresh} />}
      </main>
    </div>
  );
}
