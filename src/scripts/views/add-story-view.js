export default function addStoryViewTemplate() {
  return `
    <section class="add-story-page">
      <header class="page-heading">
        <p class="page-eyebrow">Cerita baru</p>
        <h1 id="add-story-heading" tabindex="-1">Bagikan Cerita</h1>
        <p>Tulis apa yang kamu lihat, tambahkan foto, lalu tandai lokasinya di peta.</p>
      </header>

      <form id="add-story-form" class="story-form composer-grid" novalidate>
        <section class="composer-panel composer-inputs" aria-label="Isi cerita">
          <div class="field">
            <label for="story-description">Deskripsi cerita</label>
            <textarea id="story-description" name="description" rows="5" required minlength="5" placeholder="Ceritakan apa yang kamu lihat di sana..."></textarea>
            <p class="field-error" id="story-description-error"></p>
          </div>

          <div class="field">
            <label for="story-photo">Foto cerita</label>
            <input type="file" id="story-photo" name="photo" accept="image/*" />
            <p class="field-hint">Format: JPG atau PNG, maksimal 1 MB.</p>
            <p class="field-error" id="story-photo-error"></p>
          </div>

          <div class="field">
            <span class="field-label-like">Atau ambil foto langsung dari kamera</span>
            <button type="button" id="open-camera-button" class="btn btn-secondary">Buka kamera</button>
            <div id="photo-preview" class="photo-preview" hidden>
              <img id="photo-preview-image" alt="Pratinjau foto yang dipilih" />
            </div>
          </div>
        </section>

        <fieldset class="field location-fieldset composer-panel">
          <legend>Lokasi cerita</legend>
          <p class="field-hint">Klik peta untuk memilih lokasi.</p>
          <div class="field-pair">
            <div class="field">
              <label for="story-lat">Latitude</label>
              <input type="text" id="story-lat" name="lat" readonly required placeholder="Pilih di peta" />
              <p class="field-error" id="story-lat-error"></p>
            </div>
            <div class="field">
              <label for="story-lon">Longitude</label>
              <input type="text" id="story-lon" name="lon" readonly required placeholder="Pilih di peta" />
              <p class="field-error" id="story-lon-error"></p>
            </div>
          </div>
          <div id="add-story-map" class="story-map story-map-form" role="application" aria-label="Peta untuk memilih lokasi cerita"></div>
          <p id="location-status" class="field-hint" aria-live="polite">Belum ada lokasi dipilih.</p>
        </fieldset>

        <div class="story-submit-row">
          <p id="submit-status" class="form-status" role="status" aria-live="polite"></p>
          <button type="submit" id="submit-story-button" class="btn btn-primary">Kirim cerita</button>
        </div>
      </form>
    </section>

    <dialog id="camera-dialog" class="camera-dialog" aria-labelledby="camera-dialog-title">
      <h2 id="camera-dialog-title">Ambil foto dengan kamera</h2>
      <video id="camera-video" autoplay playsinline muted></video>
      <p id="camera-error" class="field-error" role="alert"></p>
      <div class="camera-dialog-actions">
        <button type="button" id="capture-photo-button" class="btn btn-primary">Ambil foto</button>
        <button type="button" id="close-camera-button" class="btn btn-secondary">Batal</button>
      </div>
    </dialog>
  `;
}
