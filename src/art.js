import ready from './art.json';

// Gambar lukisan (hasil tools/proses-aset.py) bila ada, selain itu SVG cadangan.
const fallback = {
  castle: '/img/layers/castle.svg',
  treeL: '/img/layers/tree-left.svg',
  treeR: '/img/layers/tree-right.svg',
  arch: '/img/layers/arch.svg',
  flowers: '/img/layers/flowers.svg',
  bouquet: '/img/layers/bouquet.svg',
  frame: '',
  paper: '',
};

export const art = { ...fallback, ...ready };

export function applyArt() {
  const root = document.documentElement;
  const cssVar = {
    castle: '--art-castle',
    flowers: '--art-flowers',
    bouquet: '--art-bouquet',
    paper: '--art-paper',
    frame: '--art-frame',
  };
  for (const [key, name] of Object.entries(cssVar)) {
    if (ready[key]) root.style.setProperty(name, `url('${ready[key]}')`);
  }
  // Penanda untuk CSS, mis. html.has-art-castle
  Object.keys(ready).forEach((key) => root.classList.add(`has-art-${key}`));
}
