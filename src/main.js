import './styles/base.css';
import { data } from './data.js';

// Tiap section mengembalikan { html, init? }. Urutan di sini = urutan di halaman.
const sections = [];

const app = document.querySelector('#app');
const built = sections.map((make) => make(data));
app.innerHTML = built.map((s) => s.html).join('');
built.forEach((s) => s.init?.(app));

document.title = `${data.title} ${data.couple.short}`;
