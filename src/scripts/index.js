import '../styles/styles.css';

import App from './pages/app';
import { registerServiceWorker, setupInstallPrompt, setupServiceWorkerMessages } from './utils/pwa';
import { setupTactileMotion } from './utils/motion';

window.addEventListener('load', () => {
  registerServiceWorker();
  setupInstallPrompt();
  setupServiceWorkerMessages();
  setupTactileMotion();
});

document.addEventListener('DOMContentLoaded', async () => {
  const app = new App({
    content: document.querySelector('#main-content'),
    drawerButton: document.querySelector('#drawer-button'),
    navigationDrawer: document.querySelector('#navigation-drawer'),
  });
  await app.renderPage({ focusContent: false });

  window.addEventListener('hashchange', async () => {
    await app.renderPage();
  });
});
