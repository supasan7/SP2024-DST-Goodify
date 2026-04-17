// store/adminSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchWithRefresh } from "./utils/api"; // หรือ utils ของคุณ
import { refreshAccessToken } from "./authSlice";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const fetchAllUsers = createAsyncThunk(
  "admin/fetchAllUsers",
  async (
    { page = 1, limit = 10, search = "", status = "" },
    { rejectWithValue, getState, dispatch }
  ) => {
    try {
      const { accessToken } = getState().auth;
      const queryParams = new URLSearchParams({ page, limit, search, status });
      const url = `${API_URL}/api/admin/users?${queryParams.toString()}`;

      const options = {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      };

      const response = await fetchWithRefresh(url, options, dispatch, getState);
      if (!response.ok) throw new Error("Failed to fetch admin users");

      return await response.json(); // ควรได้ { users, total }
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    users: [],
    total: 0,
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllUsers.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchAllUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.users = action.payload.users;
        state.total = action.payload.totalUsers; // ✅ แก้ตรงนี้
      })
      .addCase(fetchAllUsers.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export default adminSlice.reducer;
