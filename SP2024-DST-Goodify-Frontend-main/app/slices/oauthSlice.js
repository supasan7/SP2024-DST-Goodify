import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// AsyncThunk สำหรับ Login ผ่าน OAuth
export const oauthLogin = createAsyncThunk(
  "auth/oauthLogin",
  async ({ provider }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/oauth/${provider}`, {
        method: "GET",
        credentials: "include", // ส่ง Cookie ถ้าจำเป็น
      });
      if (!response.ok) throw new Error("OAuth login failed.");
      return await response.json(); // ดึง JSON Response
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const oauthSlice = createSlice({
  name: "oauth",
  initialState: {
    user: null,
    token: null,
    status: "idle", // idle, loading, succeeded, failed
    error: null,
  },
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(oauthLogin.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(oauthLogin.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload.user;
        state.token = action.payload.accessToken;
      })
      .addCase(oauthLogin.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const { logout } = oauthSlice.actions;

export default oauthSlice.reducer;
