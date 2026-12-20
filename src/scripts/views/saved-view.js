import { escapeHtml, showFormattedDate } from '../utils';

export function savedStoryTemplate(story) {
  return `
    <article class="saved-story" data-story-id="${escapeHtml(story.id)}">
      <div class="saved-story-media">
        <img
          class="saved-story-image"
          src="${escapeHtml(story.photoUrl)}"
          alt="Foto cerita oleh ${escapeHtml(story.name)}"
          loading="lazy"
        />
        <span class="saved-story-chip">Tersimpan</span>
        <button type="button" class="delete-saved-button" data-story-id="${escapeHtml(story.id)}" aria-label="Hapus cerita ${escapeHtml(story.name)} dari koleksi">Hapus</button>
      </div>
      <div class="saved-story-body">
        <p class="saved-story-name">${escapeHtml(story.name)}</p>
        <p class="saved-story-description">${escapeHtml(story.description)}</p>
        <div class="saved-story-footer">
          <span>${escapeHtml(showFormattedDate(story.savedAt))}</span>
          <a href="#/story/${escapeHtml(story.id)}">Buka cerita</a>
        </div>
      </div>
    </article>
  `;
}

export default function savedViewTemplate() {
  return `
    <section class="saved-page">
      <header class="view-header">
        <div class="view-title-group">
          <p class="page-eyebrow">Arsip pribadi</p>
          <h1 id="saved-heading" tabindex="-1">Tersimpan &amp; Offline</h1>
          <p class="view-subtitle">Cerita favorit yang tetap dapat dibaca ketika koneksi tidak tersedia.</p>
        </div>
        <span id="saved-count" class="home-status-pill" aria-live="polite"><span></span>Memuat koleksi</span>
      </header>

      <div class="saved-controls" aria-label="Atur cerita tersimpan">
        <label for="saved-search">Cari koleksi</label>
        <input type="search" id="saved-search" placeholder="Cari nama atau isi cerita" />
        <label for="saved-sort">Urutkan</label>
        <select id="saved-sort">
          <option value="newest">Terbaru disimpan</option>
          <option value="oldest">Terlama disimpan</option>
          <option value="name">Nama A sampai Z</option>
        </select>
      </div>

      <p id="saved-status" class="form-status" role="status" aria-live="polite"></p>
      <div id="saved-list" class="saved-list"></div>
    </section>
  `;
}

export function savedEmptyTemplate() {
  return `
    <div class="story-list-empty">
      <p>Koleksimu masih kosong. Simpan cerita dari beranda untuk membacanya lagi kapan saja.</p>
      <a class="btn btn-primary" href="#/">Cari cerita</a>
    </div>
  `;
}
