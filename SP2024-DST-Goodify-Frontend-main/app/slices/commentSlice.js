// slices/commentSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchWithRefresh } from "./utils/api";
import { updateCommentCount } from "./postSlice";
import { toggleCommentShare } from "./shareSlice";
import { toggleCommentBookmark } from "./bookmarkSlice";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Thunk สำหรับดึงคอมเมนต์ทั้งหมดของโพสต์
export const fetchComments = createAsyncThunk(
  "comments/fetchComments",
  async (postId, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const response = await fetchWithRefresh(
        `${API_URL}/api/posts/${postId}/comments`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
        dispatch,
        getState
      );
      if (!response.ok) throw new Error("Failed to fetch comments");
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// Thunk สำหรับดึงคอมเมนต์โดย commentId
export const fetchCommentById = createAsyncThunk(
  "comments/fetchCommentById",
  async ({ postId, commentId }, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      let url, options, response;

      if (accessToken) {
        // สำหรับผู้ใช้ที่ล็อกอิน ให้ใช้ private endpoint พร้อม token
        url = `${API_URL}/api/posts/${postId}/comments/${commentId}`;
        options = {
          headers: { Authorization: `Bearer ${accessToken}` },
        };
        response = await fetchWithRefresh(url, options, dispatch, getState);
      } else {
        // สำหรับ guest ให้ใช้ public endpoint ที่ไม่ต้องการ token
        url = `${API_URL}/api/public/posts/${postId}/comments/${commentId}`;
        options = { headers: {} };
        response = await fetch(url, options);
      }

      if (!response.ok) throw new Error("Failed to fetch comment");

      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// Thunk สำหรับสร้างคอมเมนต์ใหม่
export const createComment = createAsyncThunk(
  "comments/createComment",
  async (
    { postId, userId, content, media },
    { rejectWithValue, getState, dispatch }
  ) => {
    try {
      const { accessToken } = getState().auth;
      const response = await fetchWithRefresh(
        `${API_URL}/api/posts/${postId}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ userId, content, media }),
        },
        dispatch,
        getState
      );
      if (!response.ok) throw new Error("Failed to create comment");

      const data = await response.json();

      // ✅ Dispatch ไปอัปเดต `commentCount` ใน `postSlice.js`
      dispatch(updateCommentCount({ postId, commentCount: data.commentCount }));

      return data.fullComment;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// Thunk สำหรับ toggle ไลค์ของคอมเมนต์
export const toggleCommentLike = createAsyncThunk(
  "comments/toggleCommentLike",
  async (
    { postId, commentId, userId },
    { rejectWithValue, getState, dispatch }
  ) => {
    try {
      const { accessToken } = getState().auth;
      const response = await fetch(
        `${API_URL}/api/posts/${postId}/comments/${commentId}/like`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ userId }),
        }
      );
      if (!response.ok) throw new Error("Failed to toggle comment like");
      // คาดว่า API ส่งกลับ { commentId, isLiked, likeCount }
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchReplies = createAsyncThunk(
  "comments/fetchReplies",
  async (commentId, { rejectWithValue, getState, dispatch }) => {
    try {
      const { accessToken } = getState().auth;
      const response = await fetch(
        `${API_URL}/api/comments/${commentId}/replies`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch replies");
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const createReply = createAsyncThunk(
  "comments/createReply",
  async (
    { postId, parentCommentId, userId, content, media },
    { rejectWithValue, getState, dispatch }
  ) => {
    try {
      const { accessToken } = getState().auth;
      const response = await fetch(
        `${API_URL}/api/comments/${parentCommentId}/replies`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            postId,
            parentCommentId,
            userId,
            content,
            media,
          }),
        }
      );

      if (!response.ok) throw new Error("Failed to create reply");

      const data = await response.json();

      // ✅ โหลด replies ใหม่หลังจากสร้าง reply เสร็จ
      dispatch(fetchReplies(parentCommentId));

      return data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const commentSlice = createSlice({
  name: "comments",
  initialState: {
    comments: [],
    replies: {},
    selectedComment: null,
    status: "idle",
    error: null,
  },
  reducers: {
    updateCommentShareCount(state, action) {
      const { commentId, shareCount, isShared, userId } = action.payload;
      // อัปเดตใน comments หลัก
      const comment = state.comments.find((c) => c.commentId === commentId);
      if (comment) {
        comment.shareCount = shareCount;
        if (isShared) {
          // เพิ่ม user ถ้ายังไม่มีใน commentShares
          if (!comment.commentShares) {
            comment.commentShares = [{ userId }];
          } else if (
            !comment.commentShares.some((share) => share.userId === userId)
          ) {
            comment.commentShares.push({ userId });
          }
        } else {
          // ลบ user ออกจาก commentShares
          if (comment.commentShares) {
            comment.commentShares = comment.commentShares.filter(
              (share) => share.userId !== userId
            );
          }
        }
      }

      // อัปเดตใน selectedComment ถ้ามี
      if (
        state.selectedComment &&
        state.selectedComment.commentId === commentId
      ) {
        state.selectedComment.shareCount = shareCount;
        if (isShared) {
          if (!state.selectedComment.commentShares) {
            state.selectedComment.commentShares = [{ userId }];
          } else if (
            !state.selectedComment.commentShares.some(
              (share) => share.userId === userId
            )
          ) {
            state.selectedComment.commentShares.push({ userId });
          }
        } else {
          if (state.selectedComment.commentShares) {
            state.selectedComment.commentShares =
              state.selectedComment.commentShares.filter(
                (share) => share.userId !== userId
              );
          }
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // ดึงคอมเมนต์ทั้งหมด
      .addCase(fetchComments.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchComments.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.comments = action.payload;
      })
      .addCase(fetchComments.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // ดึงคอมเมนต์ตาม commentId
      .addCase(fetchCommentById.pending, (state) => {
        state.status = "loading";
        state.selectedComment = null;
      })
      .addCase(fetchCommentById.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.selectedComment = action.payload;
      })
      .addCase(fetchCommentById.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // สร้างคอมเมนต์ใหม่
      .addCase(createComment.pending, (state) => {
        state.status = "loading";
      })
      .addCase(createComment.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.comments.push(action.payload);
      })
      .addCase(createComment.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // Toggle ไลค์คอมเมนต์
      .addCase(toggleCommentLike.fulfilled, (state, action) => {
        // API คาดว่าจะส่งกลับ { commentId, isLiked, likeCount }
        const { commentId, isLiked, likeCount } = action.payload;
        const userId = action.meta.arg.userId;

        // อัปเดตใน state.comments
        const commentIndex = state.comments.findIndex(
          (comment) => comment.commentId === Number(commentId)
        );
        if (commentIndex !== -1) {
          state.comments[commentIndex].likeCount = likeCount;
          if (isLiked) {
            if (state.comments[commentIndex].likesList) {
              if (
                !state.comments[commentIndex].likesList.some(
                  (like) => like.userId === userId
                )
              ) {
                state.comments[commentIndex].likesList.push({ userId });
              }
            } else {
              state.comments[commentIndex].likesList = [{ userId }];
            }
          } else {
            if (state.comments[commentIndex].likesList) {
              state.comments[commentIndex].likesList = state.comments[
                commentIndex
              ].likesList.filter((like) => like.userId !== userId);
            }
          }
        }

        // อัปเดตใน state.selectedComment (ถ้ามี)
        if (
          state.selectedComment &&
          state.selectedComment.commentId === Number(commentId)
        ) {
          state.selectedComment.likeCount = likeCount;
          if (isLiked) {
            if (state.selectedComment.likesList) {
              if (
                !state.selectedComment.likesList.some(
                  (like) => like.userId === userId
                )
              ) {
                state.selectedComment.likesList.push({ userId });
              }
            } else {
              state.selectedComment.likesList = [{ userId }];
            }
          } else {
            if (state.selectedComment.likesList) {
              state.selectedComment.likesList =
                state.selectedComment.likesList.filter(
                  (like) => like.userId !== userId
                );
            }
          }
        }

        // อัปเดตใน state.replies (ถ้ามี comment ที่ถูก toggle อยู่ใน replies)
        Object.keys(state.replies).forEach((key) => {
          state.replies[key] = state.replies[key].map((reply) => {
            if (reply.commentId === Number(commentId)) {
              reply.likeCount = likeCount;
              if (isLiked) {
                if (reply.likesList) {
                  if (!reply.likesList.some((like) => like.userId === userId)) {
                    reply.likesList.push({ userId });
                  }
                } else {
                  reply.likesList = [{ userId }];
                }
              } else {
                if (reply.likesList) {
                  reply.likesList = reply.likesList.filter(
                    (like) => like.userId !== userId
                  );
                }
              }
            }
            return reply;
          });
        });
      })

      .addCase(toggleCommentLike.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchReplies.fulfilled, (state, action) => {
        const commentId = action.meta.arg;
        state.replies[commentId] = action.payload; // ✅ บันทึก replies แยกตาม commentId
      })
      .addCase(createReply.fulfilled, (state, action) => {
        const parentCommentId = action.payload.parentCommentId;
        if (state.replies[parentCommentId]) {
          state.replies[parentCommentId].push(action.payload); // ✅ เพิ่ม reply เข้าไปใน Redux
        }
      })
      .addCase(toggleCommentShare.fulfilled, (state, action) => {
        const { commentId, isShared, shareCount, commentShares } =
          action.payload;
        const commentIndex = state.comments.findIndex(
          (c) => c.commentId === commentId
        );

        if (commentIndex !== -1) {
          state.comments[commentIndex] = {
            ...state.comments[commentIndex], // ✅ คัดลอกค่าทั้งหมด
            shareCount, // ✅ อัปเดตจำนวนแชร์
            commentShares, // ✅ อัปเดตรายการแชร์จาก API
          };
        }

        if (
          state.selectedComment &&
          state.selectedComment.commentId === commentId
        ) {
          state.selectedComment = {
            ...state.selectedComment,
            shareCount,
            commentShares,
          };
        }
        Object.keys(state.replies).forEach((key) => {
          state.replies[key] = state.replies[key].map((reply) => {
            if (reply.commentId === commentId) {
              reply.shareCount = shareCount;
              reply.commentShares = commentShares;
            }
            return reply;
          });
        });
      })
      .addCase(toggleCommentBookmark.fulfilled, (state, action) => {
        const { commentId, isBookmarked, bookmarkCount, userId } =
          action.payload;
        // อัปเดตใน comments หลัก
        const comment = state.comments.find((c) => c.commentId === commentId);
        if (comment) {
          comment.bookmarkCount = bookmarkCount;
          // สมมุติว่าเราเก็บข้อมูล bookmark ของคอมเมนต์ไว้ในฟิลด์ commentBookmarks
          if (isBookmarked) {
            if (!comment.commentBookmarks) {
              comment.commentBookmarks = [{ userId }];
            } else if (
              !comment.commentBookmarks.some((b) => b.userId === userId)
            ) {
              comment.commentBookmarks.push({ userId });
            }
          } else {
            if (comment.commentBookmarks) {
              comment.commentBookmarks = comment.commentBookmarks.filter(
                (b) => b.userId !== userId
              );
            }
          }
        }
        // หากมี selectedComment ที่ตรงกันก็อัปเดตเช่นกัน
        if (
          state.selectedComment &&
          state.selectedComment.commentId === commentId
        ) {
          state.selectedComment.bookmarkCount = bookmarkCount;
          if (isBookmarked) {
            if (!state.selectedComment.commentBookmarks) {
              state.selectedComment.commentBookmarks = [{ userId }];
            } else if (
              !state.selectedComment.commentBookmarks.some(
                (b) => b.userId === userId
              )
            ) {
              state.selectedComment.commentBookmarks.push({ userId });
            }
          } else {
            if (state.selectedComment.commentBookmarks) {
              state.selectedComment.commentBookmarks =
                state.selectedComment.commentBookmarks.filter(
                  (b) => b.userId !== userId
                );
            }
          }
        }
        Object.keys(state.replies).forEach((key) => {
          state.replies[key] = state.replies[key].map((reply) => {
            if (reply.commentId === commentId) {
              reply.bookmarkCount = bookmarkCount;
              if (isBookmarked) {
                if (!reply.commentBookmarks) {
                  reply.commentBookmarks = [{ userId }];
                } else if (
                  !reply.commentBookmarks.some((b) => b.userId === userId)
                ) {
                  reply.commentBookmarks.push({ userId });
                }
              } else {
                if (reply.commentBookmarks) {
                  reply.commentBookmarks = reply.commentBookmarks.filter(
                    (b) => b.userId !== userId
                  );
                }
              }
            }
            return reply;
          });
        });
      });
  },
});

export const { updateCommentShareCount } = commentSlice.actions;
export default commentSlice.reducer;
