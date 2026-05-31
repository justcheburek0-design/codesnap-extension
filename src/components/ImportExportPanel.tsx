/**
 * CodeSnap — Import/Export Panel
 * 
 * Экспорт сниппетов в JSON, Markdown, HTML, CSV.
 * Импорт из JSON-файлов с валидацией.
 */

import React, { useState, useCallback, useRef } from 'react';
import { ExportFormat } from '../types';
import { StorageManager } from '../utils/storage';
import { downloadExport } from '../utils/export';

interface Props {
  onImportComplete: () => void;
}

export function ImportExportPanel({ onImportComplete }: Props) {
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ imported: number; skipped: number; errors: string[] } | null>(null);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = useCallback(async (format: ExportFormat) => {
    setExporting(true);
    setError(null);
    try {
      await downloadExport(format);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка экспорта');
    } finally {
      setExporting(false);
    }
  }, []);

  const handleImport = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setError(null);
    setImportResult(null);

    try {
      const text = await file.text();
      const result = await StorageManager.importFromJson(text);
      setImportResult(result);
      onImportComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка импорта');
    } finally {
      setImporting(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [onImportComplete]);

  const handleExportSelected = useCallback(async (format: ExportFormat, favoritesOnly: boolean) => {
    setExporting(true);
    setError(null);
    try {
      const { snippets } = await StorageManager.searchSnippets(
        favoritesOnly ? { favoritesOnly: true } : {}
      );
      await downloadExport(format, snippets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка экспорта');
    } finally {
      setExporting(false);
    }
  }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 pt-3 pb-2">
        <h2 className="text-sm font-bold" style={{ color: 'var(--cs-text-primary)' }}>
          Импорт / Экспорт
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-4">
        {/* Export section */}
        <section>
          <h3 className="text-xs font-semibold mb-2" style={{ color: 'var(--cs-text-secondary)' }}>
            Экспорт всех сниппетов
          </h3>
          <div className="grid grid-cols-5 gap-1.5">
            {([
              { fmt: 'json' as ExportFormat, label: 'JSON', icon: '{ }', desc:'Полные данные' },
              { fmt: 'markdown' as ExportFormat, label: 'MD', icon: 'M↓', desc: 'Markdown' },
              { fmt: 'html' as ExportFormat, label: 'HTML', icon: '</>', desc:'Веб-страница' },
              { fmt: 'csv' as ExportFormat, label: 'CSV', icon: '⊞', desc: 'Таблица' },
              { fmt: 'txt' as ExportFormat, label: 'TXT', icon: 'Aa', desc: 'Текст' },
            ]).map(({ fmt, label, icon, desc }) => (
              <button
                key={fmt}
                onClick={() => handleExport(fmt)}
                disabled={exporting}
                className="flex flex-col items-center gap-1 p-2 rounded-lg cursor-pointer
                           hover:bg-white/5 transition-colors disabled:opacity-50"
                style={{ border: '1px solid var(--cs-border)' }}
                title={desc}
              >
                <span className="text-base" style={{ color: 'var(--cs-accent-light)' }}>{icon}</span>
                <span className="text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Export favorites */}
        <section>
          <h3 className="text-xs font-semibold mb-2" style={{ color: 'var(--cs-text-secondary)' }}>
            Экспорт избранных
          </h3>
          <div className="flex gap-1.5">
            {(['json', 'markdown', 'html'] as ExportFormat[]).map(fmt => (
              <button
                key={fmt}
                onClick={() => handleExportSelected(fmt, true)}
                disabled={exporting}
                className="px-3 py-1.5 rounded-md text-xs cursor-pointer
                           bg-yellow-500/10 text-yellow-300 hover:bg-yellow-500/20
                           transition-colors disabled:opacity-50"
                style={{ border: '1px solid rgba(245,158,11,0.3)' }}
              >
                ⭐ {fmt.toUpperCase()}
              </button>
            ))}
          </div>
        </section>

        {/* Import section */}
        <section>
          <h3 className="text-xs font-semibold mb-2" style={{ color: 'var(--cs-text-secondary)' }}>
            Импорт из JSON
          </h3>
          <div className="relative">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              disabled={importing}
              className="hidden"
              id="import-file"
            />
            <label
              htmlFor="import-file"
              className={`flex flex-col items-center gap-2 p-6 rounded-lg cursor-pointer
                         transition-colors ${importing ? 'opacity-50' : 'hover:bg-white/5'}`}
              style={{ border: '2px dashed var(--cs-border)' }}
            >
              {importing ? (
                <div className="animate-spin h-6 w-6 border-2 border-purple-500 border-t-transparent rounded-full"/>
              ) : (
                <svg className="opacity-50" width="24" height="24" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
                </svg>
              )}
              <span className="text-xs" style={{ color: 'var(--cs-text-secondary)' }}>
                {importing ? 'Импорт...' : 'Выберите JSON файл или перетащите сюда'}
              </span>
            </label>
          </div>

          {/* Import result */}
          {importResult && (
            <div className="mt-2 p-2 rounded-md text-xs space-y-1"
                 style={{ background: 'var(--cs-bg-primary)', border: '1px solid var(--cs-border)' }}>
              <div className="flex justify-between">
                <span style={{ color: 'var(--cs-success)' }}>✓ Импортировано: {importResult.imported}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--cs-text-secondary)' }}>⊘ Пропущено (дубликаты): {importResult.skipped}</span>
              </div>
              {importResult.errors.length > 0 && (
                <div className="mt-1">
                  <span style={{ color: 'var(--cs-error)' }}>Ошибки:</span>
                  {importResult.errors.map((err, i) => (
                    <p key={i} style={{ color: 'var(--cs-error)' }}>• {err}</p>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* JSON format info */}
        <section>
          <details className="text-xs">
            <summary className="cursor-pointer" style={{ color: 'var(--cs-text-secondary)' }}>
              Формат файла для импорта
            </summary>
            <pre className="mt-2 p-2 rounded overflow-x-auto font-mono"
                 style={{ background: 'var(--cs-bg-primary)', color: 'var(--cs-text-secondary)', border: '1px solid var(--cs-border)', fontSize: '10px' }}>
{`{
  "version": "1.0",
  "snippets": [
    {
      "title": "My Snippet",
      "code": "console.log('hello');",
      "language": "javascript",
      "description": "Example",
      "tags": ["js", "example"],
      "sourceUrl": ""
    }
  ]
}`}
            </pre>
          </details>
        </section>

        {/* Error display */}
        {error && (
          <div className="p-2 rounded-md text-xs"
               style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--cs-error)', border: '1px solid rgba(239,68,68,0.2)' }}>
            ⚠ {error}
          </div>
        )}
      </div>
    </div>
  );
}
