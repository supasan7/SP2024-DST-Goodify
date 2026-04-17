"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
  Heart,
  MessageCircle,
  Repeat,
  Bookmark,
  Ellipsis,
  X,
  Edit,
  EyeOff,
  MessageSquareOff,
  Trash2,
  Flag,
  UserRoundX,
  MessageSquare,
} from "lucide-react";
import Footer from "../components/footer";
import {
  fetchPosts,
  likePost,
  deletePost,
  toggleCommenting,
  reportPost,
} from "../slices/postSlice";
import { toggleBookmark } from "../slices/bookmarkSlice";
import { toggleShare } from "../slices/shareSlice";
import LoginModal from "./loginModal";
import { blockUser, muteUser } from "../slices/userSlice";

export default function Postslist({ posts, status }) {
  const router = useRouter();
  const [expandedPosts, setExpandedPosts] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [selectedPostUuid, setSelectedPostUuid] = useState(null);
  const { user, accessToken } = useSelector((state) => state.auth) || {};
  const dispatch = useDispatch();
  const bookmarkedPosts = useSelector((state) => state.bookmarks.bookmarks);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Compute the selected post from the posts array
  const selectedPost = posts.find((post) => post.postId === selectedPostId);
  // Use username if set; otherwise fall back to firstName (or post.username if needed)
  const ownerDisplayName = selectedPost
    ? selectedPost.user?.username
      ? `@${selectedPost.user.username}`
      : selectedPost.user?.firstName || selectedPost.username
    : "";

  const handleRequireLogin = () => {
    setShowLoginModal(true);
  };

  const handleModalOpen = (id, uuid) => {
    if (!accessToken) {
      handleRequireLogin();
      return;
    }
    console.log("Opening modal for Post ID:", id, "UUID:", uuid);
    setSelectedPostId(id);
    setSelectedPostUuid(uuid);
    setShowModal(true);
  };

  const toggleReadMore = (id) => {
    setExpandedPosts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleModalFeatures = (id, feature) => {
    if (feature === "edit") {
      router.push(`/home/edit/${id}`);
    } else if (feature === "hide") {
      console.log("Hide post", id);
    } else if (feature === "comment") {
      dispatch(toggleCommenting(id));
      setShowModal(false);
    } else if (feature === "delete") {
      dispatch(deletePost(id));
      setShowModal(false);
    } else if (feature === "report") {
      setShowReportModal(true);
    } else if (feature === "mute") {
      // เรียกใช้งาน muteUser ผ่าน userSlice
      dispatch(
        muteUser({ userId: user?.userId, mutedUserId: selectedPostUuid })
      )
        .unwrap()
        .then(() => {
          console.log("User muted successfully");
          setShowModal(false);
        })
        .catch((err) => {
          console.error("Mute failed:", err);
        });
    } else if (feature === "block") {
      // เรียกใช้งาน blockUser ผ่าน userSlice
      dispatch(
        blockUser({ userId: user?.userId, blockedUserId: selectedPostUuid })
      )
        .unwrap()
        .then(() => {
          console.log("User blocked successfully");
          setShowModal(false);
        })
        .catch((err) => {
          console.error("Block failed:", err);
        });
    }
  };

  const handleReportOptions = (reason) => {
    if (!accessToken) {
      handleRequireLogin();
      return;
    }
    dispatch(
      reportPost({ postId: selectedPostId, userId: user?.userId, reason })
    )
      .unwrap()
      .then(() => {
        console.log("Post reported successfully");
        setShowReportModal(false);
        setShowModal(false);
      })
      .catch((err) => {
        console.error("Report failed:", err);
      });
  };

  const handleCardClick = (id) => {
    console.log("clicked post", id);
    router.push(`/home/posts/${id}`);
  };

  const handleLikePost = (postId) => {
    if (!accessToken) {
      handleRequireLogin();
      return;
    }
    dispatch(likePost({ postId, userId: user?.userId }));
  };

  const handleBookmark = (postId) => {
    if (!accessToken) {
      handleRequireLogin();
      return;
    }
    dispatch(toggleBookmark({ userId: user?.userId, postId }));
  };

  const handleShare = (postId) => {
    if (!accessToken) {
      handleRequireLogin();
      return;
    }
    dispatch(toggleShare({ userId: user?.userId, postId }));
  };

  return (
    <div className="feed-container">
      {/* Feed Content */}
      <div className="feed-content" style={{ paddingBottom: "60px" }}>
        {posts.length === 0 && status === "succeeded" && (
          <p>No posts available.</p>
        )}
        {posts.map((post, index) => (
          <div
            key={post.postId || `post-${index}`}
            className="post-card"
            onClick={() => handleCardClick(post.postId)}
          >
            <div className="post-header">
              <div className="post-user-info">
                <img
                  src={
                    post?.user?.profile?.profilePic ||
                    "https://picsum.photos/200"
                  }
                  alt={post.username}
                  className="profile-pic"
                />
                <div className="user-text">
                  <span className="username">
                    {post.user && post.user.firstName
                      ? post.user.firstName
                      : post.username}
                  </span>
                  <span className="timestamp">
                    {new Date(post.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>
              <Ellipsis
                className="more-options"
                onClick={(e) => {
                  e.stopPropagation();
                  handleModalOpen(post.postId, post.userId);
                }}
              />
            </div>

            <p className="post-text">{post.content}</p>

            {post.media && post.media.length > 0 && (
              <div className="post-images">
                {post.media.map((media, mediaIndex) => (
                  <img
                    key={media.mediaId || `media-${post.postId}-${mediaIndex}`}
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
                  handleLikePost(post.postId);
                }}
              >
                {post.likesList?.some(
                  (like) => like.userId === user?.userId
                ) ? (
                  <Heart className="action-icon" style={{ fill: "gray" }} />
                ) : (
                  <Heart className="action-icon" style={{ fill: "none" }} />
                )}
                <span>{post.likes || 0}</span>
              </div>
              <div
                className={`action-item ${
                  post.isCommentingEnabled ? "" : "disabled"
                }`}
              >
                {post.isCommentingEnabled ? (
                  <MessageSquare className="action-icon" />
                ) : (
                  <MessageSquareOff className="action-icon text-gray-400" />
                )}
                <span>{post.commentCount || 0}</span>
              </div>

              <div
                className="action-item"
                onClick={(e) => {
                  e.stopPropagation();
                  handleShare(post.postId);
                }}
              >
                {post.shares?.some((share) => share.userId === user?.userId) ? (
                  <Repeat className="action-icon" style={{ fill: "gray" }} />
                ) : (
                  <Repeat className="action-icon" style={{ fill: "none" }} />
                )}
                <span>{post.shareCount || 0}</span>
              </div>

              <div
                className="action-item"
                onClick={(e) => {
                  e.stopPropagation();
                  handleBookmark(post.postId);
                }}
              >
                {post.bookmarkedByUsers?.some(
                  (u) => u.userId === user?.userId
                ) ? (
                  <Bookmark className="action-icon" style={{ fill: "gray" }} />
                ) : (
                  <Bookmark className="action-icon" style={{ fill: "none" }} />
                )}

                <span>{post.bookmarkCount || 0}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <LoginModal
        show={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />

      {/* Bottom Navigation */}
      <Footer />

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <X className="close-button" onClick={() => setShowModal(false)} />
            <ul>
              {user && user.userId === selectedPostUuid ? (
                // Content for when UUIDs match
                <>
                  <li
                    className="modal-item"
                    onClick={() => handleModalFeatures(selectedPostId, "edit")}
                  >
                    <Edit className="modal-icon" />
                    Edit
                  </li>
                  <li
                    className="modal-item"
                    onClick={() => handleModalFeatures(selectedPostId, "hide")}
                  >
                    <EyeOff className="modal-icon" />
                    Hide Post
                  </li>
                  <li
                    className="modal-item"
                    onClick={() =>
                      handleModalFeatures(selectedPostId, "comment")
                    }
                  >
                    {posts.find((post) => post.postId === selectedPostId)
                      ?.isCommentingEnabled ? (
                      <>
                        <MessageSquareOff className="modal-icon" />
                        Turn off commenting
                      </>
                    ) : (
                      <>
                        <MessageSquare className="modal-icon" />
                        Turn on commenting
                      </>
                    )}
                  </li>

                  <li
                    className="modal-item delete"
                    onClick={() =>
                      handleModalFeatures(selectedPostId, "delete")
                    }
                  >
                    <Trash2 className="modal-icon" />
                    Delete
                  </li>
                </>
              ) : (
                <>
                  <li
                    className="modal-item"
                    onClick={() => handleModalFeatures(selectedPostId, "mute")}
                  >
                    <MessageSquareOff className="modal-icon" />
                    {`Mute ${ownerDisplayName}`}
                  </li>
                  <li
                    className="modal-item"
                    onClick={() => handleModalFeatures(selectedPostId, "block")}
                  >
                    <UserRoundX className="modal-icon" />
                    {`Block ${ownerDisplayName}`}
                  </li>
                  <li
                    className="modal-item delete"
                    onClick={() =>
                      handleModalFeatures(selectedPostId, "report")
                    }
                  >
                    <Flag className="modal-icon" />
                    Report Content
                  </li>
                </>
              )}
              {showReportModal && (
                <div
                  className="modal-overlay"
                  onClick={() => setShowReportModal(false)}
                >
                  <div
                    className="modal-content"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <X
                      className="close-button"
                      onClick={() => setShowReportModal(false)}
                    />
                    <ul>
                      <li
                        className="modal-item-report"
                        onClick={() => handleReportOptions("spam")}
                      >
                        Spam
                        <small>This post contains spam or false content</small>
                      </li>
                      <li
                        className="modal-item-report"
                        onClick={() => handleReportOptions("harassment")}
                      >
                        Harassment or Hate Speech
                        <small>This post promotes bullying or hate</small>
                      </li>
                      <li
                        className="modal-item-report"
                        onClick={() => handleReportOptions("violence")}
                      >
                        Violence or Harm
                        <small>
                          This post contains threats or promotes harm
                        </small>
                      </li>
                      <li
                        className="modal-item-report"
                        onClick={() => handleReportOptions("nudity")}
                      >
                        Nudity or Sexual Content
                        <small>
                          This post shows explicit or inappropriate content
                        </small>
                      </li>
                      <li
                        className="modal-item-report"
                        onClick={() => handleReportOptions("misinformation")}
                      >
                        Misinformation
                        <small>This post spreads false information</small>
                      </li>
                      <li
                        className="modal-item-report"
                        onClick={() => handleReportOptions("ipviolation")}
                      >
                        Intellectual Property Violation
                        <small>This post infringes copyrights</small>
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
