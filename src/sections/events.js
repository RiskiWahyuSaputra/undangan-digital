import { label } from '../themes/index.js';
import { esc, icon } from '../utils.js';

export function events(data) {
  if (!data.events.length) return { html: '' };
  const cards = data.events
    .map(
      (ev) => `
        <article class="event card" data-reveal>
          <h3 class="script-title">${esc(ev.name)}</h3>
          <hr class="divider" />
          <p class="event-day">${esc(ev.day)}</p>
          <p class="event-time">${esc(ev.time)}</p>
          <p class="event-place"><strong>${esc(ev.place)}</strong><br />${esc(ev.address)}</p>
          ${ev.maps ? `<a class="btn" href="${esc(ev.maps)}" target="_blank" rel="noopener">${icon.pin} Lokasi Acara</a>` : ''}
        </article>`,
    )
    .join('');
  return {
    html: `
      <section class="section events">
        <p class="eyebrow" data-reveal>${esc(label('eventsEyebrow'))}</p>
        <h2 class="script-title" data-reveal>${esc(label('eventsTitle'))}</h2>
        <div class="events-list">${cards}</div>
      </section>`,
  };
}
