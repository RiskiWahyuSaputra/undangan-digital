import { label } from '../themes/index.js';
import { esc } from '../utils.js';

export function gallery(data) {
  if (!data.gallery?.length) return { html: '' };
  return {
    html: `
      <section class="section gallery">
        <h2 class="script-title" data-reveal>${esc(label('galleryTitle'))}</h2>
        <div class="gallery-grid">
          ${data.gallery
            .map(
              (src, i) => `
            <button class="gallery-item" type="button" data-index="${i}" data-reveal="zoom" aria-label="Buka foto ${i + 1}">
              <img src="${esc(src)}" alt="" loading="lazy" />
            </button>`,
            )
            .join('')}
        </div>
        <dialog class="lightbox" aria-label="Foto">
          <img alt="" />
          <button class="lightbox-btn lightbox-prev" type="button" aria-label="Foto sebelumnya">‹</button>
          <button class="lightbox-btn lightbox-next" type="button" aria-label="Foto berikutnya">›</button>
          <button class="lightbox-btn lightbox-close" type="button" aria-label="Tutup">×</button>
        </dialog>
      </section>`,
    init(root) {
      const dlg = root.querySelector('.lightbox');
      const img = dlg.querySelector('img');
      const total = data.gallery.length;
      let index = 0;

      const show = (i) => {
        index = (i + total) % total;
        img.src = data.gallery[index];
        img.alt = `Foto ${index + 1} dari ${total}`;
      };

      root.querySelectorAll('.gallery-item').forEach((btn) =>
        btn.addEventListener('click', () => {
          show(Number(btn.dataset.index));
          dlg.showModal();
        }),
      );
      dlg.querySelector('.lightbox-prev').addEventListener('click', () => show(index - 1));
      dlg.querySelector('.lightbox-next').addEventListener('click', () => show(index + 1));
      dlg.querySelector('.lightbox-close').addEventListener('click', () => dlg.close());
      dlg.addEventListener('click', (e) => e.target === dlg && dlg.close());
      dlg.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') show(index - 1);
        if (e.key === 'ArrowRight') show(index + 1);
      });

      // Geser kiri/kanan di HP
      let startX = 0;
      dlg.addEventListener('touchstart', (e) => (startX = e.touches[0].clientX), { passive: true });
      dlg.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      });
    },
  };
}
