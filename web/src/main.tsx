import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

// Máscaras de ícone usadas no CSS (caminho relativo funciona no jogo e no artefato do Claude).
const B = new URL(import.meta.env.BASE_URL, location.href).href;
document.documentElement.style.setProperty('--m-caveira', `url(${B}assets/hud/glyph-caveira.webp)`);
document.documentElement.style.setProperty('--m-tempo', `url(${B}assets/hud/glyph-tempo.webp)`);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
