const CONFIG = {
  BASE_URL: import.meta.env.VITE_STORY_API_BASE || 'https://story-api.dicoding.dev/v1',
  ACCESS_TOKEN_KEY: 'storyshare-token',
  USER_NAME_KEY: 'storyshare-user-name',
  MAX_PHOTO_SIZE: 1024 * 1024,
  DEFAULT_MAP_CENTER: [-2.5489, 118.0149],
  DEFAULT_MAP_ZOOM: 5,
  // VAPID public key supplied for the Dicoding Story API Web Push service.
  VAPID_PUBLIC_KEY:
    'BCCs2eonMI-6H2ctvFaWg-UYdDv387Vno_bzUzALpB442r2lCnsHmtrx8biyPi_E-1fSGABK_Qs_GlvPoJJqxbk',
};

export default CONFIG;
