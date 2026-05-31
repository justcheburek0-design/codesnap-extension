/**
 * CodeSnap — Storage Manager
 * 
 * Handles all chrome.storage.local operations for snippets and settings.
 * Provides a clean API for CRUD operations with error handling.
 */

import {
  Snippet, SnippetInput, SnippetFilter, SortOptions, PaginatedSnippets,
  AppSettings, DEFAULT_SETTINGS, StorageStats, ImportResult, ExtensionResponse
} from '../types';

const SNIPPETS_KEY = 'codesnap_snippets';
const SETTINGS_KEY = 'codesnap_settings';

/** Generate a v4 UUID */
export function generateId(): string {
  return crypto.randomUUID();
}

/** Count non-empty lines in code */
export function countLines(code: string): number {
  return code.split('\n').length;
}

/** Count characters */
export function countChars(code: string): number {
  return code.length;
}

/**
 * Storage Manager — CRUD operations for snippets and settings
 */
export class StorageManager {
  /** Get all snippets from storage */
  static async getAllSnippets(): Promise<Snippet[]> {
    try {
      const data = await chrome.storage.local.get(SNIPPETS_KEY);
      return (data[SNIPPETS_KEY] as Snippet[]) || [];
    } catch (error) {
      console.error('[CodeSnap] Error getting snippets:', error);
      return [];
    }
  }

  /** Save all snippets to storage */
  private static async saveAllSnippets(snippets: Snippet[]): Promise<void> {
    await chrome.storage.local.set({ [SNIPPETS_KEY]: snippets });
  }

  /** Get a single snippet by ID */
  static async getSnippet(id: string): Promise<Snippet | null> {
    const snippets = await this.getAllSnippets();
    return snippets.find(s => s.id === id) || null;
  }

  /** Create a new snippet */
  static async createSnippet(input: SnippetInput): Promise<Snippet> {
    const now = new Date().toISOString();
    const snippet: Snippet = {
      ...input,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
      charCount: countChars(input.code),
      lineCount: countLines(input.code),
    };
    const snippets = await this.getAllSnippets();
    snippets.push(snippet);
    await this.saveAllSnippets(snippets);
    return snippet;
  }

  /** Update an existing snippet */
  static async updateSnippet(id: string, updates: Partial<SnippetInput>): Promise<Snippet | null> {
    const snippets = await this.getAllSnippets();
    const idx = snippets.findIndex(s => s.id === id);
    if (idx === -1) return null;

    const existing = snippets[idx];
    const updated: Snippet = {
      ...existing,
      ...updates,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
      charCount: updates.code ? countChars(updates.code) : existing.charCount,
      lineCount: updates.code ? countLines(updates.code) : existing.lineCount,
    };
    snippets[idx] = updated;
    await this.saveAllSnippets(snippets);
    return updated;
  }

  /** Delete a snippet by ID */
  static async deleteSnippet(id: string): Promise<boolean> {
    const snippets = await this.getAllSnippets();
    const filtered = snippets.filter(s => s.id !== id);
    if (filtered.length === snippets.length) return false;
    await this.saveAllSnippets(filtered);
    return true;
  }

  /** Delete multiple snippets by IDs */
  static async deleteMultiple(ids: string[]): Promise<number> {
    const snippets = await this.getAllSnippets();
    const idSet = new Set(ids);
    const filtered = snippets.filter(s => !idSet.has(s.id));
    const deleted = snippets.length - filtered.length;
    await this.saveAllSnippets(filtered);
    return deleted;
  }

  /** Toggle favorite status */
  static async toggleFavorite(id: string): Promise<Snippet | null> {
    const snippets = await this.getAllSnippets();
    const snippet = snippets.find(s => s.id === id);
    if (!snippet) return null;
    snippet.isFavorite = !snippet.isFavorite;
    snippet.updatedAt = new Date().toISOString();
    await this.saveAllSnippets(snippets);
    return snippet;
  }

