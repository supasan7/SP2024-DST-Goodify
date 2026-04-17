"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { setAccessToken } from "@/app/slices/authSlice";

export default function OAuthCallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();

  useEffect(() => {
    const accessToken = searchParams.get("accessToken");
    const userStr = searchParams.get("user");
    let user = {};

    if (userStr) {
      try {
        user = JSON.parse(userStr);
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }

    if (accessToken) {
      dispatch(setAccessToken({ accessToken, user }));
      router.push("/home");
    } else {
      router.push("/login");
    }
  }, [searchParams, dispatch, router]);

  return (
    <div style={{ textAlign: "center", marginTop: "20px" }}>
      <p>กำลังประมวลผลการเข้าสู่ระบบผ่าน OAuth...</p>
    </div>
  );
}
