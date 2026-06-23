import { initializeApp, getApps } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported, Messaging } from 'firebase/messaging';

/**
 * Firebase web config. These values are safe to expose in the browser.
 * Fill them in from Firebase Console -> Project Settings -> General -> Your apps.
 * They are read from Vite env vars (client/.env) so they stay out of source.
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: import.meta.env.VITE_FIREBASE_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY as string | undefined;

const isConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && VAPID_KEY);

let messaging: Messaging | null = null;

const getMessagingInstance = async (): Promise<Messaging | null> => {
  if (!isConfigured) return null;
  if (messaging) return messaging;
  if (!(await isSupported())) return null;
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  messaging = getMessaging(app);
  return messaging;
};

/**
 * Asks the browser for notification permission, registers the service
 * worker, and returns an FCM device token (or null if unavailable/denied).
 */
export const requestPushToken = async (): Promise<string | null> => {
  try {
    const m = await getMessagingInstance();
    if (!m) return null;

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return null;

    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
    const token = await getToken(m, { vapidKey: VAPID_KEY, serviceWorkerRegistration: registration });
    return token || null;
  } catch (err) {
    console.warn('Push registration failed:', err);
    return null;
  }
};

/** Foreground messages (tab open) — surface them as a native notification. */
export const listenForForegroundPush = async (): Promise<void> => {
  const m = await getMessagingInstance();
  if (!m) return;
  onMessage(m, (payload) => {
    const title = payload.notification?.title ?? 'CrawfordNotify';
    const body = payload.notification?.body ?? '';
    if (Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/icon.png' });
    }
  });
};

export const pushIsConfigured = isConfigured;