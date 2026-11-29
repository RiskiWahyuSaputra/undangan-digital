// Pemandangan berlapis: tiap lapisan dianimasikan sendiri agar terasa hidup.
export function scene({ arch = true } = {}) {
  return `
    <div class="scene" aria-hidden="true">
      <img class="layer layer-castle" src="/img/layers/castle.svg" alt="" />
      <img class="layer layer-birds" src="/img/layers/birds.svg" alt="" />
      <img class="layer layer-tree-l" src="/img/layers/tree-left.svg" alt="" />
      <img class="layer layer-tree-r" src="/img/layers/tree-right.svg" alt="" />
      ${arch ? '<img class="layer layer-arch" src="/img/layers/arch.svg" alt="" />' : ''}
      <img class="layer layer-flowers" src="/img/layers/flowers.svg" alt="" />
    </div>`;
}
