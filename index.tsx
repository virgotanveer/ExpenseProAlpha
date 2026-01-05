import React from 'https://esm.sh/react@19.2.3';
import ReactDOM from 'https://esm.sh/react-dom@19.2.3/client';
import App from './App';

// Global error handling for better debugging on shared links/different browsers
window.onerror = function(message, source, lineno, colno, error) {
  console.error("Critical Error:", message, "at", source, lineno, colno);
};

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  
  // Signal to the index.html fallback script that we have successfully taken over
  (window as any).appLoaded = true;
  
  // Explicitly hide error UI if it was shown due to a slow boot
  const errUi = document.getElementById('error-ui');
  if (errUi) errUi.style.display = 'none';

  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

// Register Service Worker with robust check
if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js').catch(err => {
      console.warn('SW registration skipped:', err.message);
    });
  });
}