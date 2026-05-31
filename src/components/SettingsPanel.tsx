/**
 * CodeSnap — Settings Panel
 * 
 * Configure extension behavior: theme, default language,
 * duplicate handling, auto-capture, and more.
 */

import React, { useCallback } from 'react';
import { AppSettings } from '../types';
import { useSettings } from '../hooks/useSnippets';
import { getSupportedLanguages } from '../utils/language';

export function SettingsPanel() {
  const { settings, loading, updateSettings } = useSettings();

  const handleToggle = useCallback((key: keyof AppSettings) => {
    if (!settings) return;
    updateSettings({ [key]: !settings[key] });
  }, [settings, updateSettings]);

  const handleChange = useCallback((key: keyof AppSettings, value: any) => {
    updateSettings({ [key]: value });
  }, [updateSettings]);

  if (loading || !settings) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin h-6 w-6 border-2 border-purple-500 border-t-transparent rounded-full"/>
      </div>
    );
  }

  const languages = getSupportedLanguages();

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 pt-3 pb-2">
        <h2 className="text-sm font-bold" style={{ color: 'var(--cs-text-primary)' }}>
          Настройки
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-4">
        {/* Default Language */}
        <section>
          <h3 className="text-xs font-semibold mb-2" style={{ color: 'var(--cs-text-secondary)' }}>
            Язык по умолчанию
          </h3>
          <select
            value={settings.defaultLanguage}
            onChange={e => handleChange('defaultLanguage', e.target.value)}
            className="cs-input text-sm"
          >
            {languages.map(lang => (
              <option key={lang.value} value={lang.value}>{lang.label}</option>
            ))}
          </select>
        </section>

        {/* Code Display */}
        <section>
          <h3 className="text-xs font-semibold mb-2" style={{ color: 'var(--cs-text-secondary)' }}>
            Отображение кода
          </h3>
          <div className="space-y-2">
            <ToggleSetting
              label="Номера строк"
              checked={settings.showLineNumbers}
              onChange={() => handleToggle('showLineNumbers')}
            />
            <ToggleSetting
              label="Перенос строк"
              checked={settings.wordWrap}
              onChange={() => handleToggle('wordWrap')}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs" style={{ color: 'var(--cs-text-secondary)' }}>
                Размер шрифта: {settings.fontSize}px
              </span>
              <input
                type="range"
                min={10}
                max={20}
                value={settings.fontSize}
                onChange={e => handleChange('fontSize', Number(e.target.value))}
                className="w-24"
              />
            </div>
          </div>
        </section>

        {/* Capture */}
        <section>
          <h3 className="text-xs font-semibold mb-2" style={{ color: 'var(--cs-text-secondary)' }}>
            Захват кода
          </h3>
          <div className="space-y-2">
            <ToggleSetting
              label="Авто-захват при выделении"
              checked={settings.autoCapture}
              onChange={() => handleToggle('autoCapture')}
            />
            <div>
              <span className="text-xs" style={{ color: 'var(--cs-text-secondary)' }}>
                Макс. длина: {settings.maxCaptureLength} символов
              </span>
              <input
                type="range"
                min={1000}
                max={100000}
                step={1000}
                value={settings.maxCaptureLength}
                onChange={e => handleChange('maxCaptureLength', Number(e.target.value))}
                className="w-full mt-1"
              />
            </div>
          </div>
        </section>

        {/* Duplicates */}
        <section>
          <h3 className="text-xs font-semibold mb-2" style={{ color: 'var(--cs-text-secondary)' }}>
            Дубликаты
          </h3>
          <select
            value={settings.duplicateHandling}
            onChange={e => handleChange('duplicateHandling', e.target.value)}
            className="cs-input text-sm"
          >
            <option value="allow">Разрешить</option>
            <option value="skip">Пропускать</option>
            <option value="update">Обновлять существующий</option>
          </select>
        </section>

        {/* Export */}
        <section>
          <h3 className="text-xs font-semibold mb-2" style={{ color: 'var(--cs-text-secondary)' }}>
            Экспорт по умолчанию
          </h3>
          <div className="flex gap-1 flex-wrap">
            {(['json', 'markdown', 'html', 'csv', 'txt'] as const).map(fmt => (
              <button
                key={fmt}
                onClick={() => handleChange('defaultExportFormat', fmt)}
                className={`px-2 py-1 rounded text-xs cursor-pointer transition-colors ${
                  settings.defaultExportFormat === fmt
                    ? 'bg-purple-500/30 text-purple-200 border border-purple-500/30'
                    : 'bg-white/5 text-white/40 border border-transparent hover:text-white/60'
                }`}
              >
                .{fmt}
              </button>
            ))}
          </div>
        </section>

        {/* About */}
        <section className="pt-2 border-t" style={{ borderColor: 'var(--cs-border)' }}>
          <div className="text-center py-3">
            <p className="text-xs" style={{ color: 'var(--cs-text-secondary)' }}>
              CodeSnap v1.0.0
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--cs-text-secondary)' }}>
              Dev Snippet Manager
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

/** Toggle switch setting row */
function ToggleSetting({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs" style={{ color: 'var(--cs-text-secondary)' }}>{label}</span>
      <button
        onClick={onChange}
        className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer ${checked ? 'bg-purple-500' : 'bg-gray-600'}`}
      >
        <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${checked ? 'left-4.5 translate-x-1' : 'left-0.5'}`}
             style={{ left: checked ? '18px' : '2px' }} />
      </button>
    </div>
  );
}
