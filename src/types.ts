/**
 * CodeSnap — Core Types and Interfaces
 * 
 * Defines the data model for snippets, storage schema,
 * and Chrome extension message types.
 */

/** Supported programming languages for syntax highlighting */
export type Language =
  | 'javascript' | 'typescript' | 'python' | 'java' | 'csharp'
  | 'cpp' | 'c' | 'go' | 'rust' | 'ruby' | 'php' | 'swift'
  | 'kotlin' | 'sql' | 'html' | 'css' | 'scss' | 'json'
  | 'yaml' | 'xml' | 'markdown' | 'bash' | 'powershell'
  | 'dockerfile' | 'graphql' | 'regex' | 'vim' | 'lua'
  | 'perl' | 'r' | 'scala' | 'dart' | 'elixir' | 'clojure'
  | 'haskell' | 'erlang' | 'julia' | 'ocaml' | 'scheme'
  | 'plaintext';

/** Export format options */
export type ExportFormat = 'json' | 'markdown' | 'html' | 'csv' | 'txt';

/** Sort field options */
export type SortField = 'createdAt' | 'updatedAt' | 'title' | 'language';

/** Sort direction */
export type SortDirection = 'asc' | 'desc';

/** A single code snippet */
export interface Snippet {
  /** Unique identifier (UUID v4) */
  id: string;
  /** Snippet title */
  title: string;
  /** The actual code content */
  code: string;
  /** Programming language for syntax highlighting */
  language: Language;
  /** Optional description */
  description: string;
  /** Tags for categorization */
  tags: string[];
  /** Source URL where the snippet was captured from */
  sourceUrl: string;
  /** Source page title */
  sourceTitle: string;
  /** ISO 8601 creation timestamp */
  createdAt: string;
  /** ISO 8601 last updated timestamp */
  updatedAt: string;
  /** Whether the snippet is favorited */
  isFavorite: boolean;
  /** Character count of the code */
  charCount: number;
  /** Line count of the code */
  lineCount: number;
}

/** Snippet input for creation (auto-generated fields omitted) */
export type SnippetInput = Omit<Snippet, 'id' | 'createdAt' | 'updatedAt' | 'charCount' | 'lineCount'>;

/** Filter criteria for searching snippets */
export interface SnippetFilter {
  /** Search in title, code, and description */
  query?: string;
  /** Filter by specific languages */
  languages?: Language[];
  /** Filter by tags (any match) */
  tags?: string[];
  /** Filter by favorite status */
  favoritesOnly?: boolean;
  /** Source URL substring match */
  sourceUrl?: string;
}

/** Sort options */
export interface SortOptions {
  field: SortField;
  direction: SortDirection;
}

/** Paginated response */
export interface PaginatedSnippets {
  snippets: Snippet[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** Application settings */
export interface AppSettings {
  /** Default capture language */
  defaultLanguage: Language;
  /** Theme preference */
  theme: 'dark' | 'light';
  /** Maximum auto-capture length (chars) */
  maxCaptureLength: number;
  /** Auto-capture on text selection */
  autoCapture: boolean;
  /** Duplicate handling: 'allow' | 'skip' | 'update' */
  duplicateHandling: 'allow' | 'skip' | 'update';
  /** Default export format */
  defaultExportFormat: ExportFormat;
  /** Show line numbers */
  showLineNumbers: boolean;
  /** Font size for code display */
  fontSize: number;
  /** Font family */
  fontFamily: string;
  /** Word wrap */
  wordWrap: boolean;
}

/** Default settings values */
export const DEFAULT_SETTINGS: AppSettings = {
  defaultLanguage: 'javascript',
  theme: 'dark',
  maxCaptureLength: 50000,
  autoCapture: false,
  duplicateHandling: 'allow',
  defaultExportFormat: 'json',
  showLineNumbers: true,
  fontSize: 14,
  fontFamily: 'JetBrains Mono, Fira Code, monospace',
  wordWrap: false,
};

/** Chrome extension message types */
export type MessageType =
  | 'CAPTURE_SELECTION'
  | 'GET_ALL_SNIPPETS'
  | 'GET_SNIPPET'
  | 'SAVE_SNIPPET'
  | 'UPDATE_SNIPPET'
  | 'DELETE_SNIPPET'
  | 'SEARCH_SNIPPETS'
  | 'GET_SETTINGS'
  | 'SAVE_SETTINGS'
  | 'EXPORT_SNIPPETS'
  | 'IMPORT_SNIPPETS'
  | 'GET_STATS'
  | 'TOGGLE_FAVORITE'
  | 'GET_ALL_TAGS'
  | 'DELETE_MULTIPLE'
  | 'DUPLICATE_SNIPPET';

/** Generic Chrome extension message */
export interface ExtensionMessage {
  type: MessageType;
  payload?: unknown;
}

/** Chrome extension response */
export interface ExtensionResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/** Storage statistics */
export interface StorageStats {
  totalSnippets: number;
  totalTags: number;
  totalFavorites: number;
  languages: Record<string, number>;
  storageBytesUsed: number;
  oldestSnippet: string | null;
  newestSnippet: string | null;
}

/** Import result */
export interface ImportResult {
  imported: number;
  skipped: number;
  errors: string[];
}
