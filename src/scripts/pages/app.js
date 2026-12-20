import routes from '../routes/routes';
import { getActiveRoute } from '../routes/url-parser';
import { isAuthenticated, getAccessToken, getUserName, clearSession, escapeHtml } from '../utils';
import { syncPendingStories } from '../models/offline-sync';
import { animateNavigation, revealBento } from '../utils/motion';

const ICONS = {
  map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3.5 6.4 5.65-2.2 5.7 2.2 5.65-2.2v13.4l-5.65 2.2-5.7-2.2-5.65 2.2V6.4Z"/><path d="M9.15 4.2v13.4M14.85 6.4v13.4"/></svg>',
  add: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  saved: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 21 12 16.5 5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16Z"/></svg>',
  settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.82l.05.06a2 2 0 1 1-2.82 2.82l-.06-.05a1.7 1.7 0 0 0-1.82-.34 1.7 1.7 0 0 0-1 1.53V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1-1.53 1.7 1.7 0 0 0-1.82.34l-.06.05a2 2 0 1 1-2.82-2.82l.05-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.82l-.05-.06A2 2 0 1 1 7.03 4.3l.06.05A1.7 1.7 0 0 0 8.91 4a1.7 1.7 0 0 0 1-1.53V2.4a2 2 0 1 1 4 0v.07a1.7 1.7 0 0 0 1 1.53 1.7 1.7 0 0 0 1.82-.34l.06-.05a2 2 0 1 1 2.82 2.82l-.05.06A1.7 1.7 0 0 0 19.4 9c.25.59.83.98 1.51 1H21a2 2 0 1 1 0 4h-.09A1.7 1.7 0 0 0 19.4 15Z"/></svg>',
  user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  logout: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17l5-5-5-5M15 12H3M13 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5"/></svg>',
};

class App {
  #content = null;

  constructor({ content }) {
    this.#content = content;
    this.#setupConnectionSync();
  }

  #setupConnectionSync() {
    const banner = document.querySelector('#connection-status');
    const renderConnection = () => {
      banner.hidden = navigator.onLine;
      banner.textContent = navigator.onLine
        ? ''
        : 'Mode offline aktif. Cerita tersimpan dan antrian tetap aman di perangkat ini.';
    };
    renderConnection();

    window.addEventListener('offline', renderConnection);
    window.addEventListener('online', async () => {
      renderConnection();
      const result = await syncPendingStories(getAccessToken());
      if (result.sent && location.hash !== '#/settings') location.hash = '#/settings';
    });
  }

  #linkTemplate(link, mode) {
    const active = getActiveRoute() === link.route;
    const isAdd = link.route === '/add-story';
    const className = mode === 'rail' ? (isAdd ? 'rail-cta' : 'rail-item') : isAdd ? 'mobile-fab' : 'mobile-nav-item';
    const label = mode === 'rail' ? `<span class="rail-tooltip">${link.label}</span>` : `<span>${link.label}</span>`;

    return `<a class="${className}" href="${link.href}" ${active ? 'aria-current="page"' : ''} aria-label="${link.label}">
      ${ICONS[link.icon]}
      ${label}
    </a>`;
  }

  #renderNavigation() {
    const railList = document.querySelector('#nav-list');
    const mobileNavigation = document.querySelector('#mobile-navigation');
    const railSession = document.querySelector('#rail-session');
    const authenticated = isAuthenticated();

    const links = authenticated
      ? [
          { href: '#/add-story', label: 'Tulis', route: '/add-story', icon: 'add' },
          { href: '#/', label: 'Peta cerita', route: '/', icon: 'map' },
          { href: '#/saved', label: 'Tersimpan', route: '/saved', icon: 'saved' },
          { href: '#/settings', label: 'Pengaturan', route: '/settings', icon: 'settings' },
        ]
      : [
          { href: '#/login', label: 'Masuk', route: '/login', icon: 'user' },
          { href: '#/register', label: 'Daftar', route: '/register', icon: 'add' },
        ];

    railList.innerHTML = links.map((link) => `<li>${this.#linkTemplate(link, 'rail')}</li>`).join('');

    if (authenticated) {
      const name = getUserName() || 'Akun';
      const initials = name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();
      railSession.innerHTML = `
        <span class="rail-avatar" aria-label="${escapeHtml(name)}">${escapeHtml(initials || 'A')}</span>
        <button type="button" id="logout-button" class="rail-item rail-logout" aria-label="Keluar">${ICONS.logout}<span class="rail-tooltip">Keluar</span></button>
      `;
      railSession.querySelector('#logout-button')?.addEventListener('click', () => {
        clearSession();
        location.hash = '#/login';
      });
    } else {
      railSession.innerHTML = '';
    }

    mobileNavigation.innerHTML = authenticated
      ? [
          links.find((link) => link.route === '/'),
          links.find((link) => link.route === '/saved'),
          links.find((link) => link.route === '/add-story'),
          links.find((link) => link.route === '/settings'),
        ]
          .map((link) => this.#linkTemplate(link, 'mobile'))
          .join('') +
        `<button type="button" id="mobile-logout-button" class="mobile-nav-item" aria-label="Keluar">${ICONS.logout}<span>Keluar</span></button>`
      : links.map((link) => this.#linkTemplate(link, 'mobile')).join('');

    mobileNavigation.querySelector('#mobile-logout-button')?.addEventListener('click', () => {
      clearSession();
      location.hash = '#/login';
    });

    animateNavigation(document.querySelector('.rail-item[aria-current="page"], .rail-cta[aria-current="page"], .mobile-nav-item[aria-current="page"], .mobile-fab[aria-current="page"]'));
  }

  async renderPage({ focusContent = true } = {}) {
    const url = getActiveRoute();
    const route = routes[url];

    if (!route) {
      location.hash = '#/';
      return;
    }
    if (route.auth === 'required' && !isAuthenticated()) {
      location.hash = '#/login';
      return;
    }
    if (route.auth === 'guest-only' && isAuthenticated()) {
      location.hash = '#/';
      return;
    }

    this.#renderNavigation();
    const swapPage = () => {
      this.#content.innerHTML = route.page.render();
    };

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !prefersReducedMotion) {
      const transition = document.startViewTransition(swapPage);
      await transition.updateCallbackDone;
      await route.page.afterRender();
      try {
        await transition.finished;
      } catch {
        // Continue when a browser cancels or skips the transition.
      }
    } else {
      swapPage();
      await route.page.afterRender();
    }

    revealBento(this.#content);
    if (focusContent) this.#content.focus({ preventScroll: true });
  }
}

export default App;
