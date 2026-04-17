import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { refreshAccessToken } from "./authSlice";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const toggleBookmark = createAsyncThunk(
  "bookmarks/toggleBookmark",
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

      const response = await fetch(`${API_URL}/api/bookmarks/toggle`, options);

      if (!response.ok) throw new Error("Failed to toggle bookmark");

      const data = await response.json();
      return data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const toggleCommentBookmark = createAsyncThunk(
  "bookmarks/toggleCommentBookmark",
  async ({ userId, commentId }, { rejectWithValue, getState }) => {
    try {
      const { accessToken } = getState().auth;
      const response = await fetch(`${API_URL}/api/bookmarks/toggle/comment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ userId, commentId }),
      });

      if (!response.ok) throw new Error("Failed to toggle comment bookmark");

      const data = await response.json();
      // ตัวอย่าง data ที่ API ส่งกลับ: { isBookmarked: true/false, bookmarkCount: number }
      return { commentId, ...data, userId };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const bookmarkSlice = createSlice({
  name: "bookmarks",
  initialState: {
    bookmarks: [],
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(toggleBookmark.fulfilled, (state, action) => {
      const { postId, isBookmarked, bookmarkCount } = action.payload;
      if (isBookmarked) {
        state.bookmarks.push({ postId });
      } else {
        state.bookmarks = state.bookmarks.filter((b) => b.postId !== postId);
      }
    });
  },
});

export default bookmarkSlice.reducer;
