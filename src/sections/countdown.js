import { label } from '../themes/index.js';
import { esc } from '../utils.js';

const units = [
  ['days', 'Hari', 86400000],
  ['hours', 'Jam', 3600000],
  ['minutes', 'Menit', 60000],
  ['seconds', 'Detik', 1000],
];

export function countdown(data) {
  if (!data.date) return { html: '' };
  return {
    html: `
      <section class="countdown" ${data.coverPhoto ? `style="--photo: url('${esc(data.coverPhoto)}')"` : ''}>
        <div class="countdown-inner">
          <h2 class="script-title" data-reveal>${esc(label('countdownTitle'))}</h2>
          <div class="countdown-grid" role="timer" aria-live="off" data-reveal>
            ${units.map(([k, label]) => `<div class="countdown-box"><span data-unit="${k}">0</span><small>${label}</small></div>`).join('')}
          </div>
          <p class="countdown-done" hidden>Alhamdulillah, hari bahagia telah tiba.</p>
        </div>
      </section>`,
    init(root) {
      const el = root.querySelector('.countdown');
      const target = new Date(data.date).getTime();
      const spans = Object.fromEntries(units.map(([k]) => [k, el.querySelector(`[data-unit="${k}"]`)]));

      const tick = () => {
        let left = target - Date.now();
        if (left <= 0) {
          el.querySelector('.countdown-grid').hidden = true;
          el.querySelector('.countdown-done').hidden = false;
          clearInterval(timer);
          return;
        }
        for (const [k, , ms] of units) {
          const v = Math.floor(left / ms);
          left -= v * ms;
          spans[k].textContent = String(v).padStart(2, '0');
        }
      };
      const timer = setInterval(tick, 1000);
      tick();
    },
  };
}
