import { label } from '../themes/index.js';
import { esc } from '../utils.js';
import { theme } from '../themes/index.js';

export function verse(data) {
  if (!data.verse.text) return { html: '' };
  return {
    html: `
      <section class="section verse">
        <img class="verse-emblem verse-emblem-${theme.emblem}" src="${theme.art[theme.emblem]}" alt="" data-reveal="zoom" />
        <h2 class="script-title" data-reveal>${esc(label('verseTitle'))}</h2>
        <blockquote data-reveal>
          <p>${esc(data.verse.text)}</p>
          <cite>${esc(data.verse.source)}</cite>
        </blockquote>
      </section>`,
  };
}
