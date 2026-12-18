import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './styles/theme.css';
import './styles/card-polish.css';
import './styles/shop.css';
import './styles/shop-immersive.css';
import './styles/recruitment.css';
import './styles/deck-builder.css';
import './styles/starter-recruitment.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

import './styles/visual-overhaul.css';

import './styles/card-frame-refinement.css';
import './styles/adventure.css';
