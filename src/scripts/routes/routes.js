import HomePresenter from '../presenters/home-presenter';
import AuthPresenter from '../presenters/auth-presenter';
import AddStoryPresenter from '../presenters/add-story-presenter';
import DetailPresenter from '../presenters/detail-presenter';
import SavedPresenter from '../presenters/saved-presenter';
import SettingsPresenter from '../presenters/settings-presenter';

const routes = {
  '/': { page: new HomePresenter(), auth: 'required' },
  '/login': { page: new AuthPresenter('login'), auth: 'guest-only' },
  '/register': { page: new AuthPresenter('register'), auth: 'guest-only' },
  '/add-story': { page: new AddStoryPresenter(), auth: 'required' },
  '/story/:id': { page: new DetailPresenter(), auth: 'required' },
  '/saved': { page: new SavedPresenter(), auth: 'required' },
  '/settings': { page: new SettingsPresenter(), auth: 'required' },
};

export default routes;
