import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { refreshAccessToken } from "./authSlice";
import { toggleBookmark } from "./bookmarkSlice";
import { toggleShare } from "./shareSlice";
import { fetchWithRefresh } from "./utils/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// ✅ ฟังก์ชันเช็คและรีเฟรช token
// async function fetchWithRefresh(url, options, dispatch, getState) {
//   let response = await fetch(url, options);

//   if (response.status === 401) {
//     console.log("🔄 Token expired, refreshing...");
//     const refreshResult = await dispatch(refreshAccessToken());
//     if (refreshResult.meta.requestStatus === "fulfilled") {
//       const newToken = refreshResult.payload;
//       options.headers.Authorization = `Bearer ${newToken}`;
//       response = await fetch(url, options);
//     } else {
//       throw new Error("Failed to refresh token");
//     }
//   }

//   return response;
// }

// ✅ Thunk Action: สร้างโพสต์ใหม่

export const createPost = createAsyncThunk(
  "posts/createPost",
  async (
    { userId, content, visibility, media },
    { rejectWithValue, getState, dispatch }
  ) => {
    try {
      const { accessToken } = getState().auth;
      const options = {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ userId, content, visibility, media }),
      };

      const response = await fetchWithRefresh(
        `${API_URL}/api/posts`,
        options,
        dispatch,
        getState
      );
      if (!response.ok) throw new Error("Failed to create post");

      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ Thunk Action: ดึงโพสต์ทั้งหมด
export const fetchPosts = createAsyncThunk(
  "posts/fetchPosts",
  async ({ type = "explore" }, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      let url, options, response;
      if (accessToken) {
        // หากมี token ให้เรียก private endpoint ตาม type ที่ส่งมา
        url = `${API_URL}/api/posts?type=${type}`;
        options = {
          headers: { Authorization: `Bearer ${accessToken}` },
        };
        response = await fetchWithRefresh(url, options, dispatch, getState);
      } else {
        // หากไม่มี token ให้ใช้ public endpoint (รองรับเฉพาะ explore)
        url = `${API_URL}/api/public/posts?type=explore`;
        options = { headers: {} };
        response = await fetch(url, options);
      }
      if (!response.ok) throw new Error("Failed to fetch posts");
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ Thunk Action: ดึงโพสต์เดี่ยว
export const fetchPostById = createAsyncThunk(
  "posts/fetchPostById",
  async (postId, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      let url, options, response;

      if (accessToken) {
        // สำหรับผู้ใช้ที่ล็อกอิน ให้ใช้ private endpoint พร้อม token
        url = `${API_URL}/api/posts/${postId}`;
        options = {
          headers: { Authorization: `Bearer ${accessToken}` },
        };
        response = await fetchWithRefresh(url, options, dispatch, getState);
      } else {
        // สำหรับ guest ให้ใช้ public endpoint ที่ไม่ต้องการ token
        url = `${API_URL}/api/public/posts/${postId}`;
        options = { headers: {} };
        response = await fetch(url, options);
      }

      if (!response.ok) throw new Error("Failed to fetch post");

      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ Thunk Action: อัปเดตโพสต์
export const updatePost = createAsyncThunk(
  "posts/updatePost",
  async (
    { postId, content, visibility, media },
    { rejectWithValue, getState, dispatch }
  ) => {
    try {
      const { accessToken } = getState().auth;
      const options = {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ content, visibility, media }),
      };

      const response = await fetchWithRefresh(
        `${API_URL}/api/posts/${postId}`,
        options,
        dispatch,
        getState
      );
      if (!response.ok) throw new Error("Failed to update post");

      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ Thunk Action: กด like (หรือ unlike) โพสต์
export const likePost = createAsyncThunk(
  "posts/likePost",
  async ({ postId, userId }, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const options = {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      };

      const response = await fetchWithRefresh(
        `${API_URL}/api/posts/${postId}/like`,
        options,
        dispatch,
        getState
      );
      if (!response.ok) throw new Error("Failed to toggle like");

      const data = await response.json();
      return { postId, likes: data.likes };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ Thunk Action: ลบโพสต์
export const deletePost = createAsyncThunk(
  "posts/deletePost",
  async (postId, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const options = {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
      };

      const response = await fetchWithRefresh(
        `${API_URL}/api/posts/${postId}`,
        options,
        dispatch,
        getState
      );

      if (!response.ok) throw new Error("Failed to delete post");

      return postId; // ส่ง `postId` กลับไปเพื่อลบจาก Redux Store
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ Thunk Action: เปิด/ปิดการแสดงความคิดเห็น
export const toggleCommenting = createAsyncThunk(
  "posts/toggleCommenting",
  async (postId, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const options = {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      };

      const response = await fetch(
        `${API_URL}/api/posts/${postId}/commenting`,
        options
      );

      if (!response.ok) throw new Error("Failed to toggle commenting");

      const data = await response.json();
      console.log(
        "🔄 Updated isCommentingEnabled:",
        data.post.isCommentingEnabled
      );

      return { postId, isCommentingEnabled: data.post.isCommentingEnabled };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateCommentCount = createAsyncThunk(
  "posts/updateCommentCount",
  async ({ postId, commentCount }) => {
    return { postId, commentCount };
  }
);

// ✅ Thunk Action: ดึงโพสต์ของ User ตาม userId
export const fetchPostsByUser = createAsyncThunk(
  "posts/fetchPostsByUser",
  async (userId, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const options = {
        headers: { Authorization: `Bearer ${accessToken}` },
      };

      const response = await fetchWithRefresh(
        `${API_URL}/api/posts/user/${userId}`,
        options,
        dispatch,
        getState
      );

      if (!response.ok) throw new Error("Failed to fetch user posts");

      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchSharedPostsByUser = createAsyncThunk(
  "posts/fetchSharedPostsByUser",
  async (userId, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const options = {
        headers: { Authorization: `Bearer ${accessToken}` },
      };

      const response = await fetchWithRefresh(
        `${API_URL}/api/posts/shared/${userId}`,
        options,
        dispatch,
        getState
      );

      if (!response.ok) throw new Error("Failed to fetch shared posts");

      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchBookmarkedPostsByUser = createAsyncThunk(
  "posts/fetchBookmarkedPostsByUser",
  async (userId, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const options = {
        headers: { Authorization: `Bearer ${accessToken}` },
      };

      const response = await fetchWithRefresh(
        `${API_URL}/api/posts/bookmarked/${userId}`,
        options,
        dispatch,
        getState
      );

      if (!response.ok) throw new Error("Failed to fetch bookmarked posts");

      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const reportPost = createAsyncThunk(
  "posts/reportPost",
  async (
    { postId, userId, reason },
    { rejectWithValue, getState, dispatch }
  ) => {
    try {
      const { accessToken } = getState().auth;
      const response = await fetch(`${API_URL}/api/posts/${postId}/report`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ userId, reason }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to report post");
      }
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const postSlice = createSlice({
  name: "posts",
  initialState: {
    posts: [],
    sharedPosts: [],
    bookmarkedPosts: [],
    selectedPost: null, // สำหรับเก็บโพสต์เดี่ยวที่ดึงมา
    status: "idle", // idle, loading, succeeded, failed
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // การสร้างโพสต์
      .addCase(createPost.pending, (state) => {
        state.status = "loading";
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.posts.unshift(action.payload);
      })
      .addCase(createPost.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // การดึงโพสต์ทั้งหมด
      .addCase(fetchPosts.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.posts = action.payload;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // การดึงโพสต์เดี่ยว
      .addCase(fetchPostById.pending, (state) => {
        state.status = "loading";
        state.selectedPost = null;
      })
      .addCase(fetchPostById.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.selectedPost = action.payload;
      })
      .addCase(fetchPostById.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(likePost.pending, (state) => {
        state.status = "loading";
      })
      .addCase(likePost.fulfilled, (state, action) => {
        state.status = "succeeded";
        const { postId, likes } = action.payload;
        const userId = action.meta.arg.userId;

        // Update posts array
        const index = state.posts.findIndex((post) => post.postId === postId);
        if (index !== -1) {
          state.posts[index].likes = likes;
          const alreadyLiked = state.posts[index].likesList?.some(
            (like) => like.userId === userId
          );
          if (alreadyLiked) {
            // ถ้าเคยไลค์แล้ว => ยกเลิกไลค์: เอา userId ออกจาก likesList
            state.posts[index].likesList = state.posts[index].likesList.filter(
              (like) => like.userId !== userId
            );
          } else {
            // ถ้าไม่เคยไลค์ => เพิ่ม userId เข้าไปใน likesList
            if (state.posts[index].likesList) {
              state.posts[index].likesList.push({ userId });
            } else {
              state.posts[index].likesList = [{ userId }];
            }
          }
        }

        // Update selectedPost หากโพสต์นั้นถูกแสดงในหน้า detail
        if (state.selectedPost && state.selectedPost.postId === postId) {
          state.selectedPost.likes = likes;
          const alreadyLiked = state.selectedPost.likesList?.some(
            (like) => like.userId === userId
          );
          if (alreadyLiked) {
            state.selectedPost.likesList = state.selectedPost.likesList.filter(
              (like) => like.userId !== userId
            );
          } else {
            if (state.selectedPost.likesList) {
              state.selectedPost.likesList.push({ userId });
            } else {
              state.selectedPost.likesList = [{ userId }];
            }
          }
        }
      })

      .addCase(likePost.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // Update
      .addCase(updatePost.pending, (state) => {
        state.status = "loading";
      })
      .addCase(updatePost.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.selectedPost = action.payload;
        const index = state.posts.findIndex(
          (post) => post.postId === action.payload.postId
        );
        if (index !== -1) {
          state.posts[index] = action.payload;
        }
      })
      .addCase(updatePost.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.posts = state.posts.filter(
          (post) => post.postId !== action.payload
        );
      })
      .addCase(toggleCommenting.fulfilled, (state, action) => {
        const { postId, isCommentingEnabled } = action.payload;
        const index = state.posts.findIndex((post) => post.postId === postId);
        if (index !== -1) {
          state.posts[index].isCommentingEnabled = isCommentingEnabled;
        }
      })
      .addCase(toggleBookmark.fulfilled, (state, action) => {
        const { postId, bookmarkCount, isBookmarked } = action.payload;
        const index = state.posts.findIndex((post) => post.postId === postId);
        if (index !== -1) {
          // อัปเดตจำนวน bookmark
          state.posts[index].bookmarkCount = bookmarkCount;

          // ใช้ userId จาก action.meta.arg แทนการอ่านจาก state.auth
          const userId = action.meta.arg.userId;

          // อัปเดต bookmarkedByUsers
          if (isBookmarked) {
            // เช็คว่ามีอยู่แล้วหรือยัง
            const alreadyIn = state.posts[index].bookmarkedByUsers?.some(
              (u) => u.userId === userId
            );
            if (!alreadyIn) {
              state.posts[index].bookmarkedByUsers.push({ userId });
            }
          } else {
            state.posts[index].bookmarkedByUsers = state.posts[
              index
            ].bookmarkedByUsers.filter((u) => u.userId !== userId);
          }

          if (state.selectedPost && state.selectedPost.postId === postId) {
            state.selectedPost.bookmarkCount = bookmarkCount;
            const userId = action.meta.arg.userId;
            if (isBookmarked) {
              const alreadyIn = state.selectedPost.bookmarkedByUsers?.some(
                (u) => u.userId === userId
              );
              if (!alreadyIn) {
                state.selectedPost.bookmarkedByUsers.push({ userId });
              }
            } else {
              state.selectedPost.bookmarkedByUsers =
                state.selectedPost.bookmarkedByUsers.filter(
                  (u) => u.userId !== userId
                );
            }
          }
        }
      })
      .addCase(toggleShare.fulfilled, (state, action) => {
        const { postId, isShared, shareCount, userId } = action.payload;

        // ✅ อัปเดตใน state.posts (Feed UI)
        const index = state.posts.findIndex((post) => post.postId === postId);
        if (index !== -1) {
          state.posts[index].shareCount = shareCount;

          if (isShared) {
            if (!state.posts[index].shares) {
              state.posts[index].shares = [];
            }
            state.posts[index].shares.push({ userId });
          } else {
            state.posts[index].shares = state.posts[index].shares.filter(
              (u) => u.userId !== userId
            );
          }
        }

        // ✅ อัปเดต `selectedPost` (Post Detail UI)
        if (state.selectedPost && state.selectedPost.postId === postId) {
          state.selectedPost.shareCount = shareCount;

          if (isShared) {
            if (!state.selectedPost.shares) {
              state.selectedPost.shares = [];
            }
            state.selectedPost.shares.push({ userId });
          } else {
            state.selectedPost.shares = state.selectedPost.shares.filter(
              (u) => u.userId !== userId
            );
          }
        }
      })

      .addCase(updateCommentCount.fulfilled, (state, action) => {
        const { postId, commentCount } = action.payload;
        if (state.selectedPost && state.selectedPost.postId === postId) {
          state.selectedPost = { ...state.selectedPost, commentCount }; // ✅ ใช้ spread operator เพื่อ trigger UI
        }
      })
      .addCase(fetchPostsByUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchPostsByUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.posts = action.payload; // ✅ อัปเดต state ด้วยโพสต์ของ userId
      })
      .addCase(fetchPostsByUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchSharedPostsByUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchSharedPostsByUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.sharedPosts = action.payload;
      })
      .addCase(fetchSharedPostsByUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchBookmarkedPostsByUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchBookmarkedPostsByUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.bookmarkedPosts = action.payload;
      })
      .addCase(fetchBookmarkedPostsByUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(reportPost.pending, (state) => {
        state.status = "loading";
      })
      .addCase(reportPost.fulfilled, (state, action) => {
        state.status = "succeeded";
        // ตัวอย่าง: คุณอาจจะเพิ่ม report ใหม่ลงใน post หรือแค่แสดงข้อความสำเร็จ
        console.log("Report post success:", action.payload);
      })
      .addCase(reportPost.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export default postSlice.reducer;
