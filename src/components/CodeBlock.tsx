/**
 * CodeSnap — Code Block Component
 * 
 * Renders syntax-highlighted code using PrismJS with line numbers,
 * dark theme styling, and proper overflow handling.
 */

import React, { useMemo } from 'react';
import { Language } from '../types';

interface Props {
  code: string;
  language: Language;
  maxHeight?: number;
  showLineNumbers?: boolean;
}

/** Map our Language type to Prism language identifiers */
const PRISM_LANG_MAP: Record<string, string> = {
  javascript: 'javascript',
  typescript: 'typescript',
  python: 'python',
  java: 'java',
  csharp: 'csharp',
  cpp: 'cpp',
  c: 'clike',
  go: 'go',
  rust: 'rust',
  ruby: 'ruby',
  php: 'php',
  swift: 'swift',
  kotlin: 'kotlin',
  sql: 'sql',
  html: 'markup',
  css: 'css',
  scss: 'css',
  json: 'json',
  yaml: 'yaml',
  xml: 'markup',
  markdown: 'markdown',
  bash: 'bash',
  powershell: 'powershell',
  dockerfile: 'dockerfile',
  graphql: 'graphql',
  regex: 'regex',
  vim: 'vim',
  lua: 'lua',
  perl: 'perl',
  r: 'r',
  scala: 'scala',
  dart: 'dart',
  elixir: 'elixir',
  clojure: 'clojure',
  haskell: 'haskell',
  erlang: 'erlang',
  julia: 'julia',
  ocaml: 'ocaml',
  scheme: 'scheme',
  plaintext: 'plaintext',
};

export function CodeBlock({ code, language, maxHeight = 400, showLineNumbers = true }: Props) {
  const lines = useMemo(() => code.split('\n'), [code]);
  const prismLang = PRISM_LANG_MAP[language] || 'plaintext';

  return (
    <div className="relative overflow-hidden" style={{ background: '#1e1e2e' }}>
      <div className="overflow-x-auto" style={{ maxHeight: `${maxHeight}px`, overflowY: 'auto' }}>
        <div className="flex min-w-0">
          {/* Line numbers */}
          {showLineNumbers && (
            <div
              className="flex-shrink-0 py-3 text-right select-none font-mono text-xs leading-relaxed px-3"
              style={{ color: '#4a4a6a', borderRight: '1px solid #2a2a4a' }}
            >
              {lines.map((_, i) => (
                <div key={i} className="px-1">{i + 1}</div>
              ))}
            </div>
          )}
          {/* Code content with syntax highlighting */}
          <pre className="flex-1 m-0 p-3 overflow-x-auto font-mono text-xs leading-relaxed">
            <code
              className={`language-${prismLang}`}
              dangerouslySetInnerHTML={{ __html: highlightCode(code, prismLang) }}
            />
          </pre>
        </div>
      </div>
    </div>
  );
}

/** Inline syntax highlighter — simple but effective tokenizer */
function highlightCode(code: string, lang: string): string {
  // Escape HTML first
  let escaped = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Apply language-specific highlighting
  switch (lang) {
    case 'javascript':
    case 'typescript':
      escaped = highlightJsTs(escaped, lang === 'typescript');
      break;
    case 'python':
      escaped = highlightPython(escaped);
      break;
    case 'markup':
      escaped = highlightMarkup(escaped);
      break;
    case 'css':
      escaped = highlightCss(escaped);
      break;
    case 'json':
      escaped = highlightJson(escaped);
      break;
    case 'sql':
      escaped = highlightSql(escaped);
      break;
    case 'bash':
      escaped = highlightBash(escaped);
      break;
    default:
      // Generic keyword highlighting
      escaped = highlightGeneric(escaped);
      break;
  }

  return escaped;
}

