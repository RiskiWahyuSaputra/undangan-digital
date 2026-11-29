import { label } from '../themes/index.js';
import { esc } from '../utils.js';
import { scene } from '../scene.js';

export function closing(data) {
  return {
    html: `
      <section class="closing">
        ${scene({ center: false })}
        <div class="closing-inner">
          ${data.coverPhoto ? `<div class="closing-photo" data-reveal="zoom">
            <img src="${esc(data.coverPhoto)}" alt="Foto ${esc(data.couple.short)}" loading="lazy" />
          </div>` : ''}
          ${data.closing ? `<p data-reveal>${esc(data.closing)}</p>` : ''}
          <p class="closing-sign" data-reveal>${esc(label('closingSign'))}</p>
          <h2 class="closing-names" data-reveal>${esc(data.couple.groom.nick)} &amp; ${esc(data.couple.bride.nick)}</h2>
        </div>
      </section>
      <footer class="footer">
        <p>${esc(data.couple.short)} · ${esc(data.dateLabel)}</p>
      </footer>`,
  };
}
