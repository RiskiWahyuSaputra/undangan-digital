import { label } from '../themes/index.js';
import { esc } from '../utils.js';
import { art } from '../art.js';

export function verse(data) {
  return {
    html: `
      <section class="section verse">
        <img class="verse-emblem" src="${art.back}" alt="" data-reveal="zoom" />
        <h2 class="script-title" data-reveal>${esc(label('verseTitle'))}</h2>
        <blockquote data-reveal>
          <p>${esc(data.verse.text)}</p>
          <cite>${esc(data.verse.source)}</cite>
        </blockquote>
      </section>`,
  };
}
