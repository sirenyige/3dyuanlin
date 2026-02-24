import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ModelPreloader } from './components/ModelPreloader';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ModelPreloader>
      <App />
    </ModelPreloader>
  </React.StrictMode>
);
