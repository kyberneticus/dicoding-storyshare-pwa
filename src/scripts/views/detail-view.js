import { escapeHtml } from '../utils';

export function detailLoadingTemplate() {
  return `
    <section class="detail-page container">
      <p class="page-eyebrow">Membuka cerita</p>
      <p class="story-list-loading" role="status">Mengambil catatan dari arsip...</p>
    </section>
  `;
}

export function detailErrorTemplate(message) {
  return `
    <section class="detail-page container">
      <p class="page-eyebrow">Catatan tidak ditemukan</p>
      <h1 class="page-title">Cerita ini belum bisa dibuka</h1>
      <div class="story-list-error" role="alert">
        <p>${escapeHtml(message)}</p>
        <a href="#/" class="btn btn-secondary">Kembali ke peta</a>
      </div>
    </section>
  `;
}

export function detailTemplate(story, dateLabel, saved) {
  return `
    <article class="detail-page container">
      <a class="back-link" href="#/">← Semua cerita</a>
      <header class="detail-header">
        <p class="page-eyebrow">Catatan dari ${escapeHtml(story.name)}</p>
        <h1 id="detail-heading" class="page-title" tabindex="-1">${escapeHtml(story.description)}</h1>
        <p class="detail-date">${escapeHtml(dateLabel)}</p>
      </header>

      <div class="detail-layout">
        <img class="detail-image" src="${escapeHtml(story.photoUrl)}" alt="Foto cerita oleh ${escapeHtml(story.name)}" />
        <section class="detail-side" aria-labelledby="detail-map-heading">
          <div class="detail-actions">
            <button type="button" id="detail-save-button" class="btn btn-secondary" ${saved ? 'disabled' : ''}>
              ${saved ? 'Tersimpan' : 'Simpan cerita'}
            </button>
          </div>
          <h2 id="detail-map-heading">Lokasi catatan</h2>
          <div id="detail-map" class="story-map detail-map" role="application" aria-label="Peta lokasi cerita"></div>
        </section>
      </div>
    </article>
  `;
}
