import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource/barlow/400.css';
import '@fontsource/barlow/600.css';
import '@fontsource/barlow/700.css';
import '@fontsource/barlow-condensed/800-italic.css';
import './styles.css';
import App from './App.jsx';
import { StoreProvider } from './store.jsx';

createRoot(document.getElementById('root')).render(
  <BrowserRouter><StoreProvider><App /></StoreProvider></BrowserRouter>
);
