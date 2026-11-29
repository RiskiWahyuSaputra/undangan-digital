import { esc } from '../utils.js';

export function verse(data) {
  return {
    html: `
      <section class="section verse">
        <img class="verse-castle" src="/img/layers/castle.svg" alt="" data-reveal="zoom" />
        <h2 class="script-title" data-reveal>With Love</h2>
        <blockquote data-reveal>
          <p>${esc(data.verse.text)}</p>
          <cite>${esc(data.verse.source)}</cite>
        </blockquote>
      </section>`,
  };
}
