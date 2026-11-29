import { label } from '../themes/index.js';
import { esc, icon } from '../utils.js';
import { scene } from '../scene.js';

function calendarUrl(data) {
  const fmt = (d) => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, '');
  const ev = data.events.at(-1);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Pernikahan ${data.couple.short}`,
    dates: `${fmt(data.date)}/${fmt(data.dateEnd)}`,
    location: `${ev.place}, ${ev.address}`,
    details: `${label('weddingOf')} ${data.couple.short}`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function hero(data) {
  return {
    html: `
      <section class="hero" id="hero" tabindex="-1">
        ${scene({ center: false })}
        <div class="hero-text">
          <p class="eyebrow">${esc(label('weddingOf'))}</p>
          <h2 class="hero-names">${esc(data.couple.groom.nick)}<span>&amp;</span>${esc(data.couple.bride.nick)}</h2>
          <p class="hero-date">${esc(data.dateLabel)}</p>
          <a class="btn" href="${calendarUrl(data)}" target="_blank" rel="noopener">${icon.calendar} Save the Date</a>
        </div>
      </section>`,
  };
}