  /** Duplicate an existing snippet */
  static async duplicateSnippet(id: string): Promise<Snippet | null> {
    const snippet = await this.getSnippet(id);
    if (!snippet) return null;
    const input: SnippetInput = {
      title: `${snippet.title} (copy)`,
      code: snippet.code,
      language: snippet.language,
      description: snippet.description,
      tags: [...snippet.tags],
      sourceUrl: snippet.sourceUrl,
      sourceTitle: snippet.sourceTitle,
      isFavorite: false,
    };
    return this.createSnippet(input);
  }

  /** Search and filter snippets with pagination */
  static async searchSnippets(
    filter: SnippetFilter = {},
    sort: SortOptions = { field: 'updatedAt', direction: 'desc' },
    page = 1,
    pageSize = 20
  ): Promise<PaginatedSnippets> {
    let snippets = await this.getAllSnippets();

    // Apply filters
    if (filter.query) {
      const q = filter.query.toLowerCase();
      snippets = snippets.filter(s =>
        s.title.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    if (filter.languages && filter.languages.length > 0) {
      const langSet = new Set(filter.languages);
      snippets = snippets.filter(s => langSet.has(s.language));
    }

    if (filter.tags && filter.tags.length > 0) {
      const tagSet = new Set(filter.tags.map(t => t.toLowerCase()));
      snippets = snippets.filter(s =>
        s.tags.some(t => tagSet.has(t.toLowerCase()))
      );
    }

    if (filter.favoritesOnly) {
      snippets = snippets.filter(s => s.isFavorite);
    }

    if (filter.sourceUrl) {
      const urlQ = filter.sourceUrl.toLowerCase();
      snippets = snippets.filter(s => s.sourceUrl.toLowerCase().includes(urlQ));
    }

    // Sort
    snippets.sort((a, b) => {
      let cmp = 0;
      const field = sort.field;
      if (field === 'title') {
        cmp = a.title.localeCompare(b.title);
      } else {
        cmp = a[field].localeCompare(b[field]);
      }
      return sort.direction === 'desc' ? -cmp : cmp;
    });

    const total = snippets.length;
    const totalPages = Math.ceil(total / pageSize);
    const start = (page - 1) * pageSize;
    const paginatedSnippets = snippets.slice(start, start + pageSize);

    return {
      snippets: paginatedSnippets,
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  /** Get all unique tags */
  static async getAllTags(): Promise<string[]> {
    const snippets = await this.getAllSnippets();
    const tagSet = new Set<string>();
    for (const s of snippets) {
      for (const t of s.tags) {
        tagSet.add(t);
      }
    }
    return Array.from(tagSet).sort();
  }

  /** Get storage statistics */
  static async getStats(): Promise<StorageStats> {
    const snippets = await this.getAllSnippets();
    const languages: Record<string, number> = {};
    const tagSet = new Set<string>();
    let favorites = 0;
    let oldest: string | null = null;
    let newest: string | null = null;

    for (const s of snippets) {
      languages[s.language] = (languages[s.language] || 0) + 1;
      s.tags.forEach(t => tagSet.add(t));
      if (s.isFavorite) favorites++;
      if (!oldest || s.createdAt < oldest) oldest = s.createdAt;
      if (!newest || s.createdAt > newest) newest = s.createdAt;
    }

    const storageUsed = await chrome.storage.local.getBytesInUse(SNIPPETS_KEY);

    return {
      totalSnippets: snippets.length,
      totalTags: tagSet.size,
      totalFavorites: favorites,
      languages,
      storageBytesUsed: storageUsed,
      oldestSnippet: oldest,
      newestSnippet: newest,
    };
  }

  /** Get app settings */
  static async getSettings(): Promise<AppSettings> {
    try {
      const data = await chrome.storage.local.get(SETTINGS_KEY);
      return { ...DEFAULT_SETTINGS, ...(data[SETTINGS_KEY] as Partial<AppSettings>) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  /** Save app settings */
  static async saveSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
    const current = await this.getSettings();
    const updated = { ...current, ...settings };
    await chrome.storage.local.set({ [SETTINGS_KEY]: updated });
    return updated;
  }

  /** Export snippets as JSON string */
  static async exportAsJson(snippets?: Snippet[]): Promise<string> {
    const data = snippets || await this.getAllSnippets();
    return JSON.stringify({ version: '1.0', exportedAt: new Date().toISOString(), snippets: data }, null, 2);
  }

  /** Export as Markdown */
  static async exportAsMarkdown(snippets?: Snippet[]): Promise<string> {
    const data = snippets || await this.getAllSnippets();
    const lines: string[] = ['# CodeSnaps — Exported Snippets\n'];
    lines.push(`*Exported on ${new Date().toLocaleString()}*\n`);
    for (const s of data) {
      lines.push(`## ${s.title}\n`);
      lines.push(`- **Language:** ${s.language}`);
      lines.push(`- **Tags:** ${s.tags.join(', ') || 'none'}`);
      lines.push(`- **Source:** [${s.sourceTitle}](${s.sourceUrl})`);
      lines.push(`- **Captured:** ${new Date(s.createdAt).toLocaleString()}\n`);
      if (s.description) lines.push(`${s.description}\n`);
      lines.push(`\`\`\`${s.language}`);
      lines.push(s.code);
      lines.push(`\`\`\`\n`);
    }
    return lines.join('\n');
  }

  /** Export as HTML with syntax highlighting */
  static async exportAsHtml(snippets?: Snippet[]): Promise<string> {
    const data = snippets || await this.getAllSnippets();
    const escaped = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const lines: string[] = [
      '<!DOCTYPE html>', '<html><head><meta charset="utf-8">',
      '<title>CodeSnap Export</title>',
      '<style>body{font-family:monospace;padding:20px;background:#1a1b2e;color:#e2e8f0}',
      '.snippet{margin-bottom:30px;border:1px solid #374151;border-radius:8px;padding:16px}',
      '.meta{color:#94a3b8;font-size:0.9em;margin-bottom:8px}',
      'pre{background:#242538;padding:16px;border-radius:6px;overflow-x:auto}',
      'code{font-family:"JetBrains Mono",monospace;font-size:13px}',
      '.tag{background:#7c3aed33;padding:2px 8px;border-radius:12px;font-size:0.8em}',
      'h1{color:#7c3aed}h2{color:#a78bfa}</style>',
      '</head><body>',
      `<h>CodeSnap — ${data.length} snippets</h1>`,
      `<p>Exported: ${new Date().toLocaleString()}</p>`,
    ];
    for (const s of data) {
      lines.push(`<div class="snippet"><h2>${escaped(s.title)}</h2>`);
      lines.push(`<div class="meta">${s.language} | ${s.tags.map(t => `<span class="tag">${escaped(t)}</span>`).join(' ')} | ${new Date(s.createdAt).toLocaleDateString()}</div>`);
      lines.push(`<pre><code>${escaped(s.code)}</code></pre></div>`);
    }
    lines.push('</body></html>');
    return lines.join('\n');
  }

  /** Import snippets from JSON */
  static async importFromJson(jsonStr: string): Promise<ImportResult> {
    const result: ImportResult = { imported: 0, skipped: 0, errors: [] };
    try {
      const parsed = JSON.parse(jsonStr);
      const incoming: Snippet[] = parsed.snippets || (Array.isArray(parsed) ? parsed : []);
      const existing = await this.getAllSnippets();
      const existingCodes = new Set(existing.map(s => s.code));

      for (const s of incoming) {
        if (!s.title || !s.code) {
          result.errors.push(`Skipped snippet with missing title or code`);
          continue;
        }
        if (existingCodes.has(s.code)) {
          result.skipped++;
          continue;
        }
        await this.createSnippet({
          title: s.title || 'Untitled',
          code: s.code,
          language: (s.language as any) || 'plaintext',
          description: s.description || '',
          tags: Array.isArray(s.tags) ? s.tags : [],
          sourceUrl: s.sourceUrl || '',
          sourceTitle: s.sourceTitle || '',
          isFavorite: !!s.isFavorite,
        });
        result.imported++;
      }
    } catch (error) {
      result.errors.push(`Parse error: ${error instanceof Error ? error.message : String(error)}`);
    }
    return result;
  }

  /** Check for duplicate code */
  static async isDuplicate(code: string): Promise<boolean> {
    const snippets = await this.getAllSnippets();
    return snippets.some(s => s.code === code);
  }
}
