import { addStory } from './story-model';
import { deletePendingStory, getPendingStories } from './database';

let syncing = false;

export async function syncPendingStories(token) {
  if (syncing || !token || !navigator.onLine) return { sent: 0, remaining: 0 };
  syncing = true;

  try {
    const pendingStories = await getPendingStories();
    let sent = 0;

    for (const story of pendingStories) {
      const photo = new File([story.photo], story.photoName, { type: story.photoType });
      const result = await addStory({
        token,
        description: story.description,
        photo,
        lat: story.lat,
        lon: story.lon,
      });

      if (!result.ok) break;
      await deletePendingStory(story.id);
      sent += 1;
    }

    const remaining = (await getPendingStories()).length;
    if (sent > 0) window.dispatchEvent(new CustomEvent('storyshare:synced', { detail: { sent, remaining } }));
    return { sent, remaining };
  } finally {
    syncing = false;
  }
}
