import CONFIG from '../config';

export function showFormattedDate(date, locale = 'id-ID', options = {}) {
  return new Date(date).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options,
  });
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function getAccessToken() {
  return localStorage.getItem(CONFIG.ACCESS_TOKEN_KEY);
}

export function getUserName() {
  return localStorage.getItem(CONFIG.USER_NAME_KEY);
}

export function saveSession({ token, name }) {
  localStorage.setItem(CONFIG.ACCESS_TOKEN_KEY, token);
  localStorage.setItem(CONFIG.USER_NAME_KEY, name);
}

export function clearSession() {
  localStorage.removeItem(CONFIG.ACCESS_TOKEN_KEY);
  localStorage.removeItem(CONFIG.USER_NAME_KEY);
}

export function isAuthenticated() {
  return Boolean(getAccessToken());
}
