// features/userSettings/userSettingsSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchWithRefresh } from "./utils/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// ✅ Thunk: ดึงข้อมูลการตั้งค่าของผู้ใช้
export const fetchUserSettings = createAsyncThunk(
  "userSettings/fetch",
  async (_, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const response = await fetchWithRefresh(
        `${API_URL}/api/user/settings`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
        dispatch,
        getState
      );
      if (!response.ok) throw new Error("Failed to fetch user settings");
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ Thunk: อัปเดตข้อมูลการตั้งค่าของผู้ใช้
export const updateUserSettings = createAsyncThunk(
  "userSettings/update",
  async (settings, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const response = await fetchWithRefresh(
        `${API_URL}/api/user/settings`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(settings),
        },
        dispatch,
        getState
      );
      if (!response.ok) throw new Error("Failed to update user settings");
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ Slice สำหรับ userSettings
const userSettingsSlice = createSlice({
  name: "userSettings",
  initialState: {
    settings: {},
    status: "idle",
    error: null,
  },
  reducers: {
    // ถ้าต้องการอัปเดต local state แบบทันที
    updateLocalSetting: (state, action) => {
      const { key, value } = action.payload;
      state.settings[key] = value;
    },
  },
  extraReducers: (builder) => {
    builder
      // ดำเนินการสำหรับ fetchUserSettings
      .addCase(fetchUserSettings.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchUserSettings.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.settings = action.payload;
      })
      .addCase(fetchUserSettings.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // ดำเนินการสำหรับ updateUserSettings
      .addCase(updateUserSettings.pending, (state) => {
        state.status = "loading";
      })
      .addCase(updateUserSettings.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.settings = { ...state.settings, ...action.payload };
      })
      .addCase(updateUserSettings.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const { updateLocalSetting } = userSettingsSlice.actions;
export default userSettingsSlice.reducer;
