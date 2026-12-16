import { escapeHtml } from '../utils';

export function storyEntryTemplate(story, index) {
  return `
    <article class="story-entry" data-story-id="${escapeHtml(story.id)}">
      <button type="button" class="story-card" data-index="${index}">
        <span class="story-card-image-wrap">
          <img class="story-card-image" src="${escapeHtml(story.photoUrl)}" alt="Foto cerita oleh ${escapeHtml(story.name)}" loading="lazy" />
        </span>
        <span class="story-card-body">
          <span class="story-card-name">${escapeHtml(story.name)}</span>
          <span class="story-card-date">${escapeHtml(story.dateLabel)}</span>
          <span class="story-card-description">${escapeHtml(story.description)}</span>
        </span>
      </button>
      <button type="button" class="save-story-button" data-story-id="${escapeHtml(story.id)}" aria-pressed="false">
        Simpan
      </button>
    </article>
  `;
}

export default function homeViewTemplate() {
  return `
    <section class="home-page container">
      <header class="page-heading">
        <p class="page-eyebrow">Peta cerita</p>
        <h1 id="home-heading" tabindex="-1">Cerita dari Banyak Tempat</h1>
        <p>Setiap titik di peta menyimpan cerita yang ditinggalkan seseorang. Klik salah satu untuk ikut ke sana.</p>
      </header>

      <p id="story-status" class="form-status" role="status" aria-live="polite"></p>

      <div class="home-layout">
        <section class="story-list-panel" aria-labelledby="story-list-heading">
          <div class="panel-heading">
            <h2 id="story-list-heading">Catatan terbaru</h2>
            <span id="story-count" aria-live="polite"></span>
          </div>
          <div id="story-list" class="story-list"></div>
        </section>

        <section class="map-panel" aria-labelledby="story-map-heading">
          <h2 id="story-map-heading" class="visually-hidden">Peta lokasi cerita</h2>
          <div id="story-map" class="story-map" role="application" aria-label="Peta lokasi cerita dengan marker"></div>
          <p class="map-caption">Pilih jenis peta melalui tombol layer di kanan atas.</p>
        </section>
      </div>
    </section>
  `;
}

export function storyListLoadingTemplate() {
  return '<p class="story-list-loading" role="status" aria-live="polite">Mengambil cerita dari peta...</p>';
}

export function storyListErrorTemplate(message) {
  return `
    <div class="story-list-error" role="alert">
      <p>${escapeHtml(message)}</p>
      <button type="button" id="story-retry-button" class="btn btn-secondary">Muat ulang</button>
    </div>
  `;
}

export function storyListEmptyTemplate() {
  return `
    <div class="story-list-empty">
      <p>Belum ada cerita yang punya lokasi. Kamu bisa jadi yang pertama menandai peta ini.</p>
      <a class="btn btn-primary" href="#/add-story">Bagikan Cerita</a>
    </div>
  `;
}
