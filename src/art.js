import { theme } from './themes/index.js';

// Pasang tema aktif ke <html>: data-theme, variabel CSS gambar, dan penanda has-art-*.
export function applyArt() {
  const root = document.documentElement;
  const art = theme.art;
  root.dataset.theme = theme.name;
  const cssVar = { back: '--art-back', front: '--art-front', corner: '--art-corner', paper: '--art-paper', frame: '--art-frame' };
  for (const [key, name] of Object.entries(cssVar)) {
    if (art[key]) root.style.setProperty(name, `url('${art[key]}')`);
  }
  Object.keys(theme.ready).forEach((key) => root.classList.add(`has-art-${key}`));
}
