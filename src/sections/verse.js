import { esc } from '../utils.js';
import { art } from '../art.js';

export function verse(data) {
  return {
    html: `
      <section class="section verse">
        <img class="verse-castle" src="${art.castle}" alt="" data-reveal="zoom" />
        <h2 class="script-title" data-reveal>With Love</h2>
        <blockquote data-reveal>
          <p>${esc(data.verse.text)}</p>
          <cite>${esc(data.verse.source)}</cite>
        </blockquote>
      </section>`,
  };
}
