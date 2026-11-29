import { theme } from './themes/index.js';

const layer = (name, src) => (src ? `<img class="layer layer-${name}" src="${src}" alt="" />` : '');

// Pemandangan berlapis: tiap lapisan dianimasikan sendiri agar terasa hidup.
export function scene({ center = true } = {}) {
  const art = theme.art;
  return `
    <div class="scene" aria-hidden="true">
      ${layer('back', art.back)}
      ${layer('extra', art.extra)}
      ${layer('side-l', art.sideL)}
      ${layer('side-r', art.sideR)}
      ${center ? layer('center', art.center) : ''}
      ${layer('front', art.front)}
    </div>`;
}
