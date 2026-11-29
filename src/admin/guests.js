import { store } from '../lib/store.js';
import { esc } from '../utils.js';

const DEFAULT_MSG = `Kepada Yth.
Bapak/Ibu/Saudara/i *{nama}*

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.

Informasi lengkap acara dapat dilihat melalui link berikut:
{link}

Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Terima kasih.
Kami yang berbahagia,
*{pasangan}*`;

const guestLink = (slug, name) => `${location.origin}/${slug}?${new URLSearchParams({ to: name })}`;

async function copy(text, btn) {
  await navigator.clipboard.writeText(text);
  const prev = btn.textContent;
  btn.textContent = 'Tersalin';
  setTimeout(() => (btn.textContent = prev), 1500);
}

export async function renderGuests(el, id) {
  el.innerHTML = '<p class="msg">Memuat…</p>';
  let inv;
  try {
    inv = await store.getInvitation(id);
  } catch (e) {
    if (el.isConnected) el.innerHTML = `<div class="empty"><p>Undangan belum bisa dimuat: ${esc(e.message)}</p><a class="btn" href="#/">Kembali</a></div>`;
    return;
  }
  if (!el.isConnected) return;
  if (!inv) {
    el.innerHTML = '<div class="empty"><p>Undangan tidak ditemukan.</p><a class="btn" href="#/">Kembali ke daftar</a></div>';
    return;
  }

  // Daftar nama dan templat pesan disimpan di browser admin per undangan
  const KEY_NAMES = `undangan-tamu-${id}`;
  const KEY_MSG = `undangan-pesan-${id}`;
  const couple = inv.data?.couple?.short || inv.slug;

  el.innerHTML = `
    <div class="page-head">
      <div><h1>Link tamu</h1><p>${esc(couple)} · /${esc(inv.slug)}</p></div>
      <a class="btn" href="#/">Kembali ke daftar</a>
    </div>
    ${inv.published ? '' : `<p class="demo-note" style="margin:0 0 18px">Undangan ini masih draf, jadi tamu belum bisa membuka link. <a href="#/edit/${inv.id}">Terbitkan di editor</a>.</p>`}
    <div class="stack">
      <div class="grid-2">
        <section class="panel stack">
          <label class="field"><span>Nama tamu</span>
            <textarea id="names" rows="10" placeholder="Satu nama per baris, mis.&#10;Bapak Ahmad &amp; Keluarga&#10;Ibu Siti">${esc(localStorage.getItem(KEY_NAMES) || '')}</textarea>
            <small>Satu nama per baris. Daftar ini tersimpan di browser ini.</small></label>
        </section>
        <section class="panel stack">
          <label class="field"><span>Templat pesan WhatsApp</span>
            <textarea id="tpl" rows="10">${esc(localStorage.getItem(KEY_MSG) || DEFAULT_MSG)}</textarea>
            <small>Penanda yang diganti otomatis: {nama}, {link}, {pasangan}</small></label>
          <div><button class="btn btn-small" type="button" id="reset-tpl">Kembalikan templat bawaan</button></div>
        </section>
      </div>
      <section class="panel stack" id="out"></section>
    </div>`;

  const namesEl = el.querySelector('#names');
  const tplEl = el.querySelector('#tpl');
  const out = el.querySelector('#out');

  const names = () =>
    [...new Set(namesEl.value.split('\n').map((s) => s.trim()).filter(Boolean))].map((n) => n.slice(0, 80));
  const message = (name) =>
    tplEl.value.replaceAll('{nama}', name).replaceAll('{link}', guestLink(inv.slug, name)).replaceAll('{pasangan}', couple);

  function draw() {
    const list = names();
    if (!list.length) {
      out.innerHTML = `<h2>Link per tamu</h2><p class="mono">Tulis nama tamu di kolom kiri untuk membuat link pribadinya. Link umum tanpa nama: ${esc(`${location.origin}/${inv.slug}`)}</p>`;
      return;
    }
    out.innerHTML = `
      <div class="page-head" style="margin:0">
        <h2 style="margin:0">Link per tamu (${list.length})</h2>
        <button class="btn btn-small" type="button" id="copy-all">Salin semua (nama + link)</button>
      </div>
      <table class="table">
        <thead><tr><th>Nama</th><th>Link</th><th><span class="sr-only">Aksi</span></th></tr></thead>
        <tbody>${list
          .map(
            (n, i) => `<tr>
              <td>${esc(n)}</td>
              <td class="mono">${esc(guestLink(inv.slug, n))}</td>
              <td><div class="actions">
                <button class="btn btn-small" type="button" data-copy-link="${i}">Salin link</button>
                <button class="btn btn-small" type="button" data-copy-msg="${i}">Salin pesan</button>
                <a class="btn btn-small" href="https://wa.me/?text=${encodeURIComponent(message(n))}" target="_blank" rel="noopener">Kirim WhatsApp</a>
              </div></td></tr>`,
          )
          .join('')}</tbody>
      </table>`;
  }

  let t;
  const persist = () => {
    clearTimeout(t);
    t = setTimeout(() => {
      localStorage.setItem(KEY_NAMES, namesEl.value);
      localStorage.setItem(KEY_MSG, tplEl.value);
      draw();
    }, 250);
  };
  namesEl.addEventListener('input', persist);
  tplEl.addEventListener('input', persist);
  el.querySelector('#reset-tpl').addEventListener('click', () => {
    tplEl.value = DEFAULT_MSG;
    persist();
  });

  out.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const list = names();
    if (b.id === 'copy-all') copy(list.map((n) => `${n}\t${guestLink(inv.slug, n)}`).join('\n'), b);
    else if (b.dataset.copyLink) copy(guestLink(inv.slug, list[b.dataset.copyLink]), b);
    else if (b.dataset.copyMsg) copy(message(list[b.dataset.copyMsg]), b);
  });

  draw();
}
