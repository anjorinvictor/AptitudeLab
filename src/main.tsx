import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import '@fontsource-variable/public-sans';
import '@fontsource-variable/source-serif-4';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {/* Anonymous page-view counts in the Vercel dashboard (no cookies, no names). */}
    <Analytics />
  </StrictMode>,
);
