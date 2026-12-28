import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './styles/base.css';
import './styles/layout.css';
import './styles/pages.css';
import './styles/welcome.css';
import './styles/dashboard.css';
import './styles/effects.css';
import './services/prefs.js';
import { recoverDownloads } from './services/offline.js';
import App from './app/App.jsx';

recoverDownloads().catch(() => {});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
