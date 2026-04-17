"use client";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import {
  requestPermissionAndGetToken,
  onMessageListener,
} from "@/lib/firebase";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getMessaging, onMessage } from "firebase/messaging";
import { firebaseApp } from "@/lib/firebase";

export default function InitFCM() {
  const { user } = useSelector((state) => state.auth);

  // ✅ 1. Request Permission และส่ง token ไป backend
  useEffect(() => {
    const init = async () => {
      const token = await requestPermissionAndGetToken();

      if (token) {
        console.log("✅ FCM Token:", token);
        const API_URL = process.env.NEXT_PUBLIC_API_URL;

        try {
          const res = await fetch(`${API_URL}/api/fcm-token`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ token, userId: user.userId }),
          });

          if (!res.ok) throw new Error("Failed to save token");
          console.log("🚀 Token ส่งไป backend สำเร็จ!");
        } catch (error) {
          console.error("❌ Error sending token:", error.message);
        }
      }
    };

    if (user?.userId) {
      init();
    }
  }, [user]);

  // ✅ 2. Handle Foreground Notifications (แค่ตัวเดียวพอ)
  useEffect(() => {
    const messaging = getMessaging(firebaseApp);

    const unsubscribe = onMessage(messaging, (payload) => {
      console.log("📲 Foreground notification:", payload);

      const { title, body } = payload.notification;

      new Notification(title, {
        body,
        icon: "/icons/gdf-icon-192.png",
      });

      toast.info(`${title}: ${body}`, {
        position: "top-right",
        autoClose: 5000,
      });
    });

    return () => unsubscribe(); // 🧹 Cleanup listener เมื่อ component ถูก unmount
  }, []);

  return null;
}
