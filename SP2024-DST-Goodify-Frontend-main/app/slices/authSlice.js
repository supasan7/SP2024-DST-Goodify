import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  followUser,
  unfollowUser,
  approveFollow,
  rejectFollow,
} from "./followSlice";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// ✅ โหลด `accessToken` และ `user` จาก LocalStorage เมื่อแอปเริ่มต้น
const savedAccessToken =
  typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
const savedUser =
  typeof window !== "undefined"
    ? JSON.parse(localStorage.getItem("user"))
    : null;

export const refreshAccessToken = createAsyncThunk(
  "auth/refreshAccessToken",
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to refresh token");
      }
      const data = await response.json();
      dispatch(
        setAccessToken({ accessToken: data.accessToken, user: savedUser })
      );
      return data.accessToken;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ Thunk สำหรับการ Login
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
        credentials: "include",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Login failed");
      }

      const data = await response.json();

      // ✅ บันทึก `accessToken` และ `user` ลงใน LocalStorage
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("user", JSON.stringify(data.user));

      return data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ Thunk สำหรับโหลด `user` จาก API `/api/users/me` เมื่อรีเฟรช
export const fetchUser = createAsyncThunk(
  "auth/fetchUser",
  async (_, { rejectWithValue, getState }) => {
    try {
      const { accessToken } = getState().auth;

      if (!accessToken) {
        throw new Error("No access token available");
      }

      const response = await fetch(`${API_URL}/api/users/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch user");
      }

      const userData = await response.json();
      localStorage.setItem("user", JSON.stringify(userData)); // ✅ บันทึกลง LocalStorage

      return userData;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ Thunk สำหรับ Logout
export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async (_, { getState, dispatch, rejectWithValue }) => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL;
    const { accessToken } = getState().auth;

    try {
      const response = await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Logout failed");
      }

      dispatch(logout()); // ✅ เคลียร์ state ของ auth
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    accessToken: null,
    status: "idle",
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      localStorage.removeItem("user"); // ✅ ลบ `user` จาก LocalStorage
      localStorage.removeItem("accessToken"); // ✅ ลบ Token จาก LocalStorage
    },
    setAccessToken: (state, action) => {
      state.accessToken = action.payload.accessToken;
      state.user = action.payload.user;
      localStorage.setItem("accessToken", action.payload.accessToken);
      localStorage.setItem("user", JSON.stringify(action.payload.user));
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;

        localStorage.setItem("user", JSON.stringify(action.payload.user)); // ✅ บันทึก `user`
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.user = action.payload;
        localStorage.setItem("user", JSON.stringify(action.payload)); // ✅ โหลด `user` อัตโนมัติหลังจากรีเฟรช
      })
      .addCase(refreshAccessToken.fulfilled, (state, action) => {
        state.accessToken = action.payload;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.status = "idle";
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // เมื่อ follow สำเร็จ
      .addCase(followUser.fulfilled, (state, action) => {
        const { followingId, isApproved } = action.payload;

        if (isApproved) {
          // เพิ่มใน following list ถ้ายังไม่มี
          if (!state.user.following.includes(followingId)) {
            state.user.following.push(followingId);
          }
        } else {
          // ถ้ายังไม่อนุมัติ ต้องเป็น request
          if (!state.user.requested.includes(followingId)) {
            state.user.requested.push(followingId);
          }
        }

        // อัปเดต localStorage
        localStorage.setItem("user", JSON.stringify(state.user));
      })

      // เมื่อ unfollow สำเร็จ
      .addCase(unfollowUser.fulfilled, (state, action) => {
        const { followingId } = action.payload;

        state.user.following = state.user.following.filter(
          (id) => id !== followingId
        );
        state.user.requested = state.user.requested.filter(
          (id) => id !== followingId
        );

        // อัปเดต localStorage
        localStorage.setItem("user", JSON.stringify(state.user));
      })
      // ✅ เมื่อกด Confirm (approveFollow)
      .addCase(approveFollow.fulfilled, (state, action) => {
        const { followerId } = action.payload;

        // ลบออกจาก requestedByOthers
        state.user.requestedByOthers = state.user.requestedByOthers.filter(
          (id) => id !== followerId
        );

        // เพิ่มเป็น followers
        if (!state.user.followers.includes(followerId)) {
          state.user.followers.push(followerId);
        }

        localStorage.setItem("user", JSON.stringify(state.user));
      })

      // ✅ เมื่อกด Delete (rejectFollow)
      .addCase(rejectFollow.fulfilled, (state, action) => {
        const { followerId } = action.payload;

        // ลบออกจาก requestedByOthers
        state.user.requestedByOthers = state.user.requestedByOthers.filter(
          (id) => id !== followerId
        );

        localStorage.setItem("user", JSON.stringify(state.user));
      });
  },
});

export const { logout, setAccessToken } = authSlice.actions;
export default authSlice.reducer;
