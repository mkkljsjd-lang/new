
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');

// Register Service Worker for PWA / Vercel optimization
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(err => {
      console.log('ServiceWorker registration failed: ', err);
    });
  });
}

if (!rootElement) {
  console.error("Critical Error: Root element '#root' not found in document.");
} else {
  try {
    const root = createRoot(rootElement);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } catch (err) {
    console.error("Fatal: React failed to mount the application.", err);
    rootElement.innerHTML = `
      <div style="height: 100vh; display: flex; align-items: center; justify-content: center; font-family: sans-serif; background: #f8fafc;">
        <div style="background: white; padding: 2.5rem; border-radius: 1.5rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1); max-width: 400px; text-align: center;">
          <div style="background: #fee2e2; width: 64px; height: 64px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem;">
            <span style="color: #ef4444; font-size: 2rem; font-weight: bold;">!</span>
          </div>
          <h2 style="color: #1e293b; margin-bottom: 0.5rem; font-weight: 800;">Initialization Failed</h2>
          <p style="color: #64748b; font-size: 0.875rem; line-height: 1.5; margin-bottom: 2rem;">
            The application couldn't load necessary library files. This usually happens when library providers (esm.sh) are temporarily unreachable.
          </p>
          <button onclick="window.location.reload()" style="width: 100%; padding: 0.75rem; background: #4f46e5; color: white; border: none; border-radius: 0.75rem; font-weight: 700; cursor: pointer; transition: background 0.2s;">
            Retry Loading
          </button>
        </div>
      </div>
    `;
  }
}
