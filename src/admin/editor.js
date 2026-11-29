import { store, mode } from '../lib/store.js';
import { themes } from '../themes/index.js';
import { esc } from '../utils.js';

// ---------- Isi bawaan undangan baru (teks umum, tanpa nama/data palsu) ----------
function blankData() {
  return {
    couple: { bride: {}, groom: {} },
    date: '',
    dateEnd: '',
    tz: '+07:00',
    opening:
      'Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i serta kerabat sekalian untuk menghadiri acara pernikahan kami:',
    verse: {
      text: '“Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir.”',
      source: 'QS. Ar-Rum : 21',
    },
    events: [
      { name: 'Akad Nikah', day: '', time: '', place: '', address: '', maps: '' },
      { name: 'Resepsi', day: '', time: '', place: '', address: '', maps: '' },
    ],
    story: [],
    gallery: [],
    coverPhoto: '',
    gift: {
      intro:
        'Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Bagi yang ingin mengirimkan tanda kasih, dapat melalui:',
      accounts: [],
      address: { receiver: '', phone: '', text: '' },
    },
    closing:
      'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu. Atas kehadiran dan doa restunya, kami ucapkan terima kasih.',
    music: '',
  };
}

const ZONES = [
  ['+07:00', 'WIB'],
  ['+08:00', 'WITA'],
  ['+09:00', 'WIT'],
];
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const RESERVED = ['admin', 'assets', 'img', 'audio'];

export const slugify = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

// ---------- Tanggal: disimpan sebagai "YYYY-MM-DDTHH:mm:00+07:00" ----------
const localPart = (iso) => (iso ? iso.slice(0, 16) : '');
const withZone = (local, tz) => (local ? `${local}:00${tz}` : '');

function dateLabel(local) {
  const [y, m, d] = local.slice(0, 10).split('-');
  return y ? `${d} . ${m} . ${y}` : '';
}

function dayText(local) {
  if (!local) return '';
  const [y, m, d] = local.slice(0, 10).split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

// ---------- Akses nilai lewat path "couple.bride.name" / "events.0.place" ----------
function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

function setPath(obj, path, value) {
  const keys = path.split('.');
  let o = obj;
  keys.slice(0, -1).forEach((k, i) => {
    if (o[k] == null) o[k] = /^\d+$/.test(keys[i + 1]) ? [] : {};
    o = o[k];
  });
  o[keys.at(-1)] = value;
}

// ---------- Foto: dikecilkan dan diubah ke WebP sebelum diunggah ----------
async function toWebp(file, max = 1600) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.82));
  return new File([blob], 'foto.webp', { type: 'image/webp' });
}

async function uploadImage(file) {
  if (!file.type.startsWith('image/')) throw new Error('File harus berupa gambar');
  return store.upload(await toWebp(file, mode === 'demo' ? 1000 : 1600), 'foto');
}

function pickFiles({ accept = 'image/*', multiple = false } = {}) {
  return new Promise((resolve) => {
    const input = Object.assign(document.createElement('input'), { type: 'file', accept, multiple });
    input.addEventListener('change', () => resolve([...input.files]));
    input.click();
  });
}

// ---------- Komponen formulir ----------
const val = (v) => esc(v ?? '');

function text(label, path, data, { hint = '', placeholder = '', type = 'text', required = false } = {}) {
  return `<label class="field"><span>${label}${required ? ' *' : ''}</span>
    <input type="${type}" data-path="${path}" value="${val(getPath(data, path))}" placeholder="${esc(placeholder)}" ${required ? 'required' : ''} />
    ${hint ? `<small>${hint}</small>` : ''}</label>`;
}

function area(label, path, data, { hint = '', rows = 3 } = {}) {
  return `<label class="field"><span>${label}</span>
    <textarea data-path="${path}" rows="${rows}">${val(getPath(data, path))}</textarea>
    ${hint ? `<small>${hint}</small>` : ''}</label>`;
}

function photo(label, path, data) {
  const url = getPath(data, path);
  return `<div class="field"><span>${label}</span>
    <div class="photo">
      ${url ? `<img src="${esc(url)}" alt="" />` : '<span class="none">Belum ada</span>'}
      <div class="photo-actions">
        <button class="btn btn-small" type="button" data-upload="${path}">${url ? 'Ganti foto' : 'Unggah foto'}</button>
        ${url ? `<button class="btn btn-small" type="button" data-clear="${path}">Hapus</button>` : ''}
      </div>
    </div></div>`;
}

