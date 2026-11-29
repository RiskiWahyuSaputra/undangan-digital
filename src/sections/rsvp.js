import { label } from '../themes/index.js';
import { esc } from '../utils.js';
import { store as db } from '../lib/store.js';

const LABEL = { hadir: 'Hadir', tidak: 'Tidak Hadir', ragu: 'Masih Ragu' };
const PAGE = 5;
const LOCAL_KEY = 'undangan-ucapan';

// Penyimpanan ucapan: database (undangan dari dashboard), Google Apps Script bila
// endpoint diisi, selain itu localStorage (mode demo).
function store(endpoint, invitationId) {
  if (invitationId) {
    return {
      list: () => db.listWishes(invitationId),
      add: (w) => db.addWish(invitationId, w),
    };
  }
  if (!endpoint) {
    const read = () => JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
    return {
      list: async () => read(),
      add: async (w) => localStorage.setItem(LOCAL_KEY, JSON.stringify([w, ...read()])),
    };
  }
  return {
    async list() {
      const res = await fetch(endpoint);
      const json = await res.json();
      return json.wishes || [];
    },
    async add(w) {
      // Tanpa header Content-Type agar tidak memicu preflight CORS di Apps Script.
      const res = await fetch(endpoint, { method: 'POST', body: JSON.stringify(w) });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || 'Gagal mengirim');
    },
  };
}

function timeAgo(iso) {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso)) / 1000));
  const steps = [
    [31536000, 'tahun'],
    [2592000, 'bulan'],
    [604800, 'minggu'],
    [86400, 'hari'],
    [3600, 'jam'],
    [60, 'menit'],
  ];
  for (const [sec, label] of steps) if (s >= sec) return `${Math.floor(s / sec)} ${label} lalu`;
  return 'baru saja';
}

export function rsvp(data) {
  const guest = new URLSearchParams(location.search).get('to') || '';
  return {
    html: `
      <section class="section rsvp" id="rsvp">
        <div class="card rsvp-card" data-reveal>
          <h2 class="script-title">${esc(label('rsvpTitle'))}</h2>
          <p class="rsvp-intro">Berikan ucapan dan doa restu, serta konfirmasi kehadiran Anda.</p>
          <div class="rsvp-stats" aria-live="polite">
            <span class="stat-hadir"><b data-stat="hadir">0</b> Hadir</span>
            <span class="stat-tidak"><b data-stat="tidak">0</b> Tidak Hadir</span>
          </div>
          <form class="rsvp-form" novalidate>
            <label class="sr-only" for="rsvp-name">Nama</label>
            <input id="rsvp-name" name="name" placeholder="Nama" maxlength="60" autocomplete="name" required value="${esc(guest.slice(0, 60))}" />
            <label class="sr-only" for="rsvp-message">Ucapan</label>
            <textarea id="rsvp-message" name="message" placeholder="Ucapan & doa" maxlength="500" rows="4" required></textarea>
            <label class="sr-only" for="rsvp-attend">Konfirmasi kehadiran</label>
            <select id="rsvp-attend" name="attend" required>
              <option value="" disabled selected>Konfirmasi kehadiran</option>
              <option value="hadir">Hadir</option>
              <option value="tidak">Tidak Hadir</option>
              <option value="ragu">Masih Ragu</option>
            </select>
            <p class="rsvp-msg" role="status"></p>
            <button class="btn" type="submit">Kirim</button>
          </form>
          <ul class="wishes" aria-label="Daftar ucapan"></ul>
          <button class="wishes-more" type="button" hidden>Lihat ucapan lainnya</button>
        </div>
      </section>`,
    init(root) {
      const wishesDb = store(data.rsvpEndpoint, data._id);
      const el = root.querySelector('#rsvp');
      const form = el.querySelector('form');
      const msg = el.querySelector('.rsvp-msg');
      const listEl = el.querySelector('.wishes');
      const more = el.querySelector('.wishes-more');
      let wishes = [];
      let shown = PAGE;

      const render = () => {
        const counts = { hadir: 0, tidak: 0 };
        wishes.forEach((w) => w.attend in counts && counts[w.attend]++);
        Object.entries(counts).forEach(([k, v]) => (el.querySelector(`[data-stat="${k}"]`).textContent = v));
        listEl.innerHTML = wishes.length
          ? wishes
              .slice(0, shown)
              .map(
                (w) => `
            <li class="wish">
              <div class="wish-head">
                <strong>${esc(w.name)}</strong>
                <span class="badge badge-${esc(w.attend)}">${LABEL[w.attend] || ''}</span>
              </div>
              <p>${esc(w.message)}</p>
              <time datetime="${esc(w.time)}">${timeAgo(w.time)}</time>
            </li>`,
              )
              .join('')
          : '<li class="wish-empty">Belum ada ucapan. Jadilah yang pertama.</li>';
        more.hidden = shown >= wishes.length;
      };

      const load = async () => {
        try {
          wishes = await wishesDb.list();
        } catch {
          listEl.innerHTML = '<li class="wish-empty">Ucapan belum bisa dimuat.</li>';
          return;
        }
        render();
      };

      more.addEventListener('click', () => {
        shown += PAGE;
        render();
      });

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(form));
        const wish = {
          name: String(f.name || '').trim(),
          message: String(f.message || '').trim(),
          attend: f.attend,
          time: new Date().toISOString(),
        };
        if (!wish.name || !wish.message || !wish.attend) {
          msg.textContent = 'Mohon isi nama, ucapan, dan konfirmasi kehadiran.';
          msg.dataset.state = 'error';
          return;
        }
        const btn = form.querySelector('button');
        btn.disabled = true;
        btn.textContent = 'Mengirim…';
        try {
          await wishesDb.add(wish);
          wishes = [wish, ...wishes];
          shown = Math.max(shown, PAGE);
          render();
          form.message.value = '';
          msg.textContent = 'Terima kasih, ucapan Anda sudah terkirim.';
          msg.dataset.state = 'ok';
        } catch {
          msg.textContent = 'Gagal mengirim. Periksa koneksi lalu coba lagi.';
          msg.dataset.state = 'error';
        } finally {
          btn.disabled = false;
          btn.textContent = 'Kirim';
        }
      });

      load();
    },
  };
}
