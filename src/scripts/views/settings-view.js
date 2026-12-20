export default function settingsViewTemplate() {
  return `
    <section class="settings-page">
      <header class="page-heading">
        <p class="page-eyebrow">Pengaturan</p>
        <h1 id="settings-heading" tabindex="-1">Aplikasi di Tanganmu</h1>
        <p>Atur cara StoryShare bekerja di perangkat ini.</p>
      </header>

      <section class="settings-group" aria-labelledby="appearance-settings-heading">
        <h2 id="appearance-settings-heading" class="settings-group-title">Tampilan</h2>

        <div class="settings-row">
          <div>
            <p class="settings-row-title">Mode gelap</p>
            <p id="theme-description" class="settings-row-desc">Gunakan tampilan yang lebih nyaman di lingkungan redup.</p>
          </div>
          <label class="switch" for="theme-toggle">
            <span class="visually-hidden">Aktifkan mode gelap</span>
            <input type="checkbox" id="theme-toggle" role="switch" aria-describedby="theme-description" />
            <span class="switch-track" aria-hidden="true"></span>
          </label>
        </div>

        <div class="settings-row">
          <div>
            <p class="settings-row-title">Kurangi animasi</p>
            <p id="reduced-motion-description" class="settings-row-desc">Batasi pergerakan dan transisi antarmuka.</p>
          </div>
          <label class="switch" for="reduced-motion-toggle">
            <span class="visually-hidden">Kurangi animasi</span>
            <input type="checkbox" id="reduced-motion-toggle" role="switch" aria-describedby="reduced-motion-description" />
            <span class="switch-track" aria-hidden="true"></span>
          </label>
        </div>
      </section>

      <section class="settings-group" aria-labelledby="pwa-settings-heading">
        <h2 id="pwa-settings-heading" class="settings-group-title">PWA &amp; Jaringan</h2>

        <div class="settings-row">
          <div>
            <p class="settings-row-title">Pasang aplikasi</p>
            <p class="settings-row-desc">Tambahkan StoryShare ke layar utama agar selalu dekat.</p>
          </div>
          <button type="button" id="settings-install-button" class="btn btn-secondary">Pasang</button>
        </div>

        <div class="settings-row">
          <div>
            <p class="settings-row-title">Cerita tertunda</p>
            <p id="pending-description" class="settings-row-desc">Memeriksa antrean...</p>
          </div>
          <button type="button" id="sync-now-button" class="btn btn-secondary">Sinkronkan</button>
        </div>

        <div class="settings-row settings-row--cache">
          <div>
            <p class="settings-row-title">Cache service worker</p>
            <p id="cache-description" class="settings-row-desc">Memeriksa penyimpanan...</p>
            <div class="cache-bar" role="progressbar" aria-label="Penggunaan penyimpanan" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
              <span id="cache-bar-fill" class="cache-bar-fill"></span>
            </div>
          </div>
          <button type="button" id="clear-cache-button" class="btn btn-secondary">Bersihkan Cache</button>
        </div>
      </section>

      <section class="settings-group" aria-labelledby="notification-settings-heading">
        <h2 id="notification-settings-heading" class="settings-group-title">Notifikasi</h2>

        <div class="settings-row">
          <div>
            <div class="settings-row-heading">
              <p class="settings-row-title">Cerita baru</p>
              <span id="notification-badge" class="settings-badge" aria-live="polite">Memeriksa</span>
            </div>
            <p id="notification-description" class="settings-row-desc">Memeriksa status notifikasi...</p>
          </div>
          <label class="switch" for="notification-toggle">
            <span class="visually-hidden">Aktifkan notifikasi cerita baru</span>
            <input type="checkbox" id="notification-toggle" role="switch" aria-describedby="notification-description" disabled />
            <span class="switch-track" aria-hidden="true"></span>
          </label>
        </div>
      </section>

      <p id="settings-status" class="form-status" role="status" aria-live="polite"></p>
    </section>
  `;
}
