import { getPendingStoryCount } from '../models/database';
import { syncPendingStories } from '../models/offline-sync';
import { getAccessToken } from '../utils';
import { disableNotifications, enableNotifications, getNotificationState } from '../utils/notifications';
import { applyReducedMotion, applyTheme, getPreferences, savePreferences } from '../utils/preferences';
import { requestInstall } from '../utils/pwa';
import { riseIn, staggerRise } from '../utils/motion';
import settingsViewTemplate from '../views/settings-view';

function formatBytes(value) {
  if (!Number.isFinite(value)) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const unit = value === 0 ? 0 : Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1);
  const amount = value / 1024 ** unit;
  return `${amount.toLocaleString('id-ID', { maximumFractionDigits: unit ? 1 : 0 })} ${units[unit]}`;
}

export default class SettingsPresenter {
  render() {
    return settingsViewTemplate();
  }

  async afterRender() {
    staggerRise(document.querySelectorAll('.settings-group'));
    this.#bindAppearance();
    this.#bindInstall();
    this.#bindSync();
    this.#bindCacheCleanup();
    await Promise.all([this.#renderNotificationState(), this.#renderPendingState(), this.#renderCacheState()]);
  }

  #announce(message) {
    const status = document.querySelector('#settings-status');
    status.textContent = message;
    riseIn(status);
  }

  #bindAppearance() {
    const preferences = getPreferences();
    const themeToggle = document.querySelector('#theme-toggle');
    const reducedMotionToggle = document.querySelector('#reduced-motion-toggle');

    themeToggle.checked = document.documentElement.dataset.theme === 'dark';
    reducedMotionToggle.checked = preferences.reducedMotion === true;

    themeToggle.addEventListener('change', () => {
      const theme = themeToggle.checked ? 'dark' : 'light';
      savePreferences({ theme });
      applyTheme(theme);
      this.#announce(`Mode ${theme === 'dark' ? 'gelap' : 'terang'} aktif.`);
    });

    reducedMotionToggle.addEventListener('change', () => {
      const reducedMotion = reducedMotionToggle.checked;
      savePreferences({ reducedMotion });
      applyReducedMotion(reducedMotion);
      this.#announce(reducedMotion ? 'Animasi dikurangi.' : 'Animasi diaktifkan kembali.');
    });
  }

  async #renderNotificationState() {
    const toggle = document.querySelector('#notification-toggle');
    const description = document.querySelector('#notification-description');
    const badge = document.querySelector('#notification-badge');
    const state = await getNotificationState();

    toggle.onchange = null;
    toggle.checked = false;
    toggle.disabled = true;
    badge.dataset.state = 'muted';

    if (state === 'unsupported') {
      description.textContent = 'Browser ini belum mendukung push notification.';
      badge.textContent = 'Tidak tersedia';
      return;
    }
    if (state === 'denied') {
      description.textContent = 'Izin notifikasi diblokir. Aktifkan kembali dari pengaturan situs di browser.';
      badge.textContent = 'Diblokir';
      return;
    }

    const subscribed = state === 'subscribed';
    toggle.checked = subscribed;
    toggle.disabled = false;
    badge.dataset.state = subscribed ? 'active' : 'inactive';
    badge.textContent = subscribed ? 'Aktif' : 'Nonaktif';
    description.textContent = subscribed
      ? 'Kamu akan menerima kabar saat ada cerita baru.'
      : 'Aktifkan agar cerita baru bisa datang ke perangkatmu.';
    toggle.onchange = () => this.#toggleNotifications(toggle.checked);
  }

  async #toggleNotifications(enable) {
    const toggle = document.querySelector('#notification-toggle');
    toggle.disabled = true;
    this.#announce(enable ? 'Mengaktifkan notifikasi...' : 'Menonaktifkan notifikasi...');

    const result = enable
      ? await enableNotifications(getAccessToken())
      : await disableNotifications(getAccessToken());

    this.#announce(result.message);
    await this.#renderNotificationState();
  }

  #bindInstall() {
    document.querySelector('#settings-install-button').addEventListener('click', requestInstall);
  }

  #bindSync() {
    document.querySelector('#sync-now-button').addEventListener('click', async () => {
      const result = await syncPendingStories(getAccessToken());
      this.#announce(
        result.sent
          ? `${result.sent} cerita berhasil dikirim. ${result.remaining} tersisa.`
          : result.remaining
            ? `${result.remaining} cerita menunggu koneksi.`
            : 'Tidak ada cerita yang perlu dikirim.'
      );
      await this.#renderPendingState();
    });
  }

  #bindCacheCleanup() {
    document.querySelector('#clear-cache-button').addEventListener('click', async () => {
      if (!('caches' in window)) return;
      const cacheNames = await caches.keys();
      const removable = cacheNames.filter((name) => name.includes('-runtime') || name.includes('-stories'));
      await Promise.all(removable.map((name) => caches.delete(name)));
      this.#announce(removable.length ? `${removable.length} cache runtime dibersihkan.` : 'Tidak ada cache runtime untuk dibersihkan.');
      await this.#renderCacheState();
    });
  }

  async #renderPendingState() {
    const count = await getPendingStoryCount();
    document.querySelector('#pending-description').textContent = count
      ? `${count} cerita menunggu koneksi untuk dikirim.`
      : 'Tidak ada cerita yang menunggu koneksi.';
  }

  async #renderCacheState() {
    const description = document.querySelector('#cache-description');
    const clearButton = document.querySelector('#clear-cache-button');
    const progress = document.querySelector('.cache-bar');
    const fill = document.querySelector('#cache-bar-fill');

    if (!navigator.storage?.estimate || !('caches' in window)) {
      description.textContent = 'Tidak tersedia di browser ini.';
      clearButton.disabled = true;
      fill.style.width = '0%';
      progress.setAttribute('aria-valuenow', '0');
      return;
    }

    try {
      const [estimate, cacheNames] = await Promise.all([navigator.storage.estimate(), caches.keys()]);
      const usage = estimate.usage || 0;
      const quota = estimate.quota || 0;
      const percentage = quota ? Math.min(100, Math.round((usage / quota) * 100)) : 0;
      description.textContent = `${formatBytes(usage)} digunakan dari ${formatBytes(quota)} · ${cacheNames.length} cache aktif.`;
      fill.style.width = `${percentage}%`;
      progress.setAttribute('aria-valuenow', String(percentage));
      clearButton.disabled = false;
    } catch {
      description.textContent = 'Tidak tersedia di browser ini.';
      clearButton.disabled = true;
      fill.style.width = '0%';
      progress.setAttribute('aria-valuenow', '0');
    }
  }
}
