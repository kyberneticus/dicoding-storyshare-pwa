import anime from 'animejs/lib/anime.es.js';

function prefersReducedMotion() {
  return document.documentElement.classList.contains('reduced-motion') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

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

export async function exitAppPage(scope) {
  if (prefersReducedMotion() || !scope?.children.length) return;
  scope.getAnimations().forEach((animation) => animation.cancel());
  const animation = scope.animate(
    [
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-8px)' },
    ],
    { duration: 130, easing: 'ease-out', fill: 'both' }
  );
  try {
    await animation.finished;
  } catch {
    // Route changes can interrupt a previous transition.
  }
  animation.cancel();
}

export function enterAppPage(scope) {
  if (prefersReducedMotion() || !scope) return;
  scope.animate(
    [
      { opacity: 0, transform: 'translateY(14px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    { duration: 360, easing: 'cubic-bezier(.22, 1, .36, 1)' }
  );
}

export function revealBento(scope) {
  if (prefersReducedMotion() || !scope) return;

  const heading = scope.querySelector('.page-heading, .view-header, .detail-header, .auth-page > .page-eyebrow');
  const tiles = scope.querySelectorAll(
    '.home-layout > *, .auth-form, .story-form, .settings-item, .saved-controls, .detail-layout > *'
  );

  if (heading) {
    anime({
      targets: heading,
      opacity: [0, 1],
      translateY: [18, 0],
      duration: 460,
      easing: 'easeOutCubic',
    });
  }

  if (tiles.length) {
    anime({
      targets: tiles,
      opacity: [0, 1],
      translateY: [22, 0],
      scale: [0.985, 1],
      delay: anime.stagger(75, { start: 90 }),
      duration: 620,
      easing: 'easeOutCubic',
    });
  }
}

export function animateNavigation(activeLink) {
  if (prefersReducedMotion() || !activeLink) return;
  anime({
    targets: activeLink,
    opacity: [0.4, 1],
    scale: [0.82, 1],
    duration: 440,
    easing: 'easeOutElastic(1, .55)',
  });
}

export function setupTactileMotion() {
  if (prefersReducedMotion() || document.documentElement.dataset.tactileMotionReady) return;
  document.documentElement.dataset.tactileMotionReady = 'true';

  document.addEventListener('click', (event) => {
    const control = event.target.closest('.btn, .rail-item, .rail-cta, .mobile-nav-item, .mobile-fab, .save-story-button, .delete-saved-button, .install-dismiss');
    if (!control || control.disabled) return;

    const box = control.getBoundingClientRect();
    const ripple = document.createElement('span');
    const diameter = Math.max(box.width, box.height) * 1.6;
    ripple.className = 'motion-ripple';
    ripple.style.width = `${diameter}px`;
    ripple.style.height = `${diameter}px`;
    ripple.style.left = `${event.clientX - box.left - diameter / 2}px`;
    ripple.style.top = `${event.clientY - box.top - diameter / 2}px`;
    control.appendChild(ripple);

    anime({
      targets: ripple,
      scale: [0, 1],
      opacity: [0.3, 0],
      duration: 540,
      easing: 'easeOutQuad',
      complete: () => ripple.remove(),
    });
  });
}
