import L from 'leaflet';
import homeViewTemplate, {
  storyEntryTemplate,
  storyListLoadingTemplate,
  storyListErrorTemplate,
  storyListEmptyTemplate,
} from '../views/home-view';
import { getAllStories } from '../models/story-model';
import { isStorySaved, saveStory } from '../models/database';
import { getAccessToken, showFormattedDate } from '../utils';
import { createStoryMap } from '../utils/map-utils';
import { staggerRise, fadeIn, riseIn } from '../utils/motion';

export default class HomePresenter {
  #map = null;
  #markers = [];
  #stories = [];
  #activeCard = null;
  #activeMarker = null;
  #defaultIcon = null;
  #activeIcon = null;

  render() {
    return homeViewTemplate();
  }

  async afterRender() {
    await this.#loadStories();
  }

  async #loadStories() {
    const listElement = document.querySelector('#story-list');
    const statusElement = document.querySelector('#story-status');
    listElement.innerHTML = storyListLoadingTemplate();
    statusElement.textContent = 'Memuat cerita...';

    const { ok, stories, message } = await getAllStories({ token: getAccessToken() });

    if (!ok) {
      statusElement.textContent = '';
      listElement.innerHTML = storyListErrorTemplate(message);
      document.querySelector('#story-retry-button')?.addEventListener('click', () => this.#loadStories());
      return;
    }

    const locatedStories = stories.filter((story) => story.lat != null && story.lon != null);
    this.#stories = locatedStories;
    document.querySelector('#story-count').textContent = `${locatedStories.length} cerita`;

    if (locatedStories.length === 0) {
      statusElement.textContent = '';
      listElement.innerHTML = storyListEmptyTemplate();
      this.#setupMap([]);
      return;
    }

    statusElement.textContent = '';
    listElement.innerHTML = locatedStories
      .map((story, index) => storyEntryTemplate({ ...story, dateLabel: showFormattedDate(story.createdAt) }, index))
      .join('');

    this.#setupMap(locatedStories);
    this.#bindEntries();
    staggerRise(document.querySelectorAll('.story-entry'));
    this.#hydrateSavedState();
  }

  #setupMap(stories) {
    const mapElement = document.querySelector('#story-map');
    if (this.#map) {
      this.#map.remove();
      this.#map = null;
    }
    if (!mapElement) return;

    const map = createStoryMap(mapElement);
    this.#map = map;
    this.#markers = [];
    this.#activeCard = null;
    this.#activeMarker = null;
    this.#defaultIcon = new L.Icon.Default();
    this.#activeIcon = new L.Icon.Default({ className: 'story-marker--active' });

    stories.forEach((story, index) => {
      const marker = L.marker([story.lat, story.lon], { icon: this.#defaultIcon }).addTo(map);
      marker.bindPopup(this.#buildPopupContent(story));
      marker.on('click', () => this.#activateStory(index, { fly: false, fromMarker: true }));
      this.#markers.push(marker);
    });

    if (stories.length > 0) {
      const bounds = L.latLngBounds(this.#markers.map((marker) => marker.getLatLng()));
      map.fitBounds(bounds, { padding: [40, 40] });
    }

    fadeIn(this.#markers.map((marker) => marker.getElement()).filter(Boolean));
    map.on('popupopen', (event) => riseIn(event.popup.getElement().querySelector('.leaflet-popup-content')));
  }

  #buildPopupContent(story) {
    const container = document.createElement('div');
    container.className = 'map-popup';

    const image = document.createElement('img');
    image.src = story.photoUrl;
    image.alt = '';
    image.loading = 'lazy';
    container.appendChild(image);

    const name = document.createElement('p');
    name.className = 'map-popup-name';
    name.textContent = story.name;
    container.appendChild(name);

    const description = document.createElement('p');
    description.className = 'map-popup-description';
    description.textContent = story.description;
    container.appendChild(description);

    const link = document.createElement('a');
    link.href = `#/story/${story.id}`;
    link.className = 'map-popup-link';
    link.textContent = 'Buka cerita';
    container.appendChild(link);

    return container;
  }

  #bindEntries() {
    document.querySelectorAll('.story-card').forEach((card) => {
      card.addEventListener('click', () => this.#activateStory(Number(card.dataset.index), { fly: true, fromMarker: false }));
    });

    document.querySelectorAll('.save-story-button').forEach((button) => {
      button.addEventListener('click', async () => {
        const story = this.#stories.find((item) => item.id === button.dataset.storyId);
        if (!story) return;
        await saveStory(story);
        button.textContent = 'Tersimpan';
        button.setAttribute('aria-pressed', 'true');
        button.disabled = true;
      });
    });
  }

  async #hydrateSavedState() {
    document.querySelectorAll('.save-story-button').forEach(async (button) => {
      if (!(await isStorySaved(button.dataset.storyId))) return;
      button.textContent = 'Tersimpan';
      button.setAttribute('aria-pressed', 'true');
      button.disabled = true;
    });
  }

  #activateStory(index, { fly, fromMarker }) {
    const card = document.querySelector(`.story-card[data-index="${index}"]`);
    const marker = this.#markers[index];
    if (!card || !marker) return;

    if (this.#activeCard) {
      this.#activeCard.closest('.story-entry')?.classList.remove('is-active');
      this.#activeCard.setAttribute('aria-current', 'false');
    }
    if (this.#activeMarker) {
      this.#activeMarker.setZIndexOffset(0);
      this.#activeMarker.setIcon(this.#defaultIcon);
    }

    this.#activeCard = card;
    this.#activeMarker = marker;
    card.closest('.story-entry')?.classList.add('is-active');
    card.setAttribute('aria-current', 'true');
    marker.setZIndexOffset(1000);
    marker.setIcon(this.#activeIcon);

    if (fly) this.#map.flyTo(marker.getLatLng(), Math.max(this.#map.getZoom(), 12), { duration: 0.6 });
    marker.openPopup();
    if (fromMarker) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}
