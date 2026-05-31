/**
 * CodeSnap — Content Script
 * 
 * Injected into all pages. Handles:
 * - Floating capture button on text selection
 * - Toast notifications for save confirmation
 * - Keyboard shortcut (Ctrl+Shift+S) for capture
 */

import React from 'react';
import { createRoot } from 'react-dom/client';
import { detectLanguageFromContent } from '../utils/language';

/** Toast notification component for save confirmation */
function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
  React.useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 2147483647,
        padding: '12px 20px',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: 500,
        maxWidth: '400px',
        wordBreak: 'break-word',
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
        animation: 'codesnap-slide-in 0.3s ease-out',
        background: type === 'success' ? '#10b981' : '#ef4444',
        color: 'white',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {message}
      <button
        onClick={onClose}
        style={{
          background: 'none',
          border: 'none',
          color: 'white',
          marginLeft: '12px',
          cursor: 'pointer',
          fontSize: '16px',
          padding: '0 4px',
        }}
      >
        ×
      </button>
    </div>
  );
}

/** Floating capture button that appears on text selection */
function CaptureButton({ position, onClick }: { position: { x: number; y: number }; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      style={{
        position: 'fixed',
        left: `${position.x}px`,
        top: `${position.y - 40}px`,
        zIndex: 2147483646,
        padding: '6px 12px',
        borderRadius: '6px',
        background: '#7c3aed',
        color: 'white',
        fontSize: '12px',
        fontWeight: 600,
        cursor: 'pointer',
        boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        whiteSpace: 'nowrap',
        animation: 'codesnap-fade-in 0.2s ease-out',
      }}
    >
      📋 Сохранить код
    </div>
  );
}

/** Main content script state management */
let toasts: Array<{ id: number; message: string; type: 'success' | 'error' }> = [];
let toastIdCounter = 0;
let root: ReturnType<typeof createRoot> | null = null;

/** Show a toast notification */
function showToast(message: string, type: 'success' | 'error') {
  const id = toastIdCounter++;
  toasts = [...toasts, { id, message, type }];
  renderOverlay();
}

/** Remove a toast */
function removeToast(id: number) {
  toasts = toasts.filter(t => t.id !== id);
  renderOverlay();
}

/** Capture the current text selection */
async function captureSelection() {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) {
    showToast('Выделите текст для захвата', 'error');
    return;
  }

  const text = selection.toString().trim();
  if (!text) {
    showToast('Выделение пустое', 'error');
    return;
  }

  if (text.length > 100000) {
    showToast('Выделенный текст слишком длинный (макс. 100K символов)', 'error');
    return;
  }

  try {
    const response = await chrome.runtime.sendMessage({
      type: 'CAPTURE_SELECTION',
      payload: {
        text,
        sourceUrl: window.location.href,
        sourceTitle: document.title,
      },
    });

    if (response.success) {
      const snippet = response.data;
      showToast(`✓ Сниппет сохранён: "${snippet.title.slice(0, 40)}"`, 'success');
      selection.removeAllRanges();
      hideCaptureButton();
    } else {
      showToast(`Ошибка: ${response.error}`, 'error');
    }
  } catch (error) {
    showToast('Ошибка при сохранении сниппета', 'error');
    console.error('[CodeSnap] Error capturing selection:', error);
  }
}

/** Capture button state */
let captureButtonPos: { x: number; y: number } | null = null;
const captureBtnRoot: { current: ReturnType<typeof createRoot> | null } = { current: null };

/** Show floating capture button near selection */
function showCaptureButton(x: number, y: number) {
  captureButtonPos = { x, y };
  renderCaptureButton();
}

function hideCaptureButton() {
  captureButtonPos = null;
  renderCaptureButton();
}

function renderCaptureButton() {
  let container = document.getElementById('codesnap-capture-btn');
  if (!captureButtonPos) {
    if (container) container.remove();
    return;
  }

  if (!container) {
    container = document.createElement('div');
    container.id = 'codesnap-capture-btn';
    document.body.appendChild(container);
  }

  if (!captureBtnRoot.current) {
    captureBtnRoot.current = createRoot(container);
  }

  captureBtnRoot.current.render(
    <CaptureButton
      position={captureButtonPos}
      onClick={captureSelection}
    />
  );
}

/** Render the toast overlay */
function renderOverlay() {
  let container = document.getElementById('codesnap-toast-overlay');
  if (!container) {
    container = document.createElement('div');
    container.id = 'codesnap-toast-overlay';
    document.body.appendChild(container);
  }

  if (!root) {
    root = createRoot(container);
  }

  root.render(
    <>
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </>
  );
}

/** Inject CSS animations */
function injectStyles() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes codesnap-slide-in {
      from { opacity: 0; transform: translateX(100px); }
      to { opacity: 1; transform: translateX(0); }
    }
    @keyframes codesnap-fade-in {
      from { opacity: 0; transform: translateY(5px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(style);
}

// Initialize
injectStyles();

/** Handle mouse-up to show capture button on selection */
document.addEventListener('mouseup', (e) => {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) {
    hideCaptureButton();
    return;
  }

  const text = selection.toString().trim();
  if (text.length < 3) {
    hideCaptureButton();
    return;
  }

  // Check if selection contains mostly code-like content
  // Only show button for substantial selections
  if (text.length < 10 && !text.includes('\n')) {
    return;
  }

  // Position button near the selection range
  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  showCaptureButton(rect.right + window.scrollX, rect.top + window.scrollY);
});

/** Hide capture button on click elsewhere */
document.addEventListener('mousedown', (e) => {
  const target = e.target as HTMLElement;
  if (!target.closest('#codesnap-capture-btn')) {
    hideCaptureButton();
  }
});

/** Handle keyboard shortcut: Ctrl+Shift+S */
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.key === 'S') {
    e.preventDefault();
    e.stopPropagation();
    captureSelection();
  }
});

/** Listen messages from background script */
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'CODESNAP_TOAST') {
    const { message: msg, type } = message.payload;
    showToast(msg, type);
  }
});

console.log('[CodeSnap] Content script loaded');
