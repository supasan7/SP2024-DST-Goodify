import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchWithRefresh } from "./utils/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// ✅ กดติดตาม
export const followUser = createAsyncThunk(
  "follow/followUser",
  async (followingId, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const res = await fetchWithRefresh(
        `${API_URL}/api/follow`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ followingId }),
        },
        dispatch,
        getState
      );

      if (!res.ok) throw new Error("Failed to follow user");

      const data = await res.json();
      return { ...data, followingId };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ ยกเลิกติดตาม
export const unfollowUser = createAsyncThunk(
  "follow/unfollowUser",
  async (followingId, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const res = await fetchWithRefresh(
        `${API_URL}/api/follow/${followingId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
        dispatch,
        getState
      );

      if (!res.ok) throw new Error("Failed to unfollow user");

      return { followingId };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ อนุมัติคำขอติดตาม
export const approveFollow = createAsyncThunk(
  "follow/approveFollow",
  async (followerId, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const res = await fetchWithRefresh(
        `${API_URL}/api/follow/approve`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ followerId }),
        },
        dispatch,
        getState
      );

      if (!res.ok) throw new Error("Failed to approve follow");

      const data = await res.json();
      return { followerId, ...data };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ ปฏิเสธคำขอติดตาม
export const rejectFollow = createAsyncThunk(
  "follow/rejectFollow",
  async (followerId, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const res = await fetchWithRefresh(
        `${API_URL}/api/follow/reject`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ followerId }),
        },
        dispatch,
        getState
      );

      if (!res.ok) throw new Error("Failed to reject follow");

      return { followerId };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ Slice
const followSlice = createSlice({
  name: "follow",
  initialState: {
    status: "idle",
    error: null,
    message: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(followUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(followUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.message = action.payload.message;
      })
      .addCase(followUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      .addCase(unfollowUser.fulfilled, (state) => {
        state.message = "Unfollowed successfully";
      })

      .addCase(approveFollow.fulfilled, (state) => {
        state.message = "Approved follow request";
      })

      .addCase(rejectFollow.fulfilled, (state) => {
        state.message = "Rejected follow request";
      });
  },
});

export default followSlice.reducer;
