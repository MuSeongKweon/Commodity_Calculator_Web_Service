import React from 'react';
import { createRoot } from 'react-dom/client';
import { MainPage } from './components/MainPage';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MainPage />
  </React.StrictMode>
);