/** JavaScript/TypeScript highlighter */
function highlightJsTs(code: string, isTs: boolean): string {
  // Strings
  code = code.replace(/(&quot;[^&]*?&quot;|&#x27;[^&]*?&#x27;|`[^`]*?`|"[^"]*?"|'[^']*?')/g, '<span style="color:#a6e3a1">$1</span>');
  // Comments
  code = code.replace(/(\/\/.*$|\/\*[\s\S]*?\*\/)/gm, '<span style="color:#6c7086;font-style:italic">$1</span>');
  // Keywords
  const jsKeywords = /\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|this|class|extends|import|export|default|from|async|await|try|catch|finally|throw|typeof|instanceof|in|of|delete|void|null|undefined|true|false)\b/g;
  code = code.replace(jsKeywords, '<span style="color:#cba6f7">$1</span>');
  // Types (TypeScript)
  if (isTs) {
    const tsKeywords = /\b(interface|type|enum|implements|abstract|as|is|keyof|readonly|never|unknown|any|string|number|boolean|void)\b/g;
    code = code.replace(tsKeywords, '<span style="color:#89b4fa">$1</span>');
  }
  // Numbers
  code = code.replace(/\b(\d+\.?\d*(?:e[+-]?\d+)?)\b/g, '<span style="color:#fab387">$1</span>');
  // Function calls
  code = code.replace(/\b([a-zA-Z_]\w*)\s*\(/g, '<span style="color:#89dceb">$1</span>(');
  return code;
}

/** Python highlighter */
function highlightPython(code: string): string {
  code = code.replace(/(&quot;[^&]*?&quot;|&#x27;[^&]*?&#x27;|"""[\s\S]*?"""|'''[\s\S]*?'''|f"[^"]*?"|f'[^']*?')/g, '<span style="color:#a6e3a1">$1</span>');
  code = code.replace(/(#.*$)/gm, '<span style="color:#6c7086;font-style:italic">$1</span>');
  const pyKeywords = /\b(def|class|if|elif|else|for|while|return|import|from|as|try|except|finally|with|lambda|yield|raise|pass|break|continue|in|not|and|or|is|None|True|False|self|print|len|range|str|int|float|list|dict|set|tuple)\b/g;
  code = code.replace(pyKeywords, '<span style="color:#cba6f7">$1</span>');
  code = code.replace(/\b(\d+\.?\d*)\b/g, '<span style="color:#fab387">$1</span>');
  code = code.replace(/(@[\w.]+)/g, '<span style="color:#f9e2af">$1</span>');
  return code;
}

/** HTML/XML highlighter */
function highlightMarkup(code: string): string {
  code = code.replace(/(&lt;\/?[\w-]+)/g, '<span style="color:#f38ba8">$1</span>');
  code = code.replace(/(&gt;)/g, '<span style="color:#f38ba8">$1</span>');
  code = code.replace(/([\w-]+)(=)/g, '<span style="color:#f9e2af">$1</span>$2');
  code = code.replace(/(&quot;[^&]*&quot;|&#x27;[^&]*&#x27;)/g, '<span style="color:#a6e3a1">$1</span>');
  code = code.replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span style="color:#6c7086;font-style:italic">$1</span>');
  return code;
}

/** CSS highlighter */
function highlightCss(code: string): string {
  code.replace(/\/\*[\s\S]*?\*\//g, '<span style="color:#6c7086;font-style:italic">$&</span>');
  // Hex colors
  code = code.replace(/(#[0-9a-fA-F]{3,8})\b/g, '<span style="color:#fab387">$1</span>');
  // Properties
  code = code.replace(/([\w-]+)(\s*:)/g, '<span style="color:#89dceb">$1</span>$2');
  // Values
  code = code.replace(/:\s*([^;{}]+)/g, ': <span style="color:#a6e3a1">$1</span>');
  // Selectors
  code = code.replace(/^(\s*[\w.#*[\]=":-]+)(\s*{)/gm, '<span style="color:#f38ba8">$1</span>$2');
  return code;
}

/** JSON highlighter */
function highlightJson(code: string): string {
  code = code.replace(/(&quot;[^&]+?&quot;)(\s*:)/g, '<span style="color:#f9e2af">$1</span>$2');
  code = code.replace(/:\s*(&quot;[^&]*?&quot;)/g, ': <span style="color:#a6e3a1">$1</span>');
  code = code.replace(/:\s*(\d+\.?\d*)/g, ': <span style="color:#fab387">$1</span>');
  code = code.replace(/:\s*(true|false|null)/g, ': <span style="color:#cba6f7">$1</span>');
  return code;
}

/** SQL highlighter */
function highlightSql(code: string): string {
  const sqlKeywords = /\b(SELECT|FROM|WHERE|INSERT|UPDATE|DELETE|CREATE|DROP|ALTER|TABLE|INDEX|VIEW|JOIN|LEFT|RIGHT|INNER|OUTER|ON|GROUP|BY|ORDER|HAVING|LIMIT|OFFSET|AS|AND|OR|NOT|IN|EXISTS|BETWEEN|LIKE|IS|NULL|SET|VALUES|INTO|PRIMARY|KEY|FOREIGN|REFERENCES|CONSTRAINT|DEFAULT|AUTO_INCREMENT|UNIQUE|ASC|DESC|DISTINCT|COUNT|SUM|AVG|MIN|MAX|UNION|ALL|CASE|WHEN|THEN|ELSE|END|IF|BETWEEN|CASCADE|NULLS|FIRST|LAST)\b/gi;
  code = code.replace(sqlKeywords, '<span style="color:#cba6f7">$1</span>');
  code = code.replace(/('(?:[^']|'')*')/g, '<span style="color:#a6e3a1">$1</span>');
  code = code.replace(/(--.*$|\/\*[\s\S]*?\*\/)/gm, '<span style="color:#6c7086;font-style:italic">$1</span>');
  code = code.replace(/\b(\d+\.?\d*)\b/g, '<span style="color:#fab387">$1</span>');
  return code;
}

/** Bash highlighter */
function highlightBash(code: string): string {
  code = code.replace(/(#.*$)/gm, '<span style="color:#6c7086;font-style:italic">$1</span>');
  code = code.replace(/(&quot;[^&]*?&quot;|&#x27;[^&]*?&#x27;|"[^"]*?"|'[^']*?')/g, '<span style="color:#a6e3a1">$1</span>');
  const bashKeywords = /\b(if|then|else|elif|fi|for|while|do|done|case|esac|in|function|return|exit|shift|source|export|alias|echo|read|cd|ls|mkdir|rm|cp|mv|cat|grep|find|sed|awk|curl|wget|git|npm|pip|python|node|docker)\b/g;
  code = code.replace(bashKeywords, '<span style="color:#cba6f7">$1</span>');
  code = code.replace(/(\$\{?\w+\}?)/g, '<span style="color:#fab387">$1</span>');
  return code;
}

/** Generic keyword highlighter */
function highlightGeneric(code: string): string {
  code = code.replace(/(&quot;[^&]*?&quot;|&#x27;[^&]*?&#x27;|"[^"]*?"|'[^']*?')/g, '<span style="color:#a6e3a1">$1</span>');
  code = code.replace(/(\/\/.*$|#.*$|\/\*[\s\S]*?\*\/)/gm, '<span style="color:#6c7086;font-style:italic">$1</span>');
  code = code.replace(/\b(\d+\.?\d*)\b/g, '<span style="color:#fab387">$1</span>');
  return code;
}
