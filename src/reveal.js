import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Elemen ber-atribut data-reveal muncul halus saat masuk layar.
// Nilai atribut: up (bawaan), left, right, zoom.
export function initReveal(root) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const from = {
    up: { y: 40 },
    left: { x: -50 },
    right: { x: 50 },
    zoom: { scale: 0.85 },
  };
  root.querySelectorAll('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      ...(from[el.dataset.reveal] || from.up),
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });
}
