let registrationPromise = null;
let deferredInstallPrompt = null;

export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return Promise.resolve(null);
  if (!registrationPromise) {
    registrationPromise = navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => null);
  }
  return registrationPromise;
}

export async function getServiceWorkerRegistration() {
  return registrationPromise || registerServiceWorker();
}

export function setupInstallPrompt() {
  const prompt = document.querySelector('#install-prompt');
  const installButton = document.querySelector('#install-app-button');
  const dismissButton = document.querySelector('#dismiss-install-button');
  const status = document.querySelector('#install-status');
  if (!prompt || !installButton || !dismissButton || !status) return;

  const hide = () => {
    prompt.hidden = true;
  };

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    prompt.hidden = false;
    status.textContent = 'Pasang StoryShare agar mudah dibuka dari layar utama.';
    window.dispatchEvent(new Event('storyshare:installavailable'));
  });

  installButton.addEventListener('click', async () => {
    if (!deferredInstallPrompt) {
      status.textContent = 'Browser ini belum menampilkan opsi instalasi. Coba gunakan Chrome atau Edge melalui HTTPS.';
      return;
    }
    deferredInstallPrompt.prompt();
    const result = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    status.textContent = result.outcome === 'accepted' ? 'StoryShare sedang dipasang.' : 'Instalasi dibatalkan.';
    if (result.outcome === 'accepted') hide();
  });

  dismissButton.addEventListener('click', hide);

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    hide();
  });
}

export async function requestInstall() {
  const installButton = document.querySelector('#install-app-button');
  if (installButton) installButton.click();
}

export function canInstall() {
  return Boolean(deferredInstallPrompt);
}

export function setupServiceWorkerMessages() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data?.type === 'NAVIGATE' && event.data.url) {
      const url = new URL(event.data.url);
      location.hash = url.hash || '#/';
    }
    if (event.data?.type === 'BACKGROUND_SYNC_COMPLETE') {
      window.dispatchEvent(new CustomEvent('storyshare:backgroundsync', { detail: event.data }));
    }
  });
}
