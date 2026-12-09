import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './responsive.css';

// Monte l'application React dans l'élément racine défini dans index.html.
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);