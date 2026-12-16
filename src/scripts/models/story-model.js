import CONFIG from '../config';

const ENDPOINTS = {
  REGISTER: `${CONFIG.BASE_URL}/register`,
  LOGIN: `${CONFIG.BASE_URL}/login`,
  STORIES: `${CONFIG.BASE_URL}/stories`,
  STORY: (id) => `${CONFIG.BASE_URL}/stories/${id}`,
  NOTIFICATIONS: `${CONFIG.BASE_URL}/notifications/subscribe`,
};

async function requestJson(url, options = {}) {
  let fetchResponse;
  try {
    fetchResponse = await fetch(url, options);
  } catch {
    return { ok: false, status: 0, message: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.' };
  }

  let body = null;
  try {
    body = await fetchResponse.json();
  } catch {
    return {
      ok: false,
      status: fetchResponse.status,
      message: `Tidak dapat terhubung ke server (HTTP ${fetchResponse.status}). Coba lagi nanti.`,
    };
  }
  return { ok: fetchResponse.ok, status: fetchResponse.status, body };
}

export async function registerUser({ name, email, password }) {
  const parsed = await requestJson(ENDPOINTS.REGISTER, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  return { ok: parsed.ok, message: parsed.body?.message || parsed.message };
}

export async function loginUser({ email, password }) {
  const parsed = await requestJson(ENDPOINTS.LOGIN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return {
    ok: parsed.ok,
    message: parsed.body?.message || parsed.message,
    loginResult: parsed.body?.loginResult || null,
  };
}

export async function getAllStories({ token, page = 1, size = 100, location = 1 } = {}) {
  const params = new URLSearchParams({ page, size, location });
  const parsed = await requestJson(`${ENDPOINTS.STORIES}?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    ok: parsed.ok,
    status: parsed.status,
    message: parsed.body?.message || parsed.message,
    stories: parsed.body?.listStory || [],
  };
}

export async function getStoryById({ token, id }) {
  const parsed = await requestJson(ENDPOINTS.STORY(id), {
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    ok: parsed.ok,
    status: parsed.status,
    message: parsed.body?.message || parsed.message,
    story: parsed.body?.story || null,
  };
}

export async function addStory({ token, description, photo, lat, lon }) {
  const formData = new FormData();
  formData.append('description', description);
  formData.append('photo', photo);
  if (lat != null && lon != null) {
    formData.append('lat', String(lat));
    formData.append('lon', String(lon));
  }

  const parsed = await requestJson(ENDPOINTS.STORIES, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return { ok: parsed.ok, status: parsed.status, message: parsed.body?.message || parsed.message };
}

export async function subscribeNotification({ token, subscription }) {
  const parsed = await requestJson(ENDPOINTS.NOTIFICATIONS, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(subscription),
  });
  return { ok: parsed.ok, message: parsed.body?.message || parsed.message };
}

export async function unsubscribeNotification({ token, endpoint }) {
  const parsed = await requestJson(ENDPOINTS.NOTIFICATIONS, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ endpoint }),
  });
  return { ok: parsed.ok, message: parsed.body?.message || parsed.message };
}
