import { theme } from './themes/index.js';

// Gambar lukisan (hasil tools/proses-aset.py) bila ada, selain itu SVG cadangan tema.
export const art = theme.art;

export function applyArt() {
  const root = document.documentElement;
  root.dataset.theme = theme.name;
  const cssVar = { back: '--art-back', front: '--art-front', corner: '--art-corner', paper: '--art-paper', frame: '--art-frame' };
  for (const [key, name] of Object.entries(cssVar)) {
    if (art[key]) root.style.setProperty(name, `url('${art[key]}')`);
  }
  // Penanda untuk CSS, mis. html.has-art-back
  Object.keys(theme.ready).forEach((key) => root.classList.add(`has-art-${key}`));
}
