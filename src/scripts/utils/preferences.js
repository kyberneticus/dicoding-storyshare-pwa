const PREFERENCES_KEY = 'storyshare-preferences';

export function getPreferences() {
  try {
    const stored = localStorage.getItem(PREFERENCES_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

export function savePreferences(changes) {
  const preferences = { ...getPreferences(), ...changes };
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
  } catch {
    // Preferensi bersifat tambahan dan tidak boleh menghalangi aplikasi.
  }
  return preferences;
}

export function resolveTheme(preferences = getPreferences()) {
  if (preferences.theme === 'dark' || preferences.theme === 'light') return preferences.theme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme) {
  const resolvedTheme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = resolvedTheme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolvedTheme === 'dark' ? '#0b0e14' : '#0f766e');
  window.dispatchEvent(new CustomEvent('storyshare:themechange', { detail: { theme: resolvedTheme } }));
}

export function applyReducedMotion(reducedMotion) {
  document.documentElement.classList.toggle('reduced-motion', Boolean(reducedMotion));
}

export function initializeAppearance() {
  const preferences = getPreferences();
  applyTheme(resolveTheme(preferences));
  applyReducedMotion(preferences.reducedMotion === true);
}
