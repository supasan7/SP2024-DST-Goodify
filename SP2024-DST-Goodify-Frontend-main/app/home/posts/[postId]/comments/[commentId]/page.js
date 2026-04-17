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
import { toggleCommentBookmark } from "@/app/slices/bookmarkSlice";
import {
  fetchCommentById,
  fetchReplies,
  createReply,
  toggleCommentLike,
} from "@/app/slices/commentSlice";
import { toggleCommentShare } from "@/app/slices/shareSlice";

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

export default function Comments() {
  const dispatch = useDispatch();
  const [showModal, setShowModal] = useState(false);
  const [showModalMore, setShowModalMore] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const { postId, commentId } = useParams();
  const { selectedComment, status } = useSelector((state) => state.comments);
  const { comments, status: commentsStatus } = useSelector(
    (state) => state.comments
  );
  const { user, accessToken } = useSelector((state) => state.auth);

  const [newReply, setnewReply] = useState("");

  const { replies } = useSelector((state) => state.comments);

  const repliesArray = replies[commentId] || [];

  const router = useRouter();

  const handleReplyClick = (replyId) => {
    router.push(`/home/posts/${postId}/comments/${replyId}`);
  };

  useEffect(() => {
    if (commentId) {
      dispatch(fetchCommentById({ postId: postId, commentId: commentId }));
      dispatch(fetchReplies(commentId));
    }
  }, [dispatch, commentId]);

  const requireLogin = (action) => {
    if (!user) {
      setShowLoginModal(true);
      return false;
    }
    return true;
  };

  const [images, setImages] = useState([]);

  const handleSubmitReply = () => {
    if (!newReply.trim()) {
      return;
    }

    dispatch(
      createReply({
        postId, // ✅ ระบุ postId ของโพสต์
        parentCommentId: Number(commentId), // ✅ ระบุว่า reply นี้เป็นของ commentId ไหน
        userId: user.userId,
        content: newReply,
        media: images, // ✅ รองรับรูปภาพใน reply
      })
    ).then(() => {
      console.log("Reply created successfully!");
    });

    // ✅ เคลียร์ค่าในฟอร์มหลังจากส่ง reply
    setnewReply("");
    setImages([]);
    setShowModal(false);
  };

  const handleModalOpen = () => {
    if (!requireLogin()) return;
    setShowModal(true);
  };

  const handleModalMoreOpen = () => {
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

  const timestamp = new Date(selectedComment?.createdAt).toLocaleString();

  console.log("User: ", user);

  return (
    <div className="postpage-container">
      <Header title="Post" navigate={`/home/posts/${postId}`} />
      <div className="postpage-content">
        {/* Post */}
        <h2
          className="font-semibold mb-4"
          style={{ paddingTop: "30px", paddingLeft: "5px" }}
        >
          Comments
        </h2>
        <div className="post-card" style={{ border: "none", outline: "none" }}>
          <div className="post-header">
            <div className="post-user-info">
              <img
                src={
                  selectedComment?.user?.profile.profilePic ||
                  "https://picsum.photos/200"
                }
                alt={selectedComment?.user?.firstName || "User"}
                className="profile-pic"
              />

              <div className="user-text">
                <span className="username">
                  {selectedComment?.user?.firstName}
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
          <p className="post-text">{selectedComment?.content}</p>
          {selectedComment?.media && (
            <div className="post-images">
              {selectedComment?.media.map((item, index) => (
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
            <div
              className="action-item"
              onClick={(e) => {
                e.stopPropagation();
                if (!requireLogin()) return;
                dispatch(
                  toggleCommentLike({
                    commentId: selectedComment.commentId,
                    userId: user.userId,
                  })
                );
              }}
            >
              {selectedComment?.likesList?.some(
                (like) => like.userId === user?.userId
              ) ? (
                <Heart className="action-icon" style={{ fill: "gray" }} />
              ) : (
                <Heart className="action-icon" style={{ fill: "none" }} />
              )}
              <span>{selectedComment?.likeCount || 0}</span>
            </div>

            <div className="action-item" onClick={(e) => e.stopPropagation()}>
              <MessageCircle className="action-icon" />
              <span>{selectedComment?.commentsCount || 0}</span>
            </div>
            <div
              className="action-item"
              onClick={(e) => {
                e.stopPropagation();
                if (!requireLogin()) return;
                dispatch(
                  toggleCommentShare({
                    userId: user.userId,
                    commentId: selectedComment.commentId,
                  })
                );
              }}
            >
              {selectedComment?.commentShares?.some(
                (share) => share.userId === user?.userId
              ) ? (
                <Repeat className="action-icon" style={{ fill: "gray" }} />
              ) : (
                <Repeat className="action-icon" style={{ fill: "none" }} />
              )}
              <span>{selectedComment?.shareCount || 0}</span>
            </div>
            <div
              className="action-item"
              onClick={(e) => {
                e.stopPropagation();
                if (!requireLogin()) return;
                dispatch(
                  toggleCommentBookmark({
                    userId: user.userId,
                    commentId: selectedComment.commentId,
                  })
                );
              }}
            >
              {selectedComment?.commentBookmarks?.some(
                (u) => u.userId === user?.userId
              ) ? (
                <Bookmark className="action-icon" style={{ fill: "gray" }} />
              ) : (
                <Bookmark className="action-icon" style={{ fill: "none" }} />
              )}
              <span>{selectedComment?.bookmarkCount || 0}</span>
            </div>
          </div>
        </div>
        {Array.isArray(repliesArray) && repliesArray.length > 0 && (
          <div className="comments-section">
            {repliesArray.map((reply) => (
              <div
                key={reply.commentId}
                className="comment-card"
                style={{
                  marginLeft: "20px",
                  paddingLeft: "10px",
                  borderLeft: "2px solid #ddd",
                }}
                onClick={() => handleReplyClick(reply.commentId)}
              >
                {/* Header ของ Reply */}
                <div className="post-header">
                  <div className="post-user-info">
                    <img
                      src={
                        reply.user?.profile?.profilePic ||
                        "https://picsum.photos/200"
                      }
                      alt={reply.user?.firstName || "User"}
                      className="profile-pic"
                    />
                    <div className="user-text">
                      <span className="username">{reply.user?.firstName}</span>
                      <span className="timestamp">
                        {new Date(reply.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <MoreHorizontal className="more-options" />
                </div>

                {/* เนื้อหาของ Reply */}
                <p className="post-text">
                  <span style={{ color: "#5F58B0" }}>
                    @{selectedComment?.user?.firstName}
                  </span>{" "}
                  {reply.content}
                </p>

                {/* รูปภาพ (ถ้ามี) */}
                {reply.media?.length > 0 && (
                  <div className="post-images">
                    {reply.media.map((item, index) => (
                      <img
                        key={index}
                        src={item.mediaUrl}
                        alt={`Reply media ${index + 1}`}
                        className="post-image"
                      />
                    ))}
                  </div>
                )}

                {/* ✅ ใช้ post-actions เหมือน Comment */}
                <div className="post-actions">
                  <div
                    className="action-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      dispatch(
                        toggleCommentLike({
                          commentId: reply.commentId,
                          userId: user.userId,
                        })
                      );
                    }}
                  >
                    {reply?.likesList?.some(
                      (like) => like.userId === user?.userId
                    ) ? (
                      <Heart className="action-icon" style={{ fill: "gray" }} />
                    ) : (
                      <Heart className="action-icon" style={{ fill: "none" }} />
                    )}
                    <span>{reply?.likeCount || 0}</span>
                  </div>
                  <div className="action-item">
                    <MessageCircle className="action-icon" />
                    <span>{reply?.commentsCount || 0}</span>
                  </div>
                  <div
                    className="action-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      dispatch(
                        toggleCommentShare({
                          userId: user.userId,
                          commentId: reply.commentId,
                        })
                      );
                    }}
                  >
                    {reply?.commentShares?.some(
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
                    <span>{reply?.shareCount || 0}</span>
                  </div>
                  <div
                    className="action-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      dispatch(
                        toggleCommentBookmark({
                          userId: user.userId,
                          commentId: reply.commentId,
                        })
                      );
                    }}
                  >
                    {reply?.commentBookmarks?.some(
                      (u) => u.userId === user?.userId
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
                    <span>{reply?.bookmarkCount || 0}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {/* ✅ ปุ่ม "Add a reply" (เหมือน Add a comment) */}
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
            Add a reply...
          </button>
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
                @{user.firstName}
              </span>
            </div>
            <div
              className="post-card-comment"
              style={{ border: "none", outline: "none" }}
            >
              <div className="post-header">
                <div className="post-user-info">
                  <img
                    src={user.profile.profilePic || "https://picsum.photos/200"}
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
                value={newReply}
                onChange={(e) => setnewReply(e.target.value)}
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
                    handleSubmitReply();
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
