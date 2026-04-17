// lib/firebase.js
import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyCAb5mz4NwnFmck1N55wYG32NF5R017Ldg",
  authDomain: "goodify-aa76e.firebaseapp.com",
  projectId: "goodify-aa76e",
  storageBucket: "goodify-aa76e.appspot.com",
  messagingSenderId: "531690161202",
  appId: "1:531690161202:web:e568a0dfcf5a470cd4682b",
};

const app = initializeApp(firebaseConfig);
export const firebaseApp = app;
// ❗️ห้ามเรียก getMessaging() ที่นี่! จะ crash บน SSR

export const requestPermissionAndGetToken = async () => {
  if (typeof window === "undefined" || !("Notification" in window)) {
    console.warn("⚠️ This is not a browser environment. Skipping FCM.");
    return null;
  }

  try {
    const messaging = getMessaging(app);

    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      throw new Error("Notification permission not granted");
    }

    const token = await getToken(messaging, {
      vapidKey:
        "BHeKnV4DLj9S39YsbjtzWwYxWqbgvd78bFXGFzRScpNOsHVjigMciXhIFSc3ljsQBPjdcBJzvp-9Lrh47Eqzel4",
    });

    return token;
  } catch (error) {
    console.error("FCM error:", error);
    return null;
  }
};

export const onMessageListener = () =>
  new Promise((resolve) => {
    if (typeof window !== "undefined") {
      const messaging = getMessaging(app);
      onMessage(messaging, (payload) => {
        resolve(payload);
      });
    }
  });
