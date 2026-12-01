import { applyAnalyticsPreference, initAnalytics } from './lib/analytics';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';
import './index.css';

applyAnalyticsPreference();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

requestAnimationFrame(() => {
  if (typeof requestIdleCallback === 'function') requestIdleCallback(() => void initAnalytics(), { timeout: 1200 });
  else setTimeout(() => void initAnalytics(), 1200);
});
