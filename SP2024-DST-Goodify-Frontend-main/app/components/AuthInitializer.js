"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setAccessToken } from "../slices/authSlice";

export default function AuthInitializer() {
  const dispatch = useDispatch();

  useEffect(() => {
    const storedToken = localStorage.getItem("accessToken");
    const storedUser = localStorage.getItem("user")
      ? JSON.parse(localStorage.getItem("user"))
      : null;

    if (storedToken && storedUser) {
      dispatch(setAccessToken({ accessToken: storedToken, user: storedUser }));
    }
  }, [dispatch]);

  return null;
}
