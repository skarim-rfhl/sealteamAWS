import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🎨 RFHL Portal Config CMS                              ║
║   📊 Visual Configuration Editor                         ║
║   🏢 RBL Financial Holdings Limited                      ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
`);

console.log('⏰ CMS loaded at:', new Date().toLocaleString());
console.log('🌍 Environment:', import.meta.env.MODE);
console.log('⚠️  LOCAL USE ONLY - Never expose to internet!');

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);




