import { label } from '../themes/index.js';
import { esc } from '../utils.js';

export function story(data) {
  if (!data.story?.length) return { html: '' };
  return {
    html: `
      <section class="section story">
        <h2 class="script-title" data-reveal>${esc(label('storyTitle'))}</h2>
        ${data.coverPhoto ? `<img class="story-photo" src="${esc(data.coverPhoto)}" alt="Foto ${esc(data.couple.short)}" loading="lazy" data-reveal="zoom" />` : ''}
        <ol class="timeline">
          ${data.story
            .map(
              (s) => `
            <li data-reveal>
              <h3>${esc(s.title)}</h3>
              <p>${esc(s.text)}</p>
            </li>`,
            )
            .join('')}
        </ol>
      </section>`,
  };
}
