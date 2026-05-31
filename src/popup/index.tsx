/**
 * CodeSnap — Popup Entry Point
 * 
 * Renders the main popup UI when the extension icon is clicked.
 */

import React from 'react';
import { createRoot } from 'react-dom/client';
import { PopupApp } from '../components/PopupApp';
import '../styles/globals.css';

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <PopupApp />
    </React.StrictMode>
  );
}
