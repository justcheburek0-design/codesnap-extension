/**
 * CodeSnap — Language Detection & Utilities
 * 
 * Auto-detects programming language from code content and file extensions.
 */

import { Language } from '../types';

/** Map file extensions to languages */
const EXTENSION_MAP: Record<string, Language> = {
  '.js': 'javascript', '.jsx': 'javascript', '.mjs': 'javascript', '.cjs': 'javascript',
  '.ts': 'typescript', '.tsx': 'typescript',
  '.py': 'python', '.pyw': 'python',
  '.java': 'java',
  '.cs': 'csharp',
  '.cpp': 'cpp', '.cc': 'cpp', '.cxx': 'cpp', '.hpp': 'cpp',
  '.c': 'c', '.h': 'c',
  '.go': 'go',
  '.rs': 'rust',
  '.rb': 'ruby',
  '.php': 'php',
  '.swift': 'swift',
  '.kt': 'kotlin', '.kts': 'kotlin',
  '.sql': 'sql',
  '.html': 'html', '.htm': 'html',
  '.css': 'css', '.scss': 'scss', '.sass': 'css', '.less': 'css',
  '.json': 'json',
  '.yaml': 'yaml', '.yml': 'yaml',
  '.xml': 'xml',
  '.md': 'markdown',
  '.sh': 'bash', '.bash': 'bash', '.zsh': 'bash',
  '.ps1': 'powershell',
  '.dockerfile': 'dockerfile',
  '.graphql': 'graphql', '.gql': 'graphql',
  '.vim': 'vim',
  '.lua': 'lua',
  '.pl': 'perl', '.pm': 'perl',
  '.r': 'r', '.R': 'r',
  '.scala': 'scala',
  '.dart': 'dart',
  '.ex': 'elixir', '.exs': 'elixir',
  '.clj': 'clojure',
  '.hs': 'haskell',
  '.erl': 'erlang',
  '.jl': 'julia',
  '.ml': 'ocaml',
  '.scm': 'scheme',
};

/** Get language from file extension */
export function detectLanguageFromExtension(filename: string): Language | null {
  const ext = filename.toLowerCase();
  // Check full filename first (e.g., Dockerfile)
  if (EXTENSION_MAP[ext]) return EXTENSION_MAP[ext];
  // Check dotted extension
  const lastDot = ext.lastIndexOf('.');
  if (lastDot !== -1) {
    const dotted = ext.slice(lastDot);
    if (EXTENSION_MAP[dotted]) return EXTENSION_MAP[dotted];
  }
  return null;
}

/** Patterns for heuristic language detection from code content */
interface LanguagePattern {
  language: Language;
  weight: number;
  patterns: RegExp[];
}

