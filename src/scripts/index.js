import '../styles/styles.css';

import App from './pages/app';
import { registerServiceWorker, setupInstallPrompt, setupServiceWorkerMessages } from './utils/pwa';
import { setupTactileMotion } from './utils/motion';
import { initializeAppearance } from './utils/preferences';

initializeAppearance();

window.addEventListener('load', () => {
  registerServiceWorker();
  setupInstallPrompt();
  setupServiceWorkerMessages();
  setupTactileMotion();
});

document.addEventListener('DOMContentLoaded', async () => {
  const app = new App({
    content: document.querySelector('#main-content'),
  });
  await app.renderPage({ focusContent: false });

  window.addEventListener('hashchange', async () => {
    await app.renderPage();
  });
});
