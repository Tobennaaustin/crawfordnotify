/* Firebase Cloud Messaging service worker.
   Receives push messages when the app tab is closed or in the background.
   The config below is public-safe; replace the placeholder values with your
   own from Firebase Console (same values as client/.env, but hard-coded here
   because a service worker cannot read Vite env vars). */
importScripts(
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js",
);
importScripts(
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js",
);

firebase.initializeApp({
  apiKey: "AIzaSyAEAMkYDVND7IJNYKVenGMyQqsH8S9U6IA",
  authDomain: "crawfordnotify-27f13.firebaseapp.com",
  projectId: "crawfordnotify-27f13",
  storageBucket: "crawfordnotify-27f13.firebasestorage.app",
  messagingSenderId: "801089258085",
  appId: "1:801089258085:web:4bdb2f5f403561b94b7c8c",
  measurementId: "G-3CPHZBJNDX",
});


const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || "CrawfordNotify";
  self.registration.showNotification(title, {
    body: payload.notification?.body || "",
    icon: "/icon.png",
    badge: "/icon.png",
  });
});
