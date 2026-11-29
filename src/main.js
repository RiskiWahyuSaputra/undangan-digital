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
import { data } from './data.js';
import { applyArt } from './art.js';
import { label } from './themes/index.js';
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

applyArt();
const app = document.querySelector('#app');
const built = sections.map((make) => make(data));
app.innerHTML = built.map((s) => s.html).join('');
built.forEach((s) => s.init?.(app));
initReveal(app);

document.title = `${label('weddingOf')} ${data.couple.short}`;
