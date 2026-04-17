import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { refreshAccessToken } from "./authSlice";
import { fetchWithRefresh } from "./utils/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Thunk สำหรับดึงผลลัพธ์การค้นหา
export const fetchSearchResults = createAsyncThunk(
  "search/fetchSearchResults",
  async (query, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const url = `${API_URL}/api/search?query=${encodeURIComponent(query)}`;
      const options = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      };

      const response = await fetchWithRefresh(url, options, dispatch, getState);
      if (!response.ok) throw new Error("Failed to fetch search results");
      return await response.json(); // คาดว่าจะได้ { users: [...], posts: [...] }
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const searchSlice = createSlice({
  name: "search",
  initialState: {
    users: [],
    posts: [],
    status: "idle", // idle, loading, succeeded, failed
    error: null,
  },
  reducers: {
    // ฟังก์ชันสำหรับล้างผลลัพธ์การค้นหา
    clearSearchResults: (state) => {
      state.users = [];
      state.posts = [];
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSearchResults.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchSearchResults.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.users = action.payload.users;
        state.posts = action.payload.posts;
      })
      .addCase(fetchSearchResults.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const { clearSearchResults } = searchSlice.actions;
export default searchSlice.reducer;
