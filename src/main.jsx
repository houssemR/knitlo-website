import React from 'react';
import ReactDOM from 'react-dom/client';
// Base layer first. Importing it after App.jsx put index.css last in the
// bundle, so base rules beat component rules of the same weight.
import './index.css';
import App from './App.jsx';

const root = document.getElementById('root');
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// The build pre-renders the page into index.html (tools/prerender.mjs), so a
// reader, a crawler and a link preview get the words before any script runs.
if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
