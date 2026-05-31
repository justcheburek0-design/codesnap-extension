/**
 * CodeSnap — Background Service Worker
 * 
 * Manifest V3 service worker that handles:
 * - Context menu for capturing selected text
 * - Message passing between content scripts and popup
 * - Chrome storage operations
 */

import { StorageManager } from '../utils/storage';
import { detectLanguageFromContent } from '../utils/language';
import { ExtensionMessage, SnippetInput } from '../types';

/** Create context menu items on install */
chrome.runtime.onInstalled.addListener(() => {
  // Main context menu item for capturing selected code
  chrome.contextMenus.create({
    id: 'codesnap-capture',
    title: '📋 Сохранить как код (CodeSnap)',
    contexts: ['selection'],
  });

  // Sub-item: capture with specific languages
  chrome.contextMenus.create({
    id: 'codesnap-capture-js',
    parentId: 'codesnap-capture',
    title: 'JavaScript',
    contexts: ['selection'],
  });

  chrome.contextMenus.create({
    id: 'codesnap-capture-ts',
    parentId: 'codesnap-capture',
    title: 'TypeScript',
    contexts: ['selection'],
  });

  chrome.contextMenus.create({
    id: 'codesnap-capture-py',
    parentId: 'codesnap-capture',
    title: 'Python',
    contexts: ['selection'],
  });

  chrome.contextMenus.create({
    id: 'codesnap-capture-auto',
    parentId: 'codesnap-capture',
    title: 'Авто-определение',
    contexts: ['selection'],
  });

  console.log('[CodeSnap] Extension installed, context menus created');
});

/** Handle context menu clicks */
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!info.selectionText || !tab?.id) return;

  const selection = info.selectionText;
  let language = 'javascript';

  // Determine language from menu item
  switch (info.menuItemId) {
    case 'codesnap-capture-js':
      language = 'javascript';
      break;
    case 'codesnap-capture-ts':
      language = 'typescript';
      break;
    case 'codesnap-capture-py':
      language = 'python';
      break;
    case 'codesnap-capture-auto':
    default:
      language = detectLanguageFromContent(selection);
      break;
  }

  // Get the current page info
  const sourceUrl = tab.url || '';
  const sourceTitle = tab.title || '';

  // Create the snippet
  try {
    const snippet = await StorageManager.createSnippet({
      title: `Snippet from ${sourceTitle || 'webpage'}`,
      code: selection,
      language: language as any,
      description: `Captured from ${sourceUrl}`,
      tags: [],
      sourceUrl,
      sourceTitle,
      isFavorite: false,
    });

    // Notify the content script to show a toast
    if (tab.id) {
      chrome.tabs.sendMessage(tab.id, {
        type: 'CODESNAP_TOAST',
        payload: {
          message: `✓ Сниппет сохранен: "${snippet.title.slice(0, 40)}..."`,
          type: 'success',
        },
      }).catch(() => {
        // Content script not loaded — that's fine
      });
    }

    console.log(`[CodeSnap] Created snippet: ${snippet.id}`);
  } catch (error) {
    console.error('[CodeSnap] Error creating snippet:', error);
  }
});

/** Handle messages from popup and content scripts */
chrome.runtime.onMessage.addListener((message: ExtensionMessage, sender, sendResponse) => {
  handleMessage(message)
    .then(sendResponse)
    .catch(error => {
      console.error('[CodeSnap] Message handler error:', error);
      sendResponse({ success: false, error: error.message });
    });
  // Return true to indicate async response
  return true;
});

/** Route messages to appropriate handlers */
async function handleMessage(message: ExtensionMessage) {
  switch (message.type) {
    case 'GET_ALL_SNIPPETS': {
      const result = await StorageManager.searchSnippets();
      return { success: true, data: result };
    }

    case 'GET_SNIPPET': {
      const { id } = message.payload as { id: string };
      const snippet = await StorageManager.getSnippet(id);
      return { success: true, data: snippet };
    }

    case 'SAVE_SNIPPET': {
      const input = message.payload as SnippetInput;
      const snippet = await StorageManager.createSnippet(input);
      return { success: true, data: snippet };
    }

    case 'UPDATE_SNIPPET': {
      const { id, ...updates } = message.payload as { id: string } & Partial<SnippetInput>;
      const snippet = await StorageManager.updateSnippet(id, updates);
      return { success: true, data: snippet };
    }

    case 'DELETE_SNIPPET': {
      const { id } = message.payload as { id: string };
      const result = await StorageManager.deleteSnippet(id);
      return { success: true, data: result };
    }

    case 'SEARCH_SNIPPETS': {
      const { filter, sort, page, pageSize } = message.payload as any;
      const result = await StorageManager.searchSnippets(filter, sort, page, pageSize);
      return { success: true, data: result };
    }

    case 'GET_SETTINGS': {
      const settings = await StorageManager.getSettings();
      return { success: true, data: settings };
    }

    case 'SAVE_SETTINGS': {
      const result = await StorageManager.saveSettings(message.payload as any);
      return { success: true, data: result };
    }

    case 'GET_STATS': {
      const stats = await StorageManager.getStats();
      return { success: true, data: stats };
    }

    case 'TOGGLE_FAVORITE': {
      const { id } = message.payload as { id: string };
      const snippet = await StorageManager.toggleFavorite(id);
      return { success: true, data: snippet };
    }

    case 'DUPLICATE_SNIPPET': {
      const { id } = message.payload as { id: string };
      const snippet = await StorageManager.duplicateSnippet(id);
      return { success: true, data: snippet };
    }

    case 'EXPORT_SNIPPETS': {
      const { format, snippets } = message.payload as { format: string; snippets?: any[] };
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
        default:
          return { success: false, error: `Unsupported format: ${format}` };
      }
      return { success: true, data: content };
    }

    case 'IMPORT_SNIPPETS': {
      const { jsonStr } = message.payload as { jsonStr: string };
      const result = await StorageManager.importFromJson(jsonStr);
      return { success: true, data: result };
    }

    case 'GET_ALL_TAGS': {
      const tags = await StorageManager.getAllTags();
      return { success: true, data: tags };
    }

    case 'CAPTURE_SELECTION': {
      // Direct capture from keyboard shortcut or button
      const { text, language, sourceUrl, sourceTitle } = message.payload as any;
      const detectedLang = language || detectLanguageFromContent(text);
      const snippet = await StorageManager.createSnippet({
        title: `Captured snippet`,
        code: text,
        language: detectedLang,
        description: '',
        tags: [],
        sourceUrl: sourceUrl || '',
        sourceTitle: sourceTitle || '',
        isFavorite: false,
      });
      return { success: true, data: snippet };
    }

    default:
      return { success: false, error: `Unknown message type: ${message.type}` };
  }
}
