"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Ellipsis,
  Repeat,
  X,
  MoreHorizontal,
} from "lucide-react";
import Header from "@/app/components/header";
import Footer from "@/app/components/footer";
import LoginModal from "@/app/components/loginModal";
import { fetchPostById, likePost } from "@/app/slices/postSlice";
import {
  toggleBookmark,
  toggleCommentBookmark,
} from "@/app/slices/bookmarkSlice";
import { toggleShare, toggleCommentShare } from "@/app/slices/shareSlice";
import {
  fetchComments,
  createComment,
  toggleCommentLike,
} from "@/app/slices/commentSlice";

console.log();

const mockPost = {
  id: 1,
  uuid: 1,
  username: "plai",
  profilePic: "https://picsum.photos/200",
  timestamp: "2h ago",
  content:
    "Finally moved into my new space, and I'm absolutely loving the fresh, cozy vibe here! The natural light in the living room is perfect for morning coffee, and the bedroom feels like a calm retreat. I've got a few ideas to add personal touches, but it already feels like home. Excited to experience",
  image: [],
  likes: 0,
  comments: 1,
  shares: 3,
  saves: 7,
};

export default function Post() {
  const router = useRouter();
  const params = useParams();
  const dispatch = useDispatch();
  const [showModal, setShowModal] = useState(false);
  const [showModalMore, setShowModalMore] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const { postId } = useParams();
  const { selectedPost, status } = useSelector((state) => state.posts);
  const { comments, status: commentsStatus } = useSelector(
    (state) => state.comments
  );
  const { user, accessToken } = useSelector((state) => state.auth);

  const [newComment, setNewComment] = useState("");

  const sortedComments = [];

  comments.forEach((comment) => {
    if (comment.parentCommentId === null) {
      sortedComments.push(comment); // ✅ เพิ่มคอมเมนต์หลัก

      // ✅ หา reply ล่าสุดของคอมเมนต์นั้น (ถ้ามี)
      const latestReply = comments
        .filter((reply) => reply.parentCommentId === comment.commentId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0]; // หาตัวล่าสุด

      if (latestReply) {
        sortedComments.push(latestReply); // ✅ เพิ่มเฉพาะ reply ล่าสุด
      }
    }
  });

  useEffect(() => {
    if (postId) {
      dispatch(fetchPostById(postId));
      dispatch(fetchComments(postId));
    }
  }, [dispatch, postId]);

  const requireLogin = (action) => {
    if (!user) {
      setShowLoginModal(true);
      return false;
    }
    return true;
  };

  const handleLike = (e) => {
    e.stopPropagation();
    if (!requireLogin()) return;
    dispatch(likePost({ postId: selectedPost.postId, userId: user.userId }));
  };

  const handleToggleBookmark = (e) => {
    e.stopPropagation();
    if (!requireLogin()) return;
    dispatch(
      toggleBookmark({ userId: user.userId, postId: selectedPost.postId })
    );
  };

  const handleToggleShare = (e) => {
    e.stopPropagation();
    if (!requireLogin()) return;
    dispatch(toggleShare({ userId: user.userId, postId: selectedPost.postId }));
  };

  const handleCardClick = (id) => {
    router.push(`/home/posts/${postId}/comments/${id}`);
  };

  const [images, setImages] = useState([]);
  console.log("modal", showModal);

  const handleSubmitComment = () => {
    console.log("handleSubmitComment CALLED!");
    if (!newComment.trim()) {
      console.log("No comment text, returning...");
      return;
    }
    dispatch(
      createComment({
        postId,
        userId: user.userId,
        content: newComment,
        media: images,
      })
    );
    setNewComment("");
    setImages([]);
    setShowModal(false);
  };

  const handleModalOpen = () => {
    if (!requireLogin()) return;
    setShowModal(true);
  };

  const handleModalMoreOpen = () => {
    if (!requireLogin()) return;
    setShowModalMore(true);
  };

  const handleUploadImage = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    if (images.length + files.length > 2) {
      alert("You can only upload up to 2 images.");
      return;
    }

    const newFiles = files.slice(0, 2 - images.length);
    const resizedImages = await Promise.all(
      newFiles.map((file) => resizeImage(file))
    );
    setImages((prev) => [...prev, ...resizedImages]);
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const resizeImage = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");

          const maxWidth = 800;
          const maxHeight = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height *= maxWidth / width;
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width *= maxHeight / height;
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);

          const finalBase64 = canvas.toDataURL("image/jpeg", 0.7);
          resolve({
            mediaUrl: finalBase64,
            previewUrl: finalBase64,
            mediaType: "Image",
          });
        };
      };
    });
  };

  const timestamp = new Date(selectedPost?.createdAt).toLocaleString();

  return (
    <div className="postpage-container">
      <Header title="Post" navigate="/home" />
      <div className="postpage-content">
        {/* Post */}
        <div className="post-card" style={{ border: "none", outline: "none" }}>
          <div className="post-header">
            <div className="post-user-info">
              <img
                src={
                  selectedPost?.user?.profile.profilePic ||
                  "https://picsum.photos/200"
                }
                alt={selectedPost?.user?.firstName || "User"}
                className="profile-pic"
              />

              <div className="user-text">
                <span
                  className="username"
                  onClick={() =>
                    router.push(`/profile/${selectedPost?.user?.userId}`)
                  }
                >
                  {selectedPost?.user?.firstName}
                </span>
                <span className="timestamp">{timestamp}</span>
              </div>
            </div>
            <Ellipsis
              className="more-options"
              onClick={(e) => {
                e.stopPropagation();
                handleModalMoreOpen(mockPost.postId, mockPost.userId);
              }}
            />
          </div>
          <p className="post-text">{selectedPost?.content}</p>
          {selectedPost?.media && (
            <div className="post-images">
              {selectedPost?.media.map((item, index) => (
                <img
                  key={index}
                  src={item.mediaUrl}
                  alt={`Post media ${index + 1}`}
                  className="post-image"
                  onClick={(e) => e.stopPropagation()}
                />
              ))}
            </div>
          )}
          <div className="post-actions">
            <div className="action-item" onClick={handleLike}>
              {selectedPost?.likesList?.some(
                (like) => like.userId === user?.userId
              ) ? (
                <Heart className="action-icon" style={{ fill: "gray" }} />
              ) : (
                <Heart className="action-icon" style={{ fill: "none" }} />
              )}
              <span>{selectedPost?.likes || 0}</span>
            </div>

            <div className="action-item" onClick={(e) => e.stopPropagation()}>
              <MessageCircle className="action-icon" />
              <span>{selectedPost?.commentCount || 0}</span>
            </div>
            <div className="action-item" onClick={handleToggleShare}>
              {selectedPost?.shares?.some(
                (share) => share.userId === user?.userId
              ) ? (
                <Repeat className="action-icon" style={{ fill: "gray" }} />
              ) : (
                <Repeat className="action-icon" style={{ fill: "none" }} />
              )}
              <span>{selectedPost?.shareCount}</span>
            </div>
            <div className="action-item" onClick={handleToggleBookmark}>
              {selectedPost?.bookmarkedByUsers?.some(
                (u) => u.userId === user?.userId
              ) ? (
                <Bookmark className="action-icon" style={{ fill: "gray" }} />
              ) : (
                <Bookmark className="action-icon" style={{ fill: "none" }} />
              )}
              <span>{selectedPost?.bookmarkCount || 0}</span>
            </div>
          </div>
        </div>
        {/* Comments Section */}
        <div className="comments-section">
          <h2 className="font-semibold mb-4">Comments</h2>
          {sortedComments.map((comment, index) => {
            const isReply = comment.parentCommentId !== null;

            return (
              <div
                className="comment-card"
                key={comment.commentId}
                onClick={() => handleCardClick(comment.commentId)}
                style={{
                  position: "relative",
                }}
              >
                {!isReply &&
                  sortedComments[index + 1]?.parentCommentId ===
                    comment.commentId && (
                    <div
                      style={{
                        position: "absolute",
                        left: "35px",
                        top: "80px",
                        bottom: "-25px",
                        width: "2px",
                        backgroundColor: "#ccc",
                      }}
                    />
                  )}

                <div className="post-header">
                  <div className="post-user-info">
                    <img
                      src={
                        comment?.user?.profile.profilePic ||
                        "https://picsum.photos/200"
                      }
                      alt={comment?.user?.firstName || "User"}
                      className="profile-pic"
                    />
                    <div className="user-text">
                      <span className="username">
                        {comment?.user?.firstName}
                      </span>
                      <span className="timestamp">
                        {new Date(comment?.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <Ellipsis
                    className="more-options"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!requireLogin()) return;
                      handleModalMoreOpen(comment.commentId, comment.userId);
                    }}
                  />
                </div>
                <div className="post-text-id">
                  <p>@{selectedPost?.user?.firstName}</p>
                  <p>{comment.content}</p>
                </div>
                {comment.media && comment.media.length > 0 && (
                  <div className="post-images">
                    {comment.media.map((media, mediaIndex) => (
                      <img
                        key={
                          media.mediaId ||
                          `media-${comment.commentId}-${mediaIndex}`
                        }
                        src={media.mediaUrl}
                        alt="Post Media"
                        className="post-image"
                      />
                    ))}
                  </div>
                )}
                <div className="post-actions">
                  <div
                    className="action-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!requireLogin()) return;
                      dispatch(
                        toggleCommentLike({
                          postId: selectedPost.postId,
                          commentId: comment.commentId,
                          userId: user.userId,
                        })
                      );
                    }}
                  >
                    {comment.likesList?.some(
                      (like) => like.userId === user?.userId
                    ) ? (
                      <Heart className="action-icon" style={{ fill: "gray" }} />
                    ) : (
                      <Heart className="action-icon" style={{ fill: "none" }} />
                    )}
                    <span>{comment.likeCount ? comment.likeCount : 0}</span>
                  </div>

                  <div
                    className="action-item"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MessageCircle className="action-icon" />
                    <span>{comment.commentsCount || 0}</span>
                  </div>
                  <div
                    className="action-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!requireLogin()) return;
                      dispatch(
                        toggleCommentShare({
                          userId: user.userId,
                          commentId: comment.commentId,
                        })
                      );
                    }}
                  >
                    {comment?.commentShares?.some(
                      (share) => share.userId === user?.userId
                    ) ? (
                      <Repeat
                        className="action-icon"
                        style={{ fill: "gray" }}
                      />
                    ) : (
                      <Repeat
                        className="action-icon"
                        style={{ fill: "none" }}
                      />
                    )}
                    <span>{comment.shareCount || 0}</span>
                  </div>
                  <div
                    className="action-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!requireLogin()) return;
                      dispatch(
                        toggleCommentBookmark({
                          userId: user.userId,
                          commentId: comment.commentId,
                        })
                      );
                    }}
                  >
                    {comment.commentBookmarks?.some(
                      (b) => b.userId === user?.userId
                    ) ? (
                      <Bookmark
                        className="action-icon"
                        style={{ fill: "gray" }}
                      />
                    ) : (
                      <Bookmark
                        className="action-icon"
                        style={{ fill: "none" }}
                      />
                    )}
                    <span>{comment.bookmarkCount || 0}</span>
                  </div>
                </div>
              </div>
            );
          })}
          {/* Add Comment Input */}
          <div className="add-comment">
            <img
              src={user?.profile?.profilePic || "https://picsum.photos/200"}
              alt="Profile"
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
              }}
            />
            <button className="add-comment-btn" onClick={handleModalOpen}>
              Add a comment...
            </button>
          </div>
        </div>
      </div>
      <Footer />
      {showLoginModal && (
        <LoginModal show={true} onClose={() => setShowLoginModal(false)} />
      )}
      {/* modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                position: "absolute",
                top: "20px",
                left: "20px",
                fontSize: "14px",
              }}
            >
              replying to{" "}
              <span
                style={{
                  color: "#5F58B0",
                  cursor: "pointer",
                }}
                onClick={() => console.log(`Navigating to ${user.firstName}`)}
              >
                @{selectedPost?.user?.firstName}
              </span>
            </div>
            <div
              className="post-card-comment"
              style={{ border: "none", outline: "none" }}
            >
              <div className="post-header">
                <div className="post-user-info">
                  <img
                    src={
                      user?.profile?.profilePic || "https://picsum.photos/200"
                    }
                    alt={user.firstName}
                    className="profile-pic"
                  />
                  <div className="user-text">
                    <span className="username">{user.firstName}</span>{" "}
                  </div>
                </div>
              </div>
              <textarea
                className="post-input"
                placeholder="Add a comment..."
                style={{ fontSize: "14px" }}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              ></textarea>

              {/* Image Upload Section */}
              <div
                className="post-images"
                style={{ display: "flex", flexWrap: "wrap" }}
              >
                {images.map((image, index) => (
                  <div
                    key={index}
                    className="image-wrapper"
                    style={{ position: "relative", display: "inline-block" }}
                  >
                    <img
                      src={image.previewUrl}
                      alt={`Preview ${index + 1}`}
                      className="post-image"
                      style={{
                        width: "124px",
                        height: "114px",
                        objectFit: "cover",
                      }}
                    />
                    <button
                      className="remove-image-button"
                      onClick={() => removeImage(index)}
                      style={{
                        position: "absolute",
                        top: "5px",
                        right: "5px",
                        background: "rgba(0,0,0,0.7)",
                        color: "white",
                        border: "none",
                        borderRadius: "50%",
                        width: "24px",
                        height: "24px",
                        fontSize: "16px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                      }}
                    >
                      ✖
                    </button>
                  </div>
                ))}
                {images.length < 2 && (
                  <label htmlFor="image-upload" className="upload-placeholder">
                    <div
                      className="post-image"
                      style={{
                        backgroundColor: "#E0E0E0",
                        width: "124px",
                        height: "114px",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <img
                        src="/images/camera.png"
                        alt="Upload"
                        style={{ width: "42px", height: "42px" }}
                      />
                    </div>
                  </label>
                )}
              </div>
              <input
                type="file"
                id="image-upload"
                accept="image/*"
                className="hidden"
                multiple
                onChange={handleUploadImage}
              />

              <div
                className="post-bottom"
                onClick={handleModalOpen}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  cursor: "pointer",
                }}
              >
                <button
                  className="comment-cancel-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowModal(false);
                  }}
                >
                  Cancel
                </button>
                <button
                  className="post-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSubmitComment();
                  }}
                >
                  Comment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
