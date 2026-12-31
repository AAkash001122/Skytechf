import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App';
import ErrorBoundary, { reloadOnce } from './components/ErrorBoundary';
import './index.css';
import { watchForProblems } from './utils/report';

watchForProblems();

// A file of an older version is gone after an update: fetch the new version instead of failing.
window.addEventListener('vite:preloadError', (event) => { if (reloadOnce()) event.preventDefault(); });

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </BrowserRouter>
    </MotionConfig>
  </StrictMode>
);