const LANGUAGE_PATTERNS: LanguagePattern[] = [
  {
    language: 'python',
    weight: 0,
    patterns: [
      /^import\s+\w+/m, /^from\s+\w+\s+import/m, /^def\s+\w+\s*\(/m,
      /^class\s+\w+.*:/m, /^if\s+__name__\s*==\s*['"]__main__['"]/m,
      /^\s*@\w+/m, /\blambda\s+/m, /\bself\b/m,
    ],
  },
  {
    language: 'javascript',
    weight: 0,
    patterns: [
      /\bconst\s+\w+\s*=/m, /\blet\s+\w+\s*=/m, /\bvar\s+\w+\s*=/m,
      /=>\s*{?/m, /\bdocument\./m, /\bwindow\./m,
      /console\.(log|error|warn)/m, /\bimport\s+.*\bfrom\s+/m,
      /require\s*\(/m, /module\.exports/m,
    ],
  },
  {
    language: 'typescript',
    weight: 0,
    patterns: [
      /:\s*(string|number|boolean|any|void|never|unknown)\b/m,
      /\binterface\s+\w+/m, /\btype\s+\w+\s*=/m,
      /<\w+>/m, /\bas\s+\w+/m,
    ],
  },
  {
    language: 'html',
    weight: 0,
    patterns: [
      /<!DOCTYPE\s+html>/i, /<html[\s>]/i, /<\/\w+>/m,
      /<\w+\s+\w+=/m, /<\/\w+>/m,
    ],
  },
  {
    language: 'css',
    weight: 0,
    patterns: [
      /[\w-]+\s*:\s*[\w#-]+;/m, /@media\s+/m, /@import\s+/m,
      /#[0-9a-f]{3,6}\b/i, /\.(margin|padding|color|background|font)-/m,
    ],
  },
  {
    language: 'json',
    weight: 0,
    patterns: [
      /^\s*{\s*"[\w]+"\s*:/m, /^\s*\[\s*{/m,
    ],
  },
  {
    language: 'sql',
    weight: 0,
    patterns: [
      /^SELECT\s+/im, /^INSERT\s+INTO\s+/im, /^CREATE\s+TABLE\s+/im,
      /^UPDATE\s+\w+\s+SET\s+/im, /^DELETE\s+FROM\s+/im,
      /WHERE\s+\w+\s*=/im,
    ],
  },
  {
    language: 'bash',
    weight: 0,
    patterns: [
      /^#!/m, /\becho\s+/m, /\bif\s+\[/m, /\bfi\b/m,
      /\bthen\b/m, /\bfor\s+\w+\s+in\b/m,
      /\$\{?\w+\}?/m,
    ],
  },
  {
    language: 'java',
    weight: 0,
    patterns: [
      /public\s+static\s+void\s+main/m, /public\s+class\s+\w+/m,
      /System\.out\.print/m, /private\s+\w+\s+\w+/m,
    ],
  },
  {
    language: 'go',
    weight: 0,
    patterns: [
      /package\s+\w+/m, /func\s+\w+\s*\(/m, /fmt\.Print/m,
      /import\s+\(/m, /var\s+\w+\s+\w+/m,
    ],
  },
  {
    language: 'rust',
    weight: 0,
    patterns: [
      /fn\s+\w+\s*\(/m, /let\s+mut\s+/m, /impl\s+\w+/m,
      /use\s+std::/m, /pub\s+fn/m, /->.*{/m,
    ],
  },
  {
    language: 'ruby',
    weight: 0,
    patterns: [
      /def\s+\w+/m, /end\b/m, /puts\s+/m, /class\s+\w+\s*<\s*\w+/m,
      /\battr_(reader|writer|accessor)\b/m,
    ],
  },
  {
    language: 'php',
    weight: 0,
    patterns: [
      /<\?php/m, /\$\w+\s*=/m, /function\s+\w+\s*\(/m,
      /echo\s+/m, /namespace\s+\w+/m,
    ],
  },
];

/** Detect language from code content using heuristic patterns */
export function detectLanguageFromContent(code: string): Language {
  const scores: Record<string, number> = {};

  for (const lp of LANGUAGE_PATTERNS) {
    let score = 0;
    for (const pattern of lp.patterns) {
      if (pattern.test(code)) {
        score += 2;
      }
    }
    if (score > 0) {
      scores[lp.language] = score;
    }
  }

  // Find language with highest score
  let bestLang: Language = 'plaintext';
  let bestScore = 0;
  for (const [lang, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score;
      bestLang = lang as Language;
    }
  }

  return bestLang;
}

/** Get all supported languages */
export function getSupportedLanguages(): { value: Language; label: string }[] {
  return [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'typescript', label: 'TypeScript' },
    { value: 'python', label: 'Python' },
    { value: 'java', label: 'Java' },
    { value: 'csharp', label: 'C#' },
    { value: 'cpp', label: 'C++' },
    { value: 'c', label: 'C' },
    { value: 'go', label: 'Go' },
    { value: 'rust', label: 'Rust' },
    { value: 'ruby', label: 'Ruby' },
    { value: 'php', label: 'PHP' },
    { value: 'swift', label: 'Swift' },
    { value: 'kotlin', label: 'Kotlin' },
    { value: 'sql', label: 'SQL' },
    { value: 'html', label: 'HTML' },
    { value: 'css', label: 'CSS' },
    { value: 'json', label: 'JSON' },
    { value: 'yaml', label: 'YAML' },
    { value: 'markdown', label: 'Markdown' },
    { value: 'bash', label: 'Bash' },
    { value: 'powershell', label: 'PowerShell' },
    { value: 'xml', label: 'XML' },
    { value: 'dockerfile', label: 'Dockerfile' },
    { value: 'graphql', label: 'GraphQL' },
    { value: 'regex', label: 'Regex' },
    { value: 'lua', label: 'Lua' },
    { value: 'perl', label: 'Perl' },
    { value: 'r', label: 'R' },
    { value: 'scala', label: 'Scala' },
    { value: 'dart', label: 'Dart' },
    { value: 'elixir', label: 'Elixir' },
    { value: 'clojure', label: 'Clojure' },
    { value: 'haskell', label: 'Haskell' },
    { value: 'erlang', label: 'Erlang' },
    { value: 'julia', label: 'Julia' },
    { value: 'plaintext', label: 'Plain Text' },
  ];
}
