import { theme } from '../themes/index.js';

// Tombol piringan musik. Musik baru diputar setelah tamu menekan "Buka Undangan"
// karena browser memblokir autoplay bersuara.
export function music() {
  if (!theme.music) return { html: '' };
  return {
    html: `
      <button class="music" id="music" type="button" aria-label="Putar musik" aria-pressed="false" hidden>
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="22" fill="#2c4569"/>
          <circle cx="24" cy="24" r="16" fill="none" stroke="#8aa3c6" stroke-width="1"/>
          <circle cx="24" cy="24" r="11" fill="none" stroke="#8aa3c6" stroke-width="1"/>
          <circle cx="24" cy="24" r="6" fill="#e3c587"/>
          <circle cx="24" cy="24" r="2" fill="#2c4569"/>
        </svg>
      </button>`,
    init(root) {
      const btn = root.querySelector('#music');
      const audio = new Audio(theme.music);
      audio.loop = true;
      audio.volume = 0.6;
      let wanted = false;

      const sync = () => {
        const playing = !audio.paused;
        btn.classList.toggle('is-playing', playing);
        btn.setAttribute('aria-pressed', String(playing));
        btn.setAttribute('aria-label', playing ? 'Jeda musik' : 'Putar musik');
      };
      audio.addEventListener('play', sync);
      audio.addEventListener('pause', sync);
      audio.addEventListener('error', () => btn.remove());

      const play = () => audio.play().catch(() => {});

      document.addEventListener('invitation:open', () => {
        btn.hidden = false;
        wanted = true;
        play();
      });
      btn.addEventListener('click', () => {
        wanted = audio.paused;
        wanted ? play() : audio.pause();
      });
      // Berhenti saat tab ditinggal, lanjut lagi saat kembali.
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) audio.pause();
        else if (wanted) play();
      });
    },
  };
}
