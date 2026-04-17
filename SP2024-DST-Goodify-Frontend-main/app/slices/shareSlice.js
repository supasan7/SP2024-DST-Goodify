import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchWithRefresh } from "./utils/api";
import { updateCommentShareCount } from "./commentSlice";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// ✅ Thunk Action: กดแชร์ (หรือยกเลิกแชร์)
export const toggleShare = createAsyncThunk(
  "shares/toggleShare",
  async ({ userId, postId }, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const options = {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ userId, postId }),
      };

      const response = await fetchWithRefresh(
        `${API_URL}/api/shares/toggle`,
        options,
        dispatch,
        getState
      );

      if (!response.ok) throw new Error("Failed to toggle share");

      const data = await response.json();
      return {
        postId,
        isShared: data.isShared,
        shareCount: data.shareCount,
        userId,
      };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const toggleCommentShare = createAsyncThunk(
  "shares/toggleCommentShare",
  async ({ userId, commentId }, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const response = await fetchWithRefresh(
        `${API_URL}/api/shares/toggle/comment`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ userId, commentId }),
        },
        dispatch,
        getState
      );

      if (!response.ok) throw new Error("Failed to toggle comment share");

      const data = await response.json();

      // ส่งข้อมูล isShared, shareCount, และ userId ไปด้วย
      dispatch(
        updateCommentShareCount({
          commentId,
          shareCount: data.shareCount,
          isShared: data.isShared,
          userId,
        })
      );

      return {
        commentId,
        isShared: data.isShared,
        shareCount: data.shareCount,
        commentShares: data.commentShares, // ข้อมูลจาก API
        userId,
      };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ Redux Slice สำหรับ Share
const shareSlice = createSlice({
  name: "shares",
  initialState: {
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(toggleShare.pending, (state) => {
        state.status = "loading";
      })
      .addCase(toggleShare.fulfilled, (state, action) => {
        state.status = "succeeded";
      })
      .addCase(toggleShare.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(toggleCommentShare.pending, (state) => {
        state.status = "loading";
      })
      .addCase(toggleCommentShare.fulfilled, (state, action) => {
        state.status = "succeeded";
      })
      .addCase(toggleCommentShare.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export default shareSlice.reducer;
