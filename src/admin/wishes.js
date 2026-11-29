import { store } from '../lib/store.js';
import { esc } from '../utils.js';

const LABEL = { hadir: 'Hadir', tidak: 'Tidak hadir', ragu: 'Masih ragu' };
const STATUS_CLASS = { hadir: 'status-on', tidak: 'status-off', ragu: 'status-off' };

const fmtTime = (iso) =>
  new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));

function toCsv(rows) {
  const cell = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
  const lines = [['Waktu', 'Nama', 'Kehadiran', 'Ucapan'], ...rows.map((w) => [fmtTime(w.time), w.name, LABEL[w.attend] || w.attend, w.message])];
  // BOM agar Excel membaca UTF-8 dengan benar
  return '﻿' + lines.map((l) => l.map(cell).join(',')).join('\r\n');
}

export async function renderWishes(el, id) {
  el.innerHTML = '<p class="msg">Memuat…</p>';
  let inv;
  let wishes;
  try {
    inv = await store.getInvitation(id);
    wishes = inv ? await store.listWishes(id) : [];
  } catch (e) {
    if (el.isConnected) el.innerHTML = `<div class="empty"><p>Ucapan belum bisa dimuat: ${esc(e.message)}</p><a class="btn" href="#/">Kembali</a></div>`;
    return;
  }
  if (!el.isConnected) return;
  if (!inv) {
    el.innerHTML = '<div class="empty"><p>Undangan tidak ditemukan.</p><a class="btn" href="#/">Kembali ke daftar</a></div>';
    return;
  }

  let filter = '';
  const couple = inv.data?.couple?.short || inv.slug;

  function draw() {
    const count = (a) => wishes.filter((w) => w.attend === a).length;
    const shown = filter ? wishes.filter((w) => w.attend === filter) : wishes;
    el.innerHTML = `
      <div class="page-head">
        <div><h1>Ucapan &amp; RSVP</h1><p>${esc(couple)} · /${esc(inv.slug)}</p></div>
        <a class="btn" href="#/">Kembali ke daftar</a>
      </div>
      <div class="stack">
        <section class="panel">
          <p class="counts">
            <span><b>${count('hadir')}</b>hadir</span>
            <span><b>${count('tidak')}</b>tidak hadir</span>
            <span><b>${count('ragu')}</b>masih ragu</span>
            <span><b>${wishes.length}</b>ucapan total</span>
          </p>
        </section>
        ${
          wishes.length
            ? `<div class="page-head" style="margin:0">
                <label class="field" style="max-width:220px"><span>Tampilkan</span>
                  <select id="filter">
                    <option value="">Semua (${wishes.length})</option>
                    ${Object.entries(LABEL).map(([k, l]) => `<option value="${k}" ${k === filter ? 'selected' : ''}>${l} (${count(k)})</option>`).join('')}
                  </select></label>
                <button class="btn" type="button" id="csv">Unduh CSV</button>
              </div>
              <table class="table">
                <thead><tr><th>Waktu</th><th>Nama</th><th>Kehadiran</th><th>Ucapan</th><th><span class="sr-only">Aksi</span></th></tr></thead>
                <tbody>${shown
                  .map(
                    (w) => `<tr>
                      <td class="mono">${esc(fmtTime(w.time))}</td>
                      <td>${esc(w.name)}</td>
                      <td><span class="status ${STATUS_CLASS[w.attend] || ''}">${esc(LABEL[w.attend] || w.attend)}</span></td>
                      <td>${esc(w.message)}</td>
                      <td><div class="actions"><button class="btn btn-small btn-danger" type="button" data-del="${esc(w.id)}">Hapus</button></div></td>
                    </tr>`,
                  )
                  .join('')}</tbody>
              </table>`
            : `<div class="empty"><p>Belum ada ucapan. Ucapan dan konfirmasi kehadiran muncul di sini setelah tamu mengisi form di undangan.</p><a class="btn" href="#/tamu/${inv.id}">Buat link tamu</a></div>`
        }
      </div>`;

    el.querySelector('#filter')?.addEventListener('change', (e) => {
      filter = e.target.value;
      draw();
    });
    el.querySelector('#csv')?.addEventListener('click', () => {
      const a = Object.assign(document.createElement('a'), {
        href: URL.createObjectURL(new Blob([toCsv(wishes)], { type: 'text/csv;charset=utf-8' })),
        download: `ucapan-${inv.slug}.csv`,
      });
      a.click();
      URL.revokeObjectURL(a.href);
    });
    el.querySelectorAll('[data-del]').forEach((b) =>
      b.addEventListener('click', async () => {
        const w = wishes.find((x) => x.id === b.dataset.del);
        if (!confirm(`Hapus ucapan dari ${w.name}? Ucapan ini juga hilang dari undangan.`)) return;
        b.disabled = true;
        try {
          await store.deleteWish(w.id);
          wishes = wishes.filter((x) => x.id !== w.id);
          draw();
        } catch (e) {
          b.disabled = false;
          alert(`Gagal menghapus: ${e.message}`);
        }
      }),
    );
  }

  draw();
}
