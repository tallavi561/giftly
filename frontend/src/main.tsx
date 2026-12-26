import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.js';
import { startLanguage } from './i18n/store.js';
import './index.css';
import './styles/look.css';
import './styles/pages.css';

startLanguage(import.meta.env.VITE_ENABLE_ENGLISH, navigator.languages);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
