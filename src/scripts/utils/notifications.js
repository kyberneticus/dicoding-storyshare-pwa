import CONFIG from '../config';
import { subscribeNotification, unsubscribeNotification } from '../models/story-model';
import { getServiceWorkerRegistration } from './pwa';

function urlBase64ToUint8Array(value) {
  const padding = '='.repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replaceAll('-', '+').replaceAll('_', '/');
  const bytes = atob(base64);
  return Uint8Array.from(bytes, (character) => character.charCodeAt(0));
}

function serializeSubscription(subscription) {
  const json = subscription.toJSON();
  return {
    endpoint: json.endpoint,
    keys: {
      p256dh: json.keys.p256dh,
      auth: json.keys.auth,
    },
  };
}

export async function getNotificationState() {
  if (!('Notification' in window) || !('PushManager' in window)) return 'unsupported';
  if (Notification.permission === 'denied') return 'denied';

  const registration = await getServiceWorkerRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  return subscription ? 'subscribed' : 'unsubscribed';
}

export async function enableNotifications(token) {
  if (!('Notification' in window) || !('PushManager' in window)) {
    return { ok: false, message: 'Browser ini belum mendukung push notification.' };
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return { ok: false, message: 'Izin notifikasi belum diberikan di browser.' };
  }

  const registration = await getServiceWorkerRegistration();
  if (!registration) return { ok: false, message: 'Service worker belum aktif.' };

  const existing = await registration.pushManager.getSubscription();
  const subscription =
    existing ||
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(CONFIG.VAPID_PUBLIC_KEY),
    }));

  const result = await subscribeNotification({ token, subscription: serializeSubscription(subscription) });
  if (!result.ok && !existing) await subscription.unsubscribe();
  return result.ok
    ? { ok: true, message: 'Notifikasi cerita baru sudah aktif.' }
    : { ok: false, message: result.message || 'Tidak dapat mengaktifkan notifikasi.' };
}

export async function disableNotifications(token) {
  const registration = await getServiceWorkerRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) return { ok: true, message: 'Notifikasi sudah tidak aktif.' };

  const result = await unsubscribeNotification({ token, endpoint: subscription.endpoint });
  if (!result.ok) return { ok: false, message: result.message || 'Tidak dapat menonaktifkan notifikasi.' };

  await subscription.unsubscribe();
  return { ok: true, message: 'Notifikasi sudah dinonaktifkan.' };
}
