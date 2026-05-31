/**
 * CodeSnap — Statistics Panel
 * 
 * Shows storage usage, snippet counts, language distribution,
 * and other analytics about the user's snippet collection.
 */

import React from 'react';
import { useStats } from '../hooks/useSnippets';
import { formatBytes } from '../utils/export';

export function StatsPanel() {
  const { stats, loading, refetch } = useStats();

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin h-6 w-6 border-2 border-purple-500 border-t-transparent rounded-full"/>
      </div>
    );
  }

  const langEntries = Object.entries(stats.languages)
    .sort(([, a], [, b]) => b - a);

  const maxLangCount = Math.max(...langEntries.map(([, c]) => c), 1);

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 pt-3 pb-2 flex items-center justify-between">
        <h2 className="text-sm font-bold" style={{ color: 'var(--cs-text-primary)' }}>
          Статистика
        </h2>
        <button onClick={refetch} className="cs-btn-secondary text-xs cursor-pointer">
          Обновить
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-4">
        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-2">
          <StatCard label="Сниппетов" value={stats.totalSnippets.toString()} icon="📝" />
          <StatCard label="Тегов" value={stats.totalTags.toString()} icon="🏷️" />
          <StatCard label="Избранных" value={stats.totalFavorites.toString()} icon="⭐" />
          <StatCard label="Хранилище" value={formatBytes(stats.storageBytesUsed)} icon="💾" />
        </div>

        {/* Language distribution */}
        {langEntries.length > 0 && (
          <section>
            <h3 className="text-xs font-semibold mb-2" style={{ color: 'var(--cs-text-secondary)' }}>
              Языки
            </h3>
            <div className="space-y-1.5">
              {langEntries.map(([lang, count]) => (
                <div key={lang} className="flex items-center gap-2">
                  <span className="text-xs w-20 truncate" style={{ color: 'var(--cs-text-primary)' }}>
                    {lang}
                  </span>
                  <div className="flex-1 h-3 rounded-full overflow-hidden"
                       style={{ background: 'var(--cs-bg-tertiary)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(count / maxLangCount) * 100}%`,
                        background: 'linear-gradient(90deg, var(--cs-accent), var(--cs-accent-light))',
                      }}
                    />
                  </div>
                  <span className="text-xs w-6 text-right" style={{ color: 'var(--cs-text-secondary)' }}>
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Timeline */}
        {(stats.oldestSnippet || stats.newestSnippet) && (
          <section>
            <h3 className="text-xs font-semibold mb-2" style={{ color: 'var(--cs-text-secondary)' }}>
              Время
            </h3>
            <div className="space-y-1">
              {stats.oldestSnippet && (
                <div className="flex justify-between text-xs">
                  <span style={{ color: 'var(--cs-text-secondary)' }}>Первый сниппет:</span>
                  <span style={{ color: 'var(--cs-text-primary)' }}>
                    {new Date(stats.oldestSnippet).toLocaleDateString('ru-RU')}
                  </span>
                </div>
              )}
              {stats.newestSnippet && (
                <div className="flex justify-between text-xs">
                  <span style={{ color: 'var(--cs-text-secondary)' }}>Последний сниппет:</span>
                  <span style={{ color: 'var(--cs-text-primary)' }}>
                    {new Date(stats.newestSnippet).toLocaleDateString('ru-RU')}
                  </span>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Empty state */}
        {stats.totalSnippets === 0 && (
          <div className="text-center py-8">
            <p className="text-sm" style={{ color: 'var(--cs-text-secondary)' }}>
              Пока нет данных
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--cs-text-secondary)' }}>
              Создайте первый сниппет, чтобы увидеть статистику
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="rounded-lg p-3 text-center" style={{ background: 'var(--cs-bg-secondary)', border: '1px solid var(--cs-border)' }}>
      <div className="text-lg mb-1">{icon}</div>
      <div className="text-lg font-bold" style={{ color: 'var(--cs-text-primary)' }}>{value}</div>
      <div className="text-xs" style={{ color: 'var(--cs-text-secondary)' }}>{label}</div>
    </div>
  );
}
