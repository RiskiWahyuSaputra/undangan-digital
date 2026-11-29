import { label } from '../themes/index.js';
import { esc, icon } from '../utils.js';

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Cadangan untuk browser lama / non-HTTPS
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    document.body.append(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
}

export function gift(data) {
  const g = data.gift;
  if (!g) return { html: '' };
  const accounts = g.accounts
    .map(
      (a) => `
        <div class="bank-card">
          <div class="bank-card-top">
            <span class="bank-chip" aria-hidden="true"></span>
            <span class="bank-name">${esc(a.bank)}</span>
          </div>
          <p class="bank-number">${esc(a.number)}</p>
          <div class="bank-card-bottom">
            <span>a.n. ${esc(a.holder)}</span>
            <button class="copy-btn" type="button" data-copy="${esc(a.number)}">${icon.copy} <span>Salin</span></button>
          </div>
        </div>`,
    )
    .join('');
  const addr = g.address
    ? `
        <div class="gift-address">
          ${icon.gift}
          <h3>Kirim Kado</h3>
          <p>Penerima: ${esc(g.address.receiver)}<br />No. HP: ${esc(g.address.phone)}<br />${esc(g.address.text)}</p>
          <button class="copy-btn" type="button" data-copy="${esc(`${g.address.receiver} (${g.address.phone}) ${g.address.text}`)}">${icon.copy} <span>Salin Alamat</span></button>
        </div>`
    : '';
  return {
    html: `
      <section class="section gift">
        <div class="card gift-card" data-reveal>
          <h2 class="script-title">${esc(label('giftTitle'))}</h2>
          <p>${esc(g.intro)}</p>
          <button class="btn" type="button" id="gift-toggle" aria-expanded="false" aria-controls="gift-list">${icon.gift} Klik di Sini</button>
          <div class="gift-list" id="gift-list" hidden>
            ${accounts}
            ${addr}
          </div>
        </div>
      </section>`,
    init(root) {
      const toggle = root.querySelector('#gift-toggle');
      const list = root.querySelector('#gift-list');
      toggle.addEventListener('click', () => {
        const open = list.hidden;
        list.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
      });
      list.querySelectorAll('.copy-btn').forEach((btn) =>
        btn.addEventListener('click', async () => {
          await copyText(btn.dataset.copy);
          const label = btn.querySelector('span');
          const prev = label.textContent;
          label.textContent = 'Tersalin';
          btn.classList.add('is-copied');
          setTimeout(() => {
            label.textContent = prev;
            btn.classList.remove('is-copied');
          }, 1800);
        }),
      );
    },
  };
}
