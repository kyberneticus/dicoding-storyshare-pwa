export default function settingsViewTemplate() {
  return `
    <section class="settings-page container">
      <header class="page-heading">
        <p class="page-eyebrow">Pengaturan</p>
        <h1 id="settings-heading" tabindex="-1">Aplikasi di Tanganmu</h1>
        <p>Atur cara StoryShare bekerja di perangkat ini.</p>
      </header>

      <div class="settings-list">
        <section class="settings-item" aria-labelledby="notifications-heading">
          <div>
            <p class="settings-kicker">Notifikasi</p>
            <h2 id="notifications-heading">Cerita baru</h2>
            <p id="notification-description">Memeriksa status notifikasi...</p>
          </div>
          <button type="button" id="notification-toggle" class="btn btn-secondary" aria-pressed="false" disabled>Memeriksa</button>
        </section>

        <section class="settings-item" aria-labelledby="install-heading">
          <div>
            <p class="settings-kicker">Instalasi</p>
            <h2 id="install-heading">Pasang aplikasi</h2>
            <p>Tambahkan StoryShare ke layar utama agar selalu dekat.</p>
          </div>
          <button type="button" id="settings-install-button" class="btn btn-secondary">Pasang</button>
        </section>

        <section class="settings-item" aria-labelledby="offline-heading">
          <div>
            <p class="settings-kicker">Mode offline</p>
            <h2 id="offline-heading">Cerita tertunda</h2>
            <p id="pending-description">Memeriksa antrian...</p>
          </div>
          <button type="button" id="sync-now-button" class="btn btn-secondary">Sinkronkan</button>
        </section>
      </div>

      <p id="settings-status" class="form-status" role="status" aria-live="polite"></p>
    </section>
  `;
}
