// utils/api.js
import { refreshAccessToken } from "../authSlice";

export async function fetchWithRefresh(url, options, dispatch, getState) {
  let response = await fetch(url, options);

  if (response.status === 401) {
    console.log("🔄 Token expired, refreshing...");
    const refreshResult = await dispatch(refreshAccessToken());
    if (refreshResult.meta.requestStatus === "fulfilled") {
      const newToken = refreshResult.payload;
      options.headers.Authorization = `Bearer ${newToken}`;
      response = await fetch(url, options);
    } else {
      throw new Error("Failed to refresh token");
    }
  }

  return response;
}
