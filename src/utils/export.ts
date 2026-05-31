/**
 * CodeSnap — Export Utilities
 * 
 * Handles file downloads and clipboard operations for snippet export.
 */

import { Snippet, ExportFormat } from '../types';
import { StorageManager } from './storage';

/** Get file extension for export format */
function getExtension(format: ExportFormat): string {
  const map: Record<ExportFormat, string> = {
    json: 'json',
    markdown: 'md',
    html: 'html',
    csv: 'csv',
    txt: 'txt',
  };
  return map[format];
}

/** Get MIME type for export format */
function getMimeType(format: ExportFormat): string {
  const map: Record<ExportFormat, string> = {
    json: 'application/json',
    markdown: 'text/markdown',
    html: 'text/html',
    csv: 'text/csv',
    txt: 'text/plain',
  };
  return map[format];
}

/** Export snippets to a downloadable file */
export async function downloadExport(
  format: ExportFormat,
  snippets?: Snippet[]
): Promise<void> {
  let content: string;
  switch (format) {
    case 'json':
      content = await StorageManager.exportAsJson(snippets);
      break;
    case 'markdown':
      content = await StorageManager.exportAsMarkdown(snippets);
      break;
    case 'html':
      content = await StorageManager.exportAsHtml(snippets);
      break;
    case 'csv':
      content = await exportAsCsv(snippets);
      break;
    case 'txt':
      content = await exportAsTxt(snippets);
      break;
    default:
      throw new Error(`Unsupported export format: ${format}`);
  }

  const blob = new Blob([content], { type: getMimeType(format) });
  const url = URL.createObjectURL(blob);
  const filename = `codesnap-export-${new Date().toISOString().slice(0, 10)}.${getExtension(format)}`;

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Export snippets as CSV */
async function exportAsCsv(snippets?: Snippet[]): Promise<string> {
  const data = snippets || await StorageManager.getAllSnippets();
  const escapeCsv = (s: string) => {
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const header = 'id,title,language,description,tags,sourceUrl,sourceTitle,createdAt,updatedAt\n';
  const rows = data.map(s =>
    [s.id, s.title, s.language, s.description, s.tags.join(';'), s.sourceUrl, s.sourceTitle, s.createdAt, s.updatedAt]
      .map(escapeCsv).join(',')
  ).join('\n');
  return header + rows;
}

/** Export snippets as plain text */
async function exportAsTxt(snippets?: Snippet[]): Promise<string> {
  const data = snippets || await StorageManager.getAllSnippets();
  const lines: string[] = [`CodeSnap Export — ${data.length} snippets`, `Generated: ${new Date().toLocaleString()}`, ''];
  for (const s of data) {
    lines.push(`=== ${s.title} ===`);
    lines.push(`Language: ${s.language} | Tags: ${s.tags.join(', ')}`);
    lines.push(`Source: ${s.sourceUrl}`);
    lines.push('');
    lines.push(s.code);
    lines.push('');
  }
  return lines.join('\n');
}

/** Copy text to clipboard */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(textarea);
    }
  }
}

/** Format bytes to human readable */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/** Format date to relative time */
export function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return 'только что';
  if (diffMin < 60) return `${diffMin} мин назад`;
  if (diffHour < 24) return `${diffHour} ч назад`;
  if (diffDay < 30) return `${diffDay} дн назад`;
  if (diffDay < 365) return `${Math.floor(diffDay / 30)} мес назад`;
  return `${Math.floor(diffDay / 365)} г назад`;
}

/** Format date to localized string */
export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
