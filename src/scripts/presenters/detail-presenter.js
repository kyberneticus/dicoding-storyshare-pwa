import L from 'leaflet';
import { getStoryById } from '../models/story-model';
import { isStorySaved, saveStory } from '../models/database';
import { parseActivePathname } from '../routes/url-parser';
import { getAccessToken, showFormattedDate } from '../utils';
import { createStoryMap } from '../utils/map-utils';
import { riseIn } from '../utils/motion';
import { detailErrorTemplate, detailLoadingTemplate, detailTemplate } from '../views/detail-view';

export default class DetailPresenter {
  #story = null;
  #map = null;

  render() {
    return detailLoadingTemplate();
  }

  async afterRender() {
    const { id } = parseActivePathname();
    const result = await getStoryById({ token: getAccessToken(), id });

    if (!result.ok || !result.story) {
      document.querySelector('#main-content').innerHTML = detailErrorTemplate(result.message || 'Cerita tidak tersedia.');
      return;
    }

    this.#story = result.story;
    const saved = await isStorySaved(this.#story.id);
    document.querySelector('#main-content').innerHTML = detailTemplate(
      this.#story,
      showFormattedDate(this.#story.createdAt),
      saved
    );
    this.#setupMap();
    this.#bindSave();
    riseIn(document.querySelector('.detail-page'));
  }

  #setupMap() {
    if (this.#story.lat == null || this.#story.lon == null) return;
    const mapElement = document.querySelector('#detail-map');
    this.#map = createStoryMap(mapElement, { center: [this.#story.lat, this.#story.lon], zoom: 13 });
    L.marker([this.#story.lat, this.#story.lon]).addTo(this.#map).bindPopup(this.#story.name).openPopup();
  }

  #bindSave() {
    const button = document.querySelector('#detail-save-button');
    button?.addEventListener('click', async () => {
      await saveStory(this.#story);
      button.textContent = 'Tersimpan';
      button.disabled = true;
    });
  }
}
