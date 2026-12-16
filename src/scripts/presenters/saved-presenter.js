import { deleteSavedStory, getSavedStories } from '../models/database';
import { riseIn, staggerRise } from '../utils/motion';
import savedViewTemplate, { savedEmptyTemplate, savedStoryTemplate } from '../views/saved-view';

export default class SavedPresenter {
  #stories = [];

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

  #renderStories() {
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

    document.querySelector('#saved-status').textContent = `${stories.length} cerita tersimpan`;
    list.innerHTML = stories.length ? stories.map(savedStoryTemplate).join('') : savedEmptyTemplate();
    list.querySelectorAll('.delete-saved-button').forEach((button) => {
      button.addEventListener('click', async () => {
        await deleteSavedStory(button.dataset.storyId);
        this.#stories = this.#stories.filter((story) => story.id !== button.dataset.storyId);
        this.#renderStories();
        riseIn(document.querySelector('#saved-status'));
      });
    });
    staggerRise(document.querySelectorAll('.saved-story'), { translateY: 10, stagger: 35, duration: 360 });
  }
}
