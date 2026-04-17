// public/firebase-messaging-sw.js
importScripts(
  "https://www.gstatic.com/firebasejs/10.10.0/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/10.10.0/firebase-messaging-compat.js"
);

firebase.initializeApp({
  apiKey: "AIzaSyCAb5mz4NwnFmck1N55wYG32NF5R017Ldg",
  authDomain: "goodify-aa76e.firebaseapp.com",
  projectId: "goodify-aa76e",
  storageBucket: "goodify-aa76e.appspot.com",
  messagingSenderId: "531690161202",
  appId: "1:531690161202:web:e568a0dfcf5a470cd4682b",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  console.log(
    "[firebase-messaging-sw.js] Received background message",
    payload
  );

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: "/icons/gdf-icon-192.png",
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
