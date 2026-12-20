import { escapeHtml } from '../utils';

export function storyEntryTemplate(story, index) {
  return `
    <article class="story-entry" data-story-id="${escapeHtml(story.id)}">
      <button type="button" class="story-card" data-index="${index}">
        <span class="story-card-image-wrap">
          <img class="story-card-image" src="${escapeHtml(story.photoUrl)}" alt="Foto cerita oleh ${escapeHtml(story.name)}" loading="lazy" />
          <span class="story-location-chip">Titik cerita</span>
        </span>
        <span class="story-card-body">
          <span class="story-card-meta">
            <span class="story-card-name">${escapeHtml(story.name)}</span>
            <span class="story-card-date">${escapeHtml(story.dateLabel)}</span>
          </span>
          <span class="story-card-description">${escapeHtml(story.description)}</span>
          <span class="story-card-footer">
            <span>Ketuk untuk fokus</span>
            <span class="story-card-map-link">Lihat di peta</span>
          </span>
        </span>
      </button>
      <button type="button" class="save-story-button" data-story-id="${escapeHtml(story.id)}" aria-pressed="false" aria-label="Simpan cerita oleh ${escapeHtml(story.name)}">
        Simpan
      </button>
    </article>
  `;
}

export default function homeViewTemplate() {
  return `
    <section class="home-page">
      <header class="view-header">
        <div class="view-title-group">
          <p class="page-eyebrow">StoryShare</p>
          <h1 id="home-heading" tabindex="-1">Jelajah Cerita</h1>
          <p class="view-subtitle">Momen pilihan dari berbagai sudut Indonesia, dipetakan untuk dijelajahi.</p>
        </div>
        <div class="home-status-pill">
          <span></span>
          <span id="story-count" aria-live="polite">Memuat cerita</span>
        </div>
      </header>

      <p id="story-status" class="form-status" role="status" aria-live="polite"></p>

      <div class="home-layout">
        <section class="story-list-panel" aria-labelledby="story-list-heading">
          <div class="panel-heading">
            <h2 id="story-list-heading">Cerita terbaru</h2>
            <span>Geser atau pilih sebuah kartu</span>
          </div>
          <div id="story-list" class="story-list"></div>
        </section>

        <section class="map-panel" aria-labelledby="story-map-heading">
          <h2 id="story-map-heading" class="visually-hidden">Peta lokasi cerita</h2>
          <p class="map-caption">Peta interaktif</p>
          <div id="story-map" class="story-map" role="application" aria-label="Peta lokasi cerita dengan marker"></div>
        </section>
      </div>
    </section>
  `;
}

export function storyListLoadingTemplate() {
  return '<p class="story-list-loading" role="status" aria-live="polite">Mengambil cerita terbaru...</p>';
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
      <p>Belum ada cerita yang punya lokasi. Jadilah yang pertama menandai peta ini.</p>
      <a class="btn btn-primary" href="#/add-story">Bagikan cerita</a>
    </div>
  `;
}
