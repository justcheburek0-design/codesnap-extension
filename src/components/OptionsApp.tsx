/**
 * CodeSnap — Options Page Application
 * 
 * Full-page options view with expanded settings and data management.
 */

import React, { useState } from 'react';
import { SettingsPanel } from './SettingsPanel';
import { StatsPanel } from './StatsPanel';
import { ImportExportPanel } from './ImportExportPanel';
import { StorageManager } from '../utils/storage';

type Tab = 'settings' | 'stats' | 'data';

export function OptionsApp() {
  const [activeTab, setActiveTab] = useState<Tab>('settings');
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = () => setRefreshKey(k => k + 1);

  const handleClearAll = async () => {
    if (confirm('Удалить ВСЕ сниппеты? Это действие нельзя отменить.')) {
      const snippets = await StorageManager.getAllSnippets();
      const ids = snippets.map(s => s.id);
      await StorageManager.deleteMultiple(ids);
      refresh();
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--cs-bg-primary)' }}>
      {/* Header */}
      <header className="px-8 py-6 border-b" style={{ borderColor: 'var(--cs-border)' }}>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-purple-500">
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" stroke="currentColor" strokeWidth="2"/>
              <rect x="8" y="2" width="8" height="4" rx="1" stroke="currentColor" strokeWidth="2"/>
            </svg>
            <div>
              <h1 className="text-xl font-bold" style={{ color: 'var(--cs-text-primary)' }}>
                CodeSnap
              </h1>
              <p className="text-sm" style={{ color: 'var(--cs-text-secondary)' }}>
                Dev Snippet Manager — Настройки
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="px-8 border-b" style={{ borderColor: 'var(--cs-border)' }}>
        <div className="max-w-4xl mx-auto flex gap-1">
          {([
            { id: 'settings' as Tab, label: '⚙️ Настройки' },
            { id: 'stats' as Tab, label: '📊 Статистика' },
            { id: 'data' as Tab, label: '💾 Данные' },
          ]).map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium cursor-pointer transition-colors border-b-2 ${
                activeTab === tab.id
                  ? 'border-purple-500 text-purple-300'
                  : 'border-transparent text-white/50 hover:text-white/70'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Content */}
      <main className="px-8 py-6">
        <div className="max-w-4xl mx-auto">
          {activeTab === 'settings' && <SettingsPanel />}
          {activeTab === 'stats' && <StatsPanel key={refreshKey} />}
          {activeTab === 'data' && (
            <div className="space-y-4">
              <ImportExportPanel onImportComplete={refresh} />
              <div className="rounded-lg p-4" style={{ background: 'var(--cs-bg-secondary)', border: '1px solid var(--cs-border)' }}>
                <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--cs-error)' }}>
                  ⚠️ Опасная зона
                </h3>
                <p className="text-xs mb-3" style={{ color: 'var(--cs-text-secondary)' }}>
                  Удаление всех данных необратимо. Сначала экспортируйте сниппеты.
                </p>
                <button onClick={handleClearAll} className="cs-btn-danger cursor-pointer">
                  Удалить все сниппеты
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="px-8 py-4 border-t text-center" style={{ borderColor: 'var(--cs-border)' }}>
        <p className="text-xs" style={{ color: 'var(--cs-text-secondary)' }}>
          CodeSnap v1.0.0 — Dev Snippet Manager
        </p>
      </footer>
    </div>
  );
}
