import './styles/base.css';
import './styles/cover.css';
import './styles/music.css';
import './styles/couple.css';
import './styles/countdown.css';
import './styles/events.css';
import './styles/story.css';
import './styles/gift.css';
import './styles/rsvp.css';
import './styles/closing.css';
import './themes/klasik/theme.css';
import './themes/jawa/theme.css';
import { applyArt } from './art.js';
import { label, setupTheme } from './themes/index.js';
import { loadInvitation } from './lib/invitation.js';
import { cover } from './sections/cover.js';
import { hero } from './sections/hero.js';
import { music } from './sections/music.js';
import { verse } from './sections/verse.js';
import { couple } from './sections/couple.js';
import { countdown } from './sections/countdown.js';
import { events } from './sections/events.js';
import { story } from './sections/story.js';
import { gallery } from './sections/gallery.js';
import { gift } from './sections/gift.js';
import { rsvp } from './sections/rsvp.js';
import { closing } from './sections/closing.js';
import { initReveal } from './reveal.js';

// Tiap section mengembalikan { html, init? }. Urutan di sini = urutan di halaman.
const sections = [cover, hero, verse, couple, countdown, events, story, gallery, gift, rsvp, closing, music];

const app = document.querySelector('#app');

function notFound(message) {
  document.documentElement.dataset.theme = 'klasik';
  app.innerHTML = `
    <section class="section not-found">
      <h1 class="script-title">Undangan tidak ditemukan</h1>
      <p>${message}</p>
    </section>`;
}

async function boot() {
  let data;
  try {
    data = await loadInvitation();
  } catch {
    return notFound('Undangan belum bisa dimuat. Periksa koneksi lalu muat ulang halaman.');
  }
  if (!data) return notFound('Periksa kembali link undangan yang Anda terima.');

  setupTheme(data);
  applyArt();
  const built = sections.map((make) => make(data));
  app.innerHTML = built.map((s) => s.html).join('');
  built.forEach((s) => s.init?.(app));
  initReveal(app);
  document.title = `${label('weddingOf')} ${data.couple.short}`;
}

boot();
