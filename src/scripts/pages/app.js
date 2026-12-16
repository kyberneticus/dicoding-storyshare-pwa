import routes from '../routes/routes';
import { getActiveRoute } from '../routes/url-parser';
import { isAuthenticated, getAccessToken, getUserName, clearSession, escapeHtml } from '../utils';
import { syncPendingStories } from '../models/offline-sync';
import { animateNavigation, revealBento } from '../utils/motion';

class App {
  #content = null;
  #drawerButton = null;
  #navigationDrawer = null;

  constructor({ navigationDrawer, drawerButton, content }) {
    this.#content = content;
    this.#drawerButton = drawerButton;
    this.#navigationDrawer = navigationDrawer;
    this.#setupDrawer();
    this.#setupConnectionSync();
  }

  #setupDrawer() {
    this.#drawerButton.addEventListener('click', () => {
      const isOpen = this.#navigationDrawer.classList.toggle('open');
      this.#drawerButton.setAttribute('aria-expanded', String(isOpen));
    });

    document.body.addEventListener('click', (event) => {
      if (!this.#navigationDrawer.contains(event.target) && !this.#drawerButton.contains(event.target)) {
        this.#closeDrawer();
      }
      this.#navigationDrawer.querySelectorAll('a, button').forEach((element) => {
        if (element.contains(event.target)) this.#closeDrawer();
      });
    });
  }

  #setupConnectionSync() {
    const banner = document.querySelector('#connection-status');
    const renderConnection = () => {
      banner.hidden = navigator.onLine;
      banner.textContent = navigator.onLine ? '' : 'Kamu sedang offline. Cerita tersimpan dan antrian tetap aman di perangkat ini.';
    };
    renderConnection();

    window.addEventListener('offline', renderConnection);
    window.addEventListener('online', async () => {
      renderConnection();
      const result = await syncPendingStories(getAccessToken());
      if (result.sent && location.hash !== '#/settings') location.hash = '#/settings';
    });
  }

  #closeDrawer() {
    this.#navigationDrawer.classList.remove('open');
    this.#drawerButton.setAttribute('aria-expanded', 'false');
  }

  #renderNavigation() {
    const navList = document.querySelector('#nav-list');
    const authenticated = isAuthenticated();
    const activeRoute = getActiveRoute();

    const links = authenticated
      ? [
          { href: '#/', label: 'Peta', route: '/' },
          { href: '#/add-story', label: 'Tulis', route: '/add-story' },
          { href: '#/saved', label: 'Tersimpan', route: '/saved' },
          { href: '#/settings', label: 'Pengaturan', route: '/settings' },
        ]
      : [
          { href: '#/login', label: 'Masuk', route: '/login' },
          { href: '#/register', label: 'Daftar', route: '/register' },
        ];

    const sessionItem = authenticated
      ? `<li class="nav-session">
          <span class="nav-user-name">${escapeHtml(getUserName() || 'Akun')}</span>
          <button type="button" id="logout-button" class="nav-logout">Keluar</button>
        </li>`
      : '';

    navList.innerHTML =
      links
        .map(
          (link) =>
            `<li><a href="${link.href}" ${activeRoute === link.route ? 'aria-current="page"' : ''}>${link.label}</a></li>`
        )
        .join('') + sessionItem;

    navList.querySelector('#logout-button')?.addEventListener('click', () => {
      clearSession();
      location.hash = '#/login';
    });

    animateNavigation(navList.querySelector('[aria-current="page"]'));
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
