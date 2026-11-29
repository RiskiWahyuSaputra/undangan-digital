import gsap from 'gsap';
import { label } from '../themes/index.js';
import { esc, icon } from '../utils.js';
import { scene } from '../scene.js';

function guestName() {
  const to = new URLSearchParams(location.search).get('to');
  return to ? to.trim().slice(0, 80) : '';
}

export function cover(data) {
  const guest = guestName();
  return {
    html: `
      <section class="cover" id="cover" role="dialog" aria-modal="true" aria-labelledby="cover-names">
        ${scene()}
        <div class="cover-text">
          <p class="eyebrow">${esc(label('weddingOf'))}</p>
          <h1 class="cover-names" id="cover-names">${esc(data.couple.groom.nick)} <span>&amp;</span> ${esc(data.couple.bride.nick)}</h1>
          <div class="cover-guest">
            <p>${esc(label('guestTo'))}</p>
            <strong>${guest ? esc(guest) : 'Tamu Undangan'}</strong>
          </div>
          <button class="btn" type="button" id="open-invitation">${icon.mail} ${esc(label('openButton'))}</button>
        </div>
      </section>`,
    init(root) {
      const el = root.querySelector('#cover');
      document.body.classList.add('locked');
      const q = (s) => el.querySelectorAll(s);
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!reduce) {
        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .from(q('.layer-back'), { scale: 1.2, opacity: 0, duration: 1.8 })
          .from(q('.layer-center'), { scale: 1.35, opacity: 0, duration: 1.4 }, '<0.2')
          .from(q('.layer-side-l'), { xPercent: -60, opacity: 0, duration: 1.3 }, '<0.3')
          .from(q('.layer-side-r'), { xPercent: 60, opacity: 0, duration: 1.3 }, '<')
          .from(q('.layer-front'), { yPercent: 50, opacity: 0, duration: 1.2 }, '<0.2')
          .from(q('.layer-extra'), { x: -40, y: 20, opacity: 0, duration: 2 }, '<')
          .from(q('.cover-text > *'), { y: 24, opacity: 0, stagger: 0.15, duration: 0.9 }, '-=0.8');
      }

      el.querySelector('#open-invitation').addEventListener('click', () => {
        document.dispatchEvent(new CustomEvent('invitation:open'));
        const done = () => {
          el.remove();
          document.body.classList.remove('locked');
          document.querySelector('#hero')?.focus({ preventScroll: true });
        };
        if (reduce) return done();
        gsap.timeline({ defaults: { ease: 'power2.inOut' }, onComplete: done })
          .to(q('.cover-text'), { opacity: 0, y: -20, duration: 0.5 })
          .to(q('.layer-center'), { scale: 2.6, opacity: 0, duration: 1.1 }, '<0.1')
          .to(q('.layer-side-l'), { xPercent: -80, duration: 1.1 }, '<')
          .to(q('.layer-side-r'), { xPercent: 80, duration: 1.1 }, '<')
          .to(q('.layer-front'), { yPercent: 70, duration: 1.1 }, '<')
          .to(q('.layer-back'), { scale: 1.3, duration: 1.1 }, '<')
          .to(el, { opacity: 0, duration: 0.6 }, '-=0.4');
      });
    },
  };
}
