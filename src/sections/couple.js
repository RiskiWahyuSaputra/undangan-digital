import { esc, icon } from '../utils.js';

function person(p, side) {
  return `
    <article class="person person-${side}">
      <div class="person-frame" data-reveal="${side}">
        <img src="${esc(p.photo)}" alt="Foto ${esc(p.name)}" loading="lazy" />
      </div>
      <div class="person-info" data-reveal>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.parents)}</p>
        ${p.instagram ? `<a class="person-ig" href="${esc(p.instagram)}" target="_blank" rel="noopener" aria-label="Instagram ${esc(p.nick)}">${icon.instagram}</a>` : ''}
      </div>
    </article>`;
}

export function couple(data) {
  return {
    html: `
      <section class="section couple">
        ${data.opening ? `<p class="couple-opening" data-reveal>${esc(data.opening)}</p>` : ''}
        ${person(data.couple.bride, 'right')}
        <p class="couple-amp" data-reveal="zoom" aria-hidden="true">&amp;</p>
        ${person(data.couple.groom, 'left')}
      </section>`,
  };
}
