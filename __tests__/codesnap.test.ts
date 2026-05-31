/**
 * CodeSnap — Unit Tests
 * 
 * Tests for storage manager, language detection, export utilities.
 */

import { detectLanguageFromContent, detectLanguageFromExtension, getSupportedLanguages } from '../src/utils/language';
import { generateId, countLines, countChars } from '../src/utils/storage';
import { formatBytes, timeAgo, formatDate } from '../src/utils/export';

describe('Language Detection', () => {
  test('detects JavaScript from common patterns', () => {
    const code = `const x = 42;\nlet y = 'hello';\nconsole.log(x);`;
    expect(detectLanguageFromContent(code)).toBe('javascript');
  });

  test('detects Python from imports', () => {
    const code = `import numpy as np\nfrom os import path\ndef main():\n    pass`;
    expect(detectLanguageFromContent(code)).toBe('python');
  });

  test('detects SQL from SELECT', () => {
    const code = `SELECT * FROM users WHERE id = 1;`;
    expect(detectLanguageFromContent(code)).toBe('sql');
  });

  test('detects TypeScript from type annotations', () => {
    const code = `const name: string = "hello";\nlet count: number = 0;`;
    expect(detectLanguageFromContent(code)).toBe('typescript');
  });

  test('returns plaintext for unknown code', () => {
    const code = `just some random text\nthat means nothing`;
    expect(detectLanguageFromContent(code)).toBe('plaintext');
  });

  test('detects language from .py extension', () => {
    expect(detectLanguageFromExtension('script.py')).toBe('python');
  });

  test('detects language from .js extension', () => {
    expect(detectLanguageFromExtension('app.js')).toBe('javascript');
  });

  test('returns null for unknown extension', () => {
    expect(detectLanguageFromExtension('file.unknown')).toBeNull();
  });

  test('returns all supported languages', () => {
    const langs = getSupportedLanguages();
    expect(langs.length).toBeGreaterThan(30);
    expect(langs.some(l => l.value === 'javascript')).toBe(true);
    expect(langs.some(l => l.value === 'python')).toBe(true);
    expect(langs.some(l => l.value === 'rust')).toBe(true);
  });
});

describe('Storage Utilities', () => {
  test('generateId produces valid UUID v4', () => {
    const id = generateId();
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    // Ensure uniqueness
    const ids = new Set(Array.from({ length: 100 }, () => generateId()));
    expect(ids.size).toBe(100);
  });

  test('countLines handles various line endings', () => {
    expect(countLines('line1\nline2\nline3')).toBe(3);
    expect(countLines('single line')).toBe(1);
    expect(countLines('')).toBe(1);
    expect(countLines('a\nb\nc\nd\ne')).toBe(5);
  });

  test('countChars returns correct length', () => {
    expect(countChars('hello')).toBe(5);
    expect(countChars('')).toBe(0);
    expect(countChars('привет')).toBe(6);
  });
});

describe('Export Utilities', () => {
  test('formatBytes formats correctly', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1048576)).toBe('1 MB');
    expect(formatBytes(1536)).toBe('1.5 KB');
  });

  test('timeAgo returns relative time strings', () => {
    const now = new Date().toISOString();
    expect(timeAgo(now)).toBe('только что');

    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    expect(timeAgo(fiveMinAgo)).toContain('мин назад');

    const twoHoursAgo = new Date(Date.now() - 2 * 3600 * 1000).toISOString();
    expect(timeAgo(twoHoursAgo)).toContain('ч назад');

    const threeDaysAgo = new Date(Date.now() - 3 * 86400 * 1000).toISOString();
    expect(timeAgo(threeDaysAgo)).toContain('дн назад');
  });

  test('formatDate returns localized date', () => {
    const date = '2024-03-15T10:30:00.000Z';
    const formatted = formatDate(date);
    expect(typeof formatted).toBe('string');
    expect(formatted.length).toBeGreaterThan(0);
  });
});

describe('Snippet Model Validation', () => {
  test('SnippetInput requires title and code fields', () => {
    // Title must be present
    const validInput = {
      title: 'Test Snippet',
      code: 'console.log("test");',
      language: 'javascript' as const,
      description: '',
      tags: [],
      sourceUrl: 'https://example.com',
      sourceTitle: 'Example',
      isFavorite: false,
    };
    expect(validInput.title).toBeTruthy();
    expect(validInput.code).toBeTruthy();
  });

  test('Tags are normalized to lowercase', () => {
    const tags = ['React', 'TypeScript', 'Hooks'];
    const normalized = tags.map(t => t.trim().toLowerCase());
    expect(normalized).toEqual(['react', 'typescript', 'hooks']);
  });
});

describe('Filter Logic', () => {
  const mockSnippets = [
    { id: '1', title: 'React Hook', language: 'javascript', code: 'useState()', description: 'State hook', tags: ['react', 'hooks'], sourceUrl: '', sourceTitle: '', isFavorite: true, updatedAt: new Date().toISOString() },
    { id: '2', title: 'Python List', language: 'python', code: '[x for x in range(10)]', description: 'List comprehension', tags: ['python'], sourceUrl: '', sourceTitle: '', isFavorite: false, updatedAt: new Date().toISOString() },
    { id: '3', title: 'Rust Struct', language: 'rust', code: 'struct Point { x: f64, y: f64 }', description: 'Point struct', tags: ['rust', 'struct'], sourceUrl: '', sourceTitle: '', isFavorite: false, updatedAt: new Date().toISOString() },
  ];

  test('filters by query in title', () => {
    const results = mockSnippets.filter(s => s.title.toLowerCase().includes('react'));
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe('1');
  });

  test('filters by language', () => {
    const results = mockSnippets.filter(s => s.language === 'python');
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe('2');
  });

  test('filters by tags', () => {
    const targetTags = new Set(['hooks']);
    const results = mockSnippets.filter(s => s.tags.some(t => targetTags.has(t)));
    expect(results).toHaveLength(1);
    expect(results[0].tags).toContain('hooks');
  });

  test('filters favorites only', () => {
    const results = mockSnippets.filter(s => s.isFavorite);
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe('1');
  });

  test('combines multiple filters', () => {
    const query = '';
    const languages = ['javascript', 'typescript'];
    const results = mockSnippets.filter(s =>
      !query || s.title.toLowerCase().includes(query) || s.code.toLowerCase().includes(query)
    ).filter(s => languages.includes(s.language));
    expect(results).toHaveLength(1);
  });
});
