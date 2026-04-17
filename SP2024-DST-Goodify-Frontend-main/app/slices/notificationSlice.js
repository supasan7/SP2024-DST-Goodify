import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchWithRefresh } from "./utils/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// ✅ Thunk: ดึง notification ของผู้ใช้
export const fetchNotifications = createAsyncThunk(
  "notifications/fetch",
  async (_, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const response = await fetchWithRefresh(
        `${API_URL}/api/notifications`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
        dispatch,
        getState
      );

      if (!response.ok) throw new Error("Failed to fetch notifications");
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ Slice
const notificationSlice = createSlice({
  name: "notifications",
  initialState: {
    items: [],
    status: "idle",
    error: null,
  },
  reducers: {
    updateNotificationType: (state, action) => {
      const { notificationId, newType } = action.payload;
      const notif = state.items.find(
        (n) => n.notificationId === notificationId
      );
      if (notif) {
        notif.type = newType;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const { updateNotificationType } = notificationSlice.actions;
export default notificationSlice.reducer;
