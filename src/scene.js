import { art } from './art.js';

// Pemandangan berlapis: tiap lapisan dianimasikan sendiri agar terasa hidup.
export function scene({ arch = true } = {}) {
  return `
    <div class="scene" aria-hidden="true">
      <img class="layer layer-castle" src="${art.castle}" alt="" />
      <img class="layer layer-birds" src="/img/layers/birds.svg" alt="" />
      <img class="layer layer-tree-l" src="${art.treeL}" alt="" />
      <img class="layer layer-tree-r" src="${art.treeR}" alt="" />
      ${arch ? `<img class="layer layer-arch" src="${art.arch}" alt="" />` : ''}
      <img class="layer layer-flowers" src="${art.flowers}" alt="" />
    </div>`;
}
