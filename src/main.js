import './styles/base.css';
import './styles/cover.css';
import './styles/music.css';
import { data } from './data.js';
import { cover } from './sections/cover.js';
import { hero } from './sections/hero.js';
import { music } from './sections/music.js';

// Tiap section mengembalikan { html, init? }. Urutan di sini = urutan di halaman.
const sections = [cover, hero, music];

const app = document.querySelector('#app');
const built = sections.map((make) => make(data));
app.innerHTML = built.map((s) => s.html).join('');
built.forEach((s) => s.init?.(app));

document.title = `${data.title} ${data.couple.short}`;
