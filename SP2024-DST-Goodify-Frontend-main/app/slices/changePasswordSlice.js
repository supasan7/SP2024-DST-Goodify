import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchWithRefresh } from "./utils/api"; // ✅ import api.js
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const changePassword = createAsyncThunk(
  "user/changePassword",
  async (
    { currentPassword, newPassword },
    { getState, dispatch, rejectWithValue }
  ) => {
    const { accessToken } = getState().auth;
    try {
      const response = await fetchWithRefresh(
        `${API_URL}/api/users/change-password`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ currentPassword, newPassword }),
        },
        dispatch,
        getState
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to change password.");
      }
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const changePasswordSlice = createSlice({
  name: "changePassword",
  initialState: {
    status: "idle", // idle, loading, succeeded, failed
    error: null,
  },
  extraReducers: (builder) => {
    builder
      .addCase(changePassword.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export default changePasswordSlice.reducer;
