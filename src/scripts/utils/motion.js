import anime from 'animejs/lib/anime.es.js';

// Motion helper anime.js. Semua animasi dilewati bila pengguna memilih
// prefers-reduced-motion, supaya tetap ramah aksesibilitas.

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Elemen naik pelan sambil muncul, berurutan (stagger).
export function staggerRise(targets, { translateY = 16, stagger = 45, duration = 500 } = {}) {
  if (prefersReducedMotion() || !targets || !targets.length) return;
  anime({
    targets,
    translateY: [translateY, 0],
    opacity: [0, 1],
    duration,
    delay: anime.stagger(stagger, { start: 60 }),
    easing: 'easeOutQuad',
  });
}

// Muncul halus tanpa pergeseran posisi (untuk elemen Leaflet yang posisinya
// dikendalikan transform inline, mis. ikon marker).
export function fadeIn(targets, { stagger = 40, duration = 420 } = {}) {
  if (prefersReducedMotion() || !targets || !targets.length) return;
  anime({
    targets,
    opacity: [0, 1],
    duration,
    delay: anime.stagger(stagger, { start: 60 }),
    easing: 'easeOutQuad',
  });
}

// Konten muncul naik sedikit, dipakai untuk popup peta dan pesan status.
export function riseIn(target, { duration = 300 } = {}) {
  if (prefersReducedMotion() || !target) return;
  anime({
    targets: target,
    translateY: [10, 0],
    opacity: [0, 1],
    duration,
    easing: 'easeOutQuad',
  });
}

// Muncul membesar halus, dipakai untuk dialog kamera.
export function popIn(target, { duration = 240 } = {}) {
  if (prefersReducedMotion() || !target) return;
  anime({
    targets: target,
    scale: [0.96, 1],
    opacity: [0, 1],
    duration,
    easing: 'easeOutCubic',
  });
}
