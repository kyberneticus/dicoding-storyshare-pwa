import { cacheSavedStoryPhoto, deleteSavedStory, getSavedStories } from '../models/database';
import { riseIn, staggerRise } from '../utils/motion';
import savedViewTemplate, { savedEmptyTemplate, savedStoryTemplate } from '../views/saved-view';

export default class SavedPresenter {
  #stories = [];
  #objectUrls = new Set();

  render() {
    return savedViewTemplate();
  }

  async afterRender() {
    this.#stories = await getSavedStories();
    this.#bindControls();
    this.#renderStories();
  }

  #bindControls() {
    document.querySelector('#saved-search').addEventListener('input', () => this.#renderStories());
    document.querySelector('#saved-sort').addEventListener('change', () => this.#renderStories());
  }

  cleanup() {
    this.#revokeObjectUrls();
  }

  #revokeObjectUrls() {
    this.#objectUrls.forEach((url) => URL.revokeObjectURL(url));
    this.#objectUrls.clear();
  }

  #renderStories() {
    this.#revokeObjectUrls();
    const list = document.querySelector('#saved-list');
    const query = document.querySelector('#saved-search').value.trim().toLocaleLowerCase('id-ID');
    const sort = document.querySelector('#saved-sort').value;
    const stories = this.#stories
      .filter((story) => `${story.name} ${story.description}`.toLocaleLowerCase('id-ID').includes(query))
      .sort((a, b) => {
        if (sort === 'oldest') return new Date(a.savedAt) - new Date(b.savedAt);
        if (sort === 'name') return a.name.localeCompare(b.name, 'id');
        return new Date(b.savedAt) - new Date(a.savedAt);
      });

    document.querySelector('#saved-status').textContent = stories.length ? '' : 'Belum ada cerita yang cocok.';
    document.querySelector('#saved-count').lastChild.textContent = `${stories.length} cerita`;
    list.innerHTML = stories.length ? stories.map((story) => savedStoryTemplate(this.#storyWithLocalPhoto(story))).join('') : savedEmptyTemplate();
    this.#bindStoryCards();
    staggerRise(document.querySelectorAll('.saved-story'), { translateY: 8, stagger: 30, duration: 280 });
  }

  #storyWithLocalPhoto(story) {
    if (!(story.photoBlob instanceof Blob)) return story;
    const photoUrl = URL.createObjectURL(story.photoBlob);
    this.#objectUrls.add(photoUrl);
    return { ...story, photoUrl };
  }

  #bindStoryCards() {
    document.querySelectorAll('.delete-saved-button').forEach((button) => {
      button.addEventListener('click', async () => {
        await deleteSavedStory(button.dataset.storyId);
        this.#stories = this.#stories.filter((story) => story.id !== button.dataset.storyId);
        this.#renderStories();
        riseIn(document.querySelector('#saved-status'));
      });
    });

    document.querySelectorAll('.saved-story-image').forEach((image) => {
      image.addEventListener('load', async () => {
        const story = this.#stories.find((item) => item.id === image.closest('.saved-story').dataset.storyId);
        if (!story || story.photoBlob || !image.currentSrc.startsWith('http')) return;

        try {
          const response = await fetch(image.currentSrc);
          if (!response.ok) return;
          story.photoBlob = await response.blob();
          await cacheSavedStoryPhoto(story.id, story.photoBlob);
        } catch {
          // The remote image remains usable when local caching is unavailable.
        }
      }, { once: true });

      image.addEventListener('error', () => {
        const media = image.closest('.saved-story-media');
        image.remove();
        media?.classList.add('is-unavailable');
      }, { once: true });
    });
  }
}
