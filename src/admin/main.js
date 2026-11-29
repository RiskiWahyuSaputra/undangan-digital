import './admin.css';
import { store, mode } from '../lib/store.js';
import { themes } from '../themes/index.js';
import { esc } from '../utils.js';
import { renderEditor } from './editor.js';
import { renderGuests } from './guests.js';
import { renderWishes } from './wishes.js';

const root = document.querySelector('#admin');
export const inviteUrl = (slug) => `${location.origin}/${slug}`;

// ---------- Router sederhana berbasis hash ----------
const routes = [
  [/^#\/?$/, listPage],
  [/^#\/template$/, templatePage],
  [/^#\/baru\/(\w+)$/, (m) => renderEditor(main(), { theme: m[1] })],
  [/^#\/edit\/([\w-]+)$/, (m) => renderEditor(main(), { id: m[1] })],
  [/^#\/tamu\/([\w-]+)$/, (m) => renderGuests(main(), m[1])],
  [/^#\/ucapan\/([\w-]+)$/, (m) => renderWishes(main(), m[1])],
];

function main() {
  return root.querySelector('main');
}

function shell(session) {
  const hash = location.hash || '#/';
  const tab = hash.startsWith('#/template') ? 'template' : /^#\/?$/.test(hash) ? 'list' : '';
  root.innerHTML = `
    <header class="top">
      <a class="brand" href="#/">Undangan</a>
      <nav aria-label="Menu utama">
        <a href="#/" ${tab === 'list' ? 'aria-current="page"' : ''}>Daftar undangan</a>
        <a href="#/template" ${tab === 'template' ? 'aria-current="page"' : ''}>Template</a>
      </nav>
      <span class="who">${esc(session.user.email)}</span>
      ${mode === 'supabase' ? '<button class="btn btn-small" id="logout" type="button">Keluar</button>' : ''}
    </header>
    ${mode === 'demo' ? '<p class="demo-note">Mode demo: data dan foto hanya tersimpan di browser ini. Hubungkan Supabase (lihat SETUP-SUPABASE.md) agar undangan bisa dibuka tamu.</p>' : ''}
    <main></main>`;
  root.querySelector('#logout')?.addEventListener('click', async () => {
    await store.signOut();
    route();
  });
}

async function route() {
  let session;
  try {
    session = await store.session();
  } catch (e) {
    root.innerHTML = `<main><div class="empty"><p>Tidak bisa terhubung ke server: ${esc(e.message)}</p><button class="btn" onclick="location.reload()">Coba lagi</button></div></main>`;
    return;
  }
  if (!session) return loginPage();
  shell(session);
  const hash = location.hash || '#/';
  for (const [re, fn] of routes) {
    const m = hash.match(re);
    if (m) return fn(m);
  }
  location.hash = '#/';
}

window.addEventListener('hashchange', route);
route();

// ---------- Login ----------
function loginPage() {
  root.innerHTML = `
    <form class="login" novalidate>
      <h1>Masuk dashboard</h1>
      <label class="field"><span>Email</span><input name="email" type="email" autocomplete="username" required /></label>
      <label class="field"><span>Kata sandi</span><input name="password" type="password" autocomplete="current-password" required /></label>
      <p class="msg" role="status"></p>
      <button class="btn btn-primary" type="submit">Masuk</button>
    </form>`;
  const form = root.querySelector('form');
  const msg = form.querySelector('.msg');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button');
    btn.disabled = true;
    msg.textContent = '';
    try {
      await store.signIn(form.email.value.trim(), form.password.value);
      route();
    } catch (err) {
      msg.dataset.state = 'error';
      msg.textContent = /invalid/i.test(err.message) ? 'Email atau kata sandi salah.' : err.message;
      btn.disabled = false;
    }
  });
}

// ---------- Daftar undangan ----------
async function listPage() {
  const el = main();
  el.innerHTML = `
    <div class="page-head">
      <div><h1>Daftar undangan</h1><p>Semua undangan klien. Ubah isi di editor, buat link pribadi untuk tiap tamu, dan pantau ucapan yang masuk.</p></div>
      <a class="btn btn-primary" href="#/template">Buat undangan</a>
    </div>
    <p class="msg" role="status">Memuat…</p>`;
  let rows;
  try {
    rows = await store.listInvitations();
  } catch (e) {
    if (!el.isConnected) return;
    el.querySelector('.msg').dataset.state = 'error';
    el.querySelector('.msg').textContent = `Daftar belum bisa dimuat: ${e.message}`;
    return;
  }
  // Admin sudah pindah halaman saat data dimuat
  if (!el.isConnected) return;
  el.querySelector('.msg').remove();
  if (!rows.length) {
    el.insertAdjacentHTML(
      'beforeend',
      `<div class="empty"><p>Belum ada undangan. Pilih template untuk membuat undangan klien pertama.</p><a class="btn btn-primary" href="#/template">Pilih template</a></div>`,
    );
    return;
  }
  el.insertAdjacentHTML(
    'beforeend',
    `<table class="table">
      <thead><tr><th>Pasangan &amp; link</th><th>Tema</th><th>Tanggal</th><th>Status</th><th><span class="sr-only">Aksi</span></th></tr></thead>
      <tbody>${rows.map(rowHtml).join('')}</tbody>
    </table>`,
  );
}

function rowHtml(r) {
  const d = r.data || {};
  const name = d.couple?.short || [d.couple?.groom?.nick, d.couple?.bride?.nick].filter(Boolean).join(' & ') || '(belum diisi)';
  return `
    <tr>
      <td class="couple-cell"><strong>${esc(name)}</strong><a href="/${esc(r.slug)}" target="_blank" rel="noopener">/${esc(r.slug)}</a></td>
      <td>${esc(themes[r.theme]?.title || r.theme)}</td>
      <td>${esc(d.dateLabel || '–')}</td>
      <td><span class="status ${r.published ? 'status-on' : 'status-off'}">${r.published ? 'Terbit' : 'Draf'}</span></td>
      <td><div class="actions">
        <a class="btn btn-small" href="#/edit/${r.id}">Edit</a>
        <a class="btn btn-small" href="#/tamu/${r.id}">Link tamu</a>
        <a class="btn btn-small" href="#/ucapan/${r.id}">Ucapan</a>
      </div></td>
    </tr>`;
}

// ---------- Galeri template ----------
function templatePage() {
  main().innerHTML = `
    <div class="page-head">
      <div><h1>Template</h1><p>Pilih gaya undangan. Isi dan foto bisa diubah setelahnya, dan tema bisa diganti kapan saja.</p></div>
    </div>
    <div class="templates">
      ${Object.entries(themes)
        .map(
          ([key, t]) => `
        <article class="template">
          <img src="${t.thumb}" alt="Tampilan template ${esc(t.title)}" loading="lazy" width="150" height="260" />
          <div class="template-body">
            <h3>${esc(t.title)}</h3>
            <p>${esc(t.description)}</p>
            <div class="row">
              <a class="btn btn-small" href="/?tema=${key}" target="_blank" rel="noopener">Lihat demo</a>
              <a class="btn btn-small btn-primary" href="#/baru/${key}">Pakai template</a>
            </div>
          </div>
        </article>`,
        )
        .join('')}
    </div>`;
}
