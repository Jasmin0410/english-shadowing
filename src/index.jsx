import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import LangProvider from './LangProvider.jsx';
import './fonts.js';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <LangProvider>
    <App />
  </LangProvider>,
);
