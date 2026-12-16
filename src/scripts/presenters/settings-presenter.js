import { getPendingStoryCount } from '../models/database';
import { syncPendingStories } from '../models/offline-sync';
import { getAccessToken } from '../utils';
import { disableNotifications, enableNotifications, getNotificationState } from '../utils/notifications';
import { requestInstall } from '../utils/pwa';
import { riseIn, staggerRise } from '../utils/motion';
import settingsViewTemplate from '../views/settings-view';

export default class SettingsPresenter {
  render() {
    return settingsViewTemplate();
  }

  async afterRender() {
    staggerRise(document.querySelectorAll('.settings-item'));
    this.#bindInstall();
    this.#bindSync();
    await Promise.all([this.#renderNotificationState(), this.#renderPendingState()]);
  }

  async #renderNotificationState() {
    const button = document.querySelector('#notification-toggle');
    const description = document.querySelector('#notification-description');
    const state = await getNotificationState();

    if (state === 'unsupported') {
      description.textContent = 'Browser ini belum mendukung push notification.';
      button.textContent = 'Tidak didukung';
      return;
    }
    if (state === 'denied') {
      description.textContent = 'Izin notifikasi diblokir. Ubah izin situs di browser untuk mengaktifkannya.';
      button.textContent = 'Izin diblokir';
      return;
    }

    const subscribed = state === 'subscribed';
    description.textContent = subscribed
      ? 'Kamu akan menerima kabar saat ada cerita baru.'
      : 'Aktifkan agar cerita baru bisa datang ke perangkatmu.';
    button.textContent = subscribed ? 'Nonaktifkan' : 'Aktifkan';
    button.disabled = false;
    button.setAttribute('aria-pressed', String(subscribed));
    button.onclick = () => this.#toggleNotifications(subscribed);
  }

  async #toggleNotifications(subscribed) {
    const button = document.querySelector('#notification-toggle');
    const status = document.querySelector('#settings-status');
    button.disabled = true;
    status.textContent = subscribed ? 'Menonaktifkan notifikasi...' : 'Mengaktifkan notifikasi...';

    const result = subscribed
      ? await disableNotifications(getAccessToken())
      : await enableNotifications(getAccessToken());

    status.textContent = result.message;
    riseIn(status);
    await this.#renderNotificationState();
  }

  #bindInstall() {
    document.querySelector('#settings-install-button').addEventListener('click', requestInstall);
  }

  #bindSync() {
    document.querySelector('#sync-now-button').addEventListener('click', async () => {
      const status = document.querySelector('#settings-status');
      const result = await syncPendingStories(getAccessToken());
      status.textContent = result.sent
        ? `${result.sent} cerita berhasil dikirim. ${result.remaining} tersisa.`
        : result.remaining
          ? `${result.remaining} cerita menunggu koneksi.`
          : 'Tidak ada cerita yang perlu dikirim.';
      riseIn(status);
      await this.#renderPendingState();
    });
  }

  async #renderPendingState() {
    const count = await getPendingStoryCount();
    document.querySelector('#pending-description').textContent = count
      ? `${count} cerita menunggu koneksi untuk dikirim.`
      : 'Tidak ada cerita yang menunggu koneksi.';
  }
}