function repeat(title, listPath, data, itemHtml, addLabel, emptyText) {
  const items = getPath(data, listPath) || [];
  return `
    ${items.length ? '' : `<p class="hint">${emptyText}</p>`}
    ${items
      .map(
        (_, i) => `
      <div class="repeat-item">
        <div class="repeat-head"><span>${title} ${i + 1}</span>
          <button class="link-btn" type="button" data-remove="${listPath}" data-index="${i}">Hapus</button></div>
        ${itemHtml(`${listPath}.${i}`)}
      </div>`,
      )
      .join('')}
    <div><button class="btn btn-small" type="button" data-add="${listPath}">${addLabel}</button></div>`;
}

const NEW_ITEM = {
  events: () => ({ name: '', day: '', time: '', place: '', address: '', maps: '' }),
  story: () => ({ title: '', text: '' }),
  'gift.accounts': () => ({ bank: '', number: '', holder: '' }),
};

// ---------- Halaman editor ----------
export async function renderEditor(el, { id, theme }) {
  let inv;
  if (id) {
    el.innerHTML = '<p class="msg">Memuat…</p>';
    try {
      inv = await store.getInvitation(id);
    } catch (e) {
      if (!el.isConnected) return;
      el.innerHTML = `<div class="empty"><p>Undangan belum bisa dimuat: ${esc(e.message)}</p><a class="btn" href="#/">Kembali</a></div>`;
      return;
    }
    if (!el.isConnected) return;
    if (!inv) {
      el.innerHTML = '<div class="empty"><p>Undangan tidak ditemukan. Mungkin sudah dihapus.</p><a class="btn" href="#/">Kembali ke daftar</a></div>';
      return;
    }
    inv = structuredClone(inv);
    inv.data = { ...blankData(), ...inv.data };
  } else {
    inv = { slug: '', theme: themes[theme] ? theme : 'klasik', published: false, data: blankData() };
  }

  let dirty = false;
  let slugTouched = Boolean(inv.slug);

  function draw() {
    const d = inv.data;
    const local = localPart(d.date);
    const endTime = d.dateEnd ? d.dateEnd.slice(11, 16) : '';
    el.innerHTML = `
      <div class="page-head">
        <div><h1>${inv.id ? 'Edit undangan' : 'Undangan baru'}</h1>
        <p>Kolom bertanda * wajib diisi. Bagian yang dikosongkan tidak ditampilkan di undangan.</p></div>
        <a class="btn" href="#/">Kembali ke daftar</a>
      </div>
      <div class="editor">
        <form class="editor-form" novalidate>
          <fieldset>
            <legend>Link &amp; tema</legend>
            <div class="grid-2">
              <label class="field"><span>Link undangan *</span>
                <input id="slug" value="${val(inv.slug)}" placeholder="nama-pasangan" required />
                <small>${esc(location.origin)}/<b id="slug-preview">${val(inv.slug) || 'nama-pasangan'}</b> · huruf kecil, angka, tanda hubung</small></label>
              <label class="field"><span>Tema</span>
                <select id="theme">${Object.entries(themes).map(([k, t]) => `<option value="${k}" ${k === inv.theme ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}</select></label>
            </div>
            <label class="check"><input type="checkbox" id="published" ${inv.published ? 'checked' : ''} /> Terbitkan (tamu bisa membuka link)</label>
          </fieldset>

          <fieldset>
            <legend>Mempelai</legend>
            <div class="grid-2">
              <div class="stack">
                ${text('Nama lengkap wanita', 'couple.bride.name', d, { required: true })}
                ${text('Panggilan', 'couple.bride.nick', d, { hint: 'Dipakai di sampul, mis. "Nadia"' })}
                ${area('Orang tua', 'couple.bride.parents', d, { rows: 2, hint: 'mis. Putri pertama dari Bapak … & Ibu …' })}
                ${text('Instagram', 'couple.bride.instagram', d, { type: 'url', placeholder: 'https://instagram.com/…' })}
                ${photo('Foto', 'couple.bride.photo', d)}
              </div>
              <div class="stack">
                ${text('Nama lengkap pria', 'couple.groom.name', d, { required: true })}
                ${text('Panggilan', 'couple.groom.nick', d, { hint: 'Dipakai di sampul, mis. "Raka"' })}
                ${area('Orang tua', 'couple.groom.parents', d, { rows: 2, hint: 'mis. Putra kedua dari Bapak … & Ibu …' })}
                ${text('Instagram', 'couple.groom.instagram', d, { type: 'url', placeholder: 'https://instagram.com/…' })}
                ${photo('Foto', 'couple.groom.photo', d)}
              </div>
            </div>
          </fieldset>

          <fieldset>
            <legend>Waktu</legend>
            <p class="hint">Dipakai untuk hitung mundur dan tombol Save the Date.</p>
            <div class="grid-3">
              <label class="field"><span>Mulai *</span><input type="datetime-local" id="date" value="${local}" required /></label>
              <label class="field"><span>Selesai</span><input type="time" id="end" value="${endTime}" /></label>
              <label class="field"><span>Zona</span><select id="tz">${ZONES.map(([v, l]) => `<option value="${v}" ${v === (d.tz || '+07:00') ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Pembuka</legend>
            ${area('Kalimat undangan', 'opening', d)}
            ${area('Ayat / kutipan', 'verse.text', d, { rows: 4, hint: 'Kosongkan bila tidak ingin menampilkan bagian ayat.' })}
            ${text('Sumber', 'verse.source', d)}
          </fieldset>

          <fieldset>
            <legend>Acara</legend>
            ${repeat(
              'Acara',
              'events',
              d,
              (p) => `
                <div class="grid-2">${text('Nama acara', `${p}.name`, d, { placeholder: 'Akad Nikah' })}${text('Hari & tanggal', `${p}.day`, d, { placeholder: dayText(local) || 'Minggu, 27 Desember 2026' })}</div>
                <div class="grid-2">${text('Jam', `${p}.time`, d, { placeholder: 'Pukul 08.00 – 10.00 WIB' })}${text('Tempat', `${p}.place`, d)}</div>
                ${text('Alamat', `${p}.address`, d)}
                ${text('Link Google Maps', `${p}.maps`, d, { type: 'url', placeholder: 'https://maps.app.goo.gl/…' })}`,
              'Tambah acara',
              'Belum ada acara. Tambahkan minimal satu agar tamu tahu tempatnya.',
            )}
          </fieldset>

          <fieldset>
            <legend>Foto</legend>
            ${photo('Foto sampul / prewedding', 'coverPhoto', d)}
            <div class="field"><span>Galeri</span>
              ${d.gallery.length ? `<div class="gallery-edit">${d.gallery
                .map(
                  (u, i) => `<figure><img src="${esc(u)}" alt="Foto galeri ${i + 1}" />
                    <figcaption>
                      <button class="link-btn" type="button" data-move="${i}" data-dir="-1" ${i === 0 ? 'disabled' : ''} aria-label="Geser ke kiri">←</button>
                      <button class="link-btn" type="button" data-remove="gallery" data-index="${i}">Hapus</button>
                      <button class="link-btn" type="button" data-move="${i}" data-dir="1" ${i === d.gallery.length - 1 ? 'disabled' : ''} aria-label="Geser ke kanan">→</button>
                    </figcaption></figure>`,
                )
                .join('')}</div>` : '<small>Belum ada foto galeri.</small>'}
              <div><button class="btn btn-small" type="button" id="add-gallery">Tambah foto galeri</button></div>
            </div>
          </fieldset>

          <fieldset>
            <legend>Love story</legend>
            ${repeat(
              'Cerita',
              'story',
              d,
              (p) => `${text('Judul', `${p}.title`, d, { placeholder: 'Awal bertemu' })}${area('Cerita', `${p}.text`, d)}`,
              'Tambah cerita',
              'Opsional. Kosongkan bila pasangan tidak ingin menampilkan love story.',
            )}
          </fieldset>

          <fieldset>
            <legend>Wedding gift</legend>
            ${area('Kalimat pengantar', 'gift.intro', d, { rows: 2 })}
            ${repeat(
              'Rekening',
              'gift.accounts',
              d,
              (p) => `<div class="grid-3">${text('Bank / e-wallet', `${p}.bank`, d, { placeholder: 'BCA' })}${text('Nomor', `${p}.number`, d)}${text('Atas nama', `${p}.holder`, d)}</div>`,
              'Tambah rekening',
              'Opsional. Bagian wedding gift disembunyikan bila tidak ada rekening maupun alamat.',
            )}
            <div class="grid-2">${text('Penerima kado', 'gift.address.receiver', d)}${text('No. HP penerima', 'gift.address.phone', d, { type: 'tel' })}</div>
            ${text('Alamat kirim kado', 'gift.address.text', d)}
          </fieldset>

          <fieldset>
            <legend>Penutup &amp; musik</legend>
            ${area('Kalimat penutup', 'closing', d)}
            <div class="field"><span>Musik</span>
              <small>${d.music ? 'Memakai file musik sendiri.' : `Memakai musik bawaan tema ${esc(themes[inv.theme].title)}.`}</small>
              <div class="photo-actions">
                <button class="btn btn-small" type="button" id="upload-music">${d.music ? 'Ganti musik' : 'Unggah musik (MP3)'}</button>
                ${d.music ? '<button class="btn btn-small" type="button" id="clear-music">Pakai musik bawaan</button>' : ''}
              </div>
              ${d.music ? `<audio controls preload="none" src="${esc(d.music)}"></audio>` : ''}
            </div>
          </fieldset>

          ${inv.id ? `<fieldset><legend>Hapus undangan</legend><p class="hint">Undangan dan semua ucapannya dihapus permanen. Link tidak bisa dibuka lagi.</p><div><button class="btn btn-danger" type="button" id="delete">Hapus undangan ini</button></div></fieldset>` : ''}

          <div class="savebar">
            <p class="msg" role="status"></p>
            <button class="btn btn-primary" type="submit">${inv.id ? 'Simpan perubahan' : 'Simpan undangan'}</button>
          </div>
        </form>

        <aside class="preview" aria-label="Pratinjau">
          ${inv.id ? `<iframe class="preview-frame" title="Pratinjau undangan" src="/${esc(inv.slug)}?t=${Date.now()}"></iframe>
          <p>Pratinjau diperbarui setiap kali disimpan. <a href="/${esc(inv.slug)}" target="_blank" rel="noopener">Buka di tab baru</a></p>` : '<p>Pratinjau muncul setelah undangan disimpan pertama kali.</p>'}
        </aside>
      </div>`;
    bind();
  }

  function collect() {
    const form = el.querySelector('form');
    form.querySelectorAll('[data-path]').forEach((input) => setPath(inv.data, input.dataset.path, input.value));
    inv.slug = form.querySelector('#slug').value.trim();
    inv.theme = form.querySelector('#theme').value;
    inv.published = form.querySelector('#published').checked;
    const local = form.querySelector('#date').value;
    const tz = form.querySelector('#tz').value;
    const end = form.querySelector('#end').value;
    inv.data.tz = tz;
    inv.data.date = withZone(local, tz);
    inv.data.dateEnd = local && end ? withZone(`${local.slice(0, 10)}T${end}`, tz) : '';
    inv.data.dateLabel = local ? dateLabel(local) : '';
    const { bride, groom } = inv.data.couple;
    inv.data.couple.short = [groom.nick || groom.name?.split(' ')[0], bride.nick || bride.name?.split(' ')[0]].filter(Boolean).join(' & ');
  }

  function say(text, state = '') {
    const msg = el.querySelector('.savebar .msg');
    msg.textContent = text;
    msg.dataset.state = state;
  }

  function bind() {
    const form = el.querySelector('form');
    const slugInput = form.querySelector('#slug');

    form.addEventListener('input', (e) => {
      dirty = true;
      if (e.target === slugInput) {
        slugTouched = true;
        el.querySelector('#slug-preview').textContent = slugInput.value || 'nama-pasangan';
      }
      // Usulkan link dari nama panggilan selama admin belum mengetik link sendiri
      if (!slugTouched && /couple\.(bride|groom)\.(nick|name)/.test(e.target.dataset.path || '')) {
        const g = form.querySelector('[data-path="couple.groom.nick"]').value || form.querySelector('[data-path="couple.groom.name"]').value.split(' ')[0];
        const b = form.querySelector('[data-path="couple.bride.nick"]').value || form.querySelector('[data-path="couple.bride.name"]').value.split(' ')[0];
        slugInput.value = slugify([g, b].filter(Boolean).join('-'));
        el.querySelector('#slug-preview').textContent = slugInput.value || 'nama-pasangan';
      }
    });

    form.addEventListener('click', async (e) => {
      const t = e.target.closest('button');
      if (!t || t.type === 'submit') return;
      collect();
      if (t.dataset.add) {
        const list = getPath(inv.data, t.dataset.add) || [];
        setPath(inv.data, t.dataset.add, [...list, NEW_ITEM[t.dataset.add]()]);
      } else if (t.dataset.remove) {
        const list = getPath(inv.data, t.dataset.remove);
        list.splice(Number(t.dataset.index), 1);
      } else if (t.dataset.move) {
        const i = Number(t.dataset.move);
        const j = i + Number(t.dataset.dir);
        const g = inv.data.gallery;
        [g[i], g[j]] = [g[j], g[i]];
      } else if (t.dataset.clear) {
        setPath(inv.data, t.dataset.clear, '');
      } else if (t.dataset.upload || t.id === 'add-gallery' || t.id === 'upload-music') {
        return upload(t);
      } else if (t.id === 'clear-music') {
        inv.data.music = '';
      } else if (t.id === 'delete') {
        return remove();
      } else {
        return;
      }
      dirty = true;
      draw();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      save();
    });
  }

  async function upload(btn) {
    const isMusic = btn.id === 'upload-music';
    const files = await pickFiles({ accept: isMusic ? 'audio/mpeg,audio/mp4,audio/ogg' : 'image/*', multiple: btn.id === 'add-gallery' });
    if (!files.length) return;
    btn.disabled = true;
    say(`Mengunggah ${files.length} file…`);
    try {
      if (isMusic) {
        if (files[0].size > 8 * 1024 * 1024) throw new Error('File musik maksimal 8 MB');
        if (mode === 'demo') throw new Error('Unggah musik hanya tersedia setelah Supabase terhubung');
        inv.data.music = await store.upload(files[0], 'musik');
      } else if (btn.id === 'add-gallery') {
        for (const f of files) inv.data.gallery.push(await uploadImage(f));
      } else {
        setPath(inv.data, btn.dataset.upload, await uploadImage(files[0]));
      }
      dirty = true;
      draw();
      say('File terunggah. Jangan lupa simpan.', 'ok');
    } catch (e) {
      btn.disabled = false;
      say(`Gagal mengunggah: ${e.message}`, 'error');
    }
  }

  function validate() {
    const errors = [];
    const slugInput = el.querySelector('#slug');
    const slugBad = !SLUG_RE.test(inv.slug) || inv.slug.length < 3 || RESERVED.includes(inv.slug);
    slugInput.setAttribute('aria-invalid', String(slugBad));
    if (slugBad) errors.push('link minimal 3 karakter, hanya huruf kecil, angka, dan tanda hubung');
    if (!inv.data.couple.bride.name || !inv.data.couple.groom.name) errors.push('nama kedua mempelai');
    if (!inv.data.date) errors.push('waktu mulai acara');
    return errors;
  }

  async function save() {
    collect();
    const errors = validate();
    if (errors.length) return say(`Lengkapi dulu: ${errors.join('; ')}.`, 'error');
    const btn = el.querySelector('.savebar .btn-primary');
    btn.disabled = true;
    say('Menyimpan…');
    try {
      const isNew = !inv.id;
      const saved = await store.saveInvitation(inv);
      inv = { ...saved, data: { ...blankData(), ...saved.data } };
      dirty = false;
      if (isNew) {
        history.replaceState(null, '', `#/edit/${saved.id}`);
      }
      draw();
      say(inv.published ? 'Tersimpan dan sudah terbit.' : 'Tersimpan sebagai draf. Centang "Terbitkan" agar tamu bisa membuka link.', 'ok');
    } catch (e) {
      btn.disabled = false;
      say(`Gagal menyimpan: ${e.message}`, 'error');
    }
  }

  async function remove() {
    if (!confirm(`Hapus undangan /${inv.slug} beserta semua ucapannya? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await store.deleteInvitation(inv.id);
      dirty = false;
      location.hash = '#/';
    } catch (e) {
      say(`Gagal menghapus: ${e.message}`, 'error');
    }
  }

  // Peringatan bila meninggalkan halaman dengan perubahan belum disimpan
  window.onbeforeunload = () => (dirty ? true : undefined);
  window.addEventListener(
    'hashchange',
    () => {
      window.onbeforeunload = null;
    },
    { once: true },
  );

  draw();
}
