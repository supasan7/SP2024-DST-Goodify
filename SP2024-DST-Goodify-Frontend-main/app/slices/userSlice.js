import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchWithRefresh } from "./utils/api";
import { approveFollow } from "./followSlice";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// ✅ Thunk Action: ดึงข้อมูลโปรไฟล์
export const fetchUserProfile = createAsyncThunk(
  "user/fetchUserProfile",
  async (userId, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/api/users/${userId}`);
      if (!response.ok) throw new Error("Failed to fetch user profile");
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updatePersonalInformation = createAsyncThunk(
  "user/updatePersonalInformation",
  async ({ userId, data }, { dispatch, getState }) => {
    const { accessToken } = getState().auth;

    const response = await fetchWithRefresh(
      `${API_URL}/api/users/${userId}/personal-information`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(data),
      },
      dispatch,
      getState
    );

    if (!response.ok) {
      throw new Error("Failed to update personal information");
    }

    return response.json();
  }
);

export const updatePrivacy = createAsyncThunk(
  "user/updatePrivacy",
  async ({ userId, isPrivate }, { dispatch, getState, rejectWithValue }) => {
    const { accessToken } = getState().auth;
    try {
      const response = await fetchWithRefresh(
        `${API_URL}/api/users/${userId}/privacy`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ isPrivate }),
        },
        dispatch,
        getState
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update privacy.");
      }

      return await response.json(); // สมมติว่า response ส่งกลับ { message, isPrivate }
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const blockUser = createAsyncThunk(
  "user/blockUser",
  async ({ userId, blockedUserId }, { rejectWithValue }) => {
    try {
      const response = await fetch(
        `${API_URL}/api/users/${blockedUserId}/block`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId }),
        }
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to block user");
      }
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const muteUser = createAsyncThunk(
  "user/muteUser",
  async ({ userId, mutedUserId }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/api/users/${mutedUserId}/mute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to mute user");
      }
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const userSlice = createSlice({
  name: "user",
  initialState: {
    profile: {},
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch profile
      .addCase(fetchUserProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Update Personal Information
      .addCase(updatePersonalInformation.pending, (state) => {
        state.loading = true;
      })
      .addCase(updatePersonalInformation.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = { ...state.profile, ...action.meta.arg.data };
      })
      .addCase(updatePersonalInformation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // ========== Update Privacy ==========
      .addCase(updatePrivacy.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePrivacy.fulfilled, (state, action) => {
        state.loading = false;
        // สมมติว่า API ตอบกลับ isPrivate กลับมา
        state.profile.isPrivate = action.payload.isPrivate;
      })
      .addCase(updatePrivacy.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(approveFollow.fulfilled, (state, action) => {
        console.log("✅ approveFollow payload:", action.payload);
        const { followerId } = action.payload;

        if (state.profile) {
          if (!Array.isArray(state.profile.following)) {
            state.profile.following = [];
          }

          if (!state.profile.following.includes(followerId)) {
            state.profile.following.push(followerId);
          }
        }
      });
  },
});

export default userSlice.reducer;
