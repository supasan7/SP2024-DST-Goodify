"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { Heart, UserPlus, MessageCircle, Share2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  followUser,
  unfollowUser,
  approveFollow,
  rejectFollow,
} from "@/app/slices/followSlice";
import { updateNotificationType } from "@/app/slices/notificationSlice";

export default function NotificationCard({ notification }) {
  // เรียก hooks ทั้งหมดในลำดับเดียวกัน
  const dispatch = useDispatch();
  const userSettings = useSelector((state) => state.userSettings.settings);
  const [isRequested, setIsRequested] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isNotificationVisible, setIsNotificationVisible] = useState(true);
  const user = useSelector((state) => state.auth.user);
  const router = useRouter();

  // Destructure notification object
  const {
    username,
    profilePic,
    action,
    updatedAt,
    postContent,
    commentContent,
    userId,
    postId,
    commentId,
    notificationId,
  } = notification;

  // ฟังก์ชันตรวจสอบการตั้งค่า notification
  const isNotificationEnabled = (action, settings) => {
    if (!settings) return true;
    switch (action) {
      case "like":
      case "like_comment":
        return settings.noti_likes;
      case "comment":
      case "reply":
        return settings.noti_comments;
      case "share":
      case "share_comment":
        return settings.noti_sharing;
      case "follow":
      case "request":
        return settings.noti_follow;
      default:
        return true;
    }
  };

  // useEffect สำหรับตั้งค่า isRequested และ isFollowing จากข้อมูลของ user
  useEffect(() => {
    const requested = user?.requested?.includes(userId);
    const following = user?.following?.includes(userId);
    setIsRequested(requested);
    setIsFollowing(following);
  }, [user, userId]);

  const timeAgo = formatDistanceToNow(new Date(updatedAt), {
    addSuffix: false,
  });

  const handleFollow = async () => {
    try {
      await dispatch(followUser(userId)).unwrap();
      setIsRequested(true); // เปลี่ยนสถานะเป็น Pending
    } catch (error) {
      console.error("Error following user:", error);
    }
  };

  const handleUnfollow = async () => {
    try {
      await dispatch(unfollowUser(userId)).unwrap();
      setIsFollowing(false);
    } catch (error) {
      console.error("Error unfollowing user:", error);
    }
  };

  const handleAcceptFollow = () => {
    dispatch(approveFollow(userId))
      .unwrap()
      .then(() => {
        dispatch(
          updateNotificationType({
            notificationId,
            newType: "follow",
          })
        );
      })
      .catch((err) => {
        console.error("Approve failed:", err);
      });
  };

  const handleDeleteFollow = () => {
    dispatch(rejectFollow(userId))
      .unwrap()
      .then(() => {
        setIsNotificationVisible(false); // ซ่อน notification เมื่อปฏิเสธ follow
      })
      .catch((err) => {
        console.error("Reject failed:", err);
      });
  };

  const handleCancelRequest = async () => {
    try {
      await dispatch(unfollowUser(userId)).unwrap();
      setIsRequested(false);
    } catch (error) {
      console.error("Error canceling request:", error);
    }
  };

  const getActionIcon = () => {
    switch (action) {
      case "like":
        return <Heart className="noti-icon noti-like-icon" />;
      case "comment":
        return <MessageCircle className="noti-icon noti-comment-icon" />;
      case "share":
        return <Share2 className="noti-icon noti-share-icon" />;
      default:
        return null;
    }
  };

  const getNotificationContent = () => {
    switch (action) {
      case "like":
        return (
          <>
            <div className="noti-header">
              <p className="noti-text">
                <strong>{username}</strong>{" "}
                {commentId ? "liked your comment" : "liked your post"}
              </p>
              <span className="noti-time">{timeAgo}</span>
            </div>
            {(commentContent || postContent) && (
              <div
                className="noti-content"
                onClick={() =>
                  router.push(
                    commentId
                      ? `/home/posts/${postId}/comments/${commentId}`
                      : `/home/posts/${postId}`
                  )
                }
              >
                {commentId
                  ? commentContent.length > 100
                    ? commentContent.slice(0, 100) + "..."
                    : commentContent
                  : postContent.length > 100
                  ? postContent.slice(0, 100) + "..."
                  : postContent}
              </div>
            )}
          </>
        );
      case "like_comment":
        return (
          <>
            <div className="noti-header">
              <p className="noti-text">
                <strong>{username}</strong> liked your comment
              </p>
              <span className="noti-time">{timeAgo}</span>
            </div>
            {commentContent && (
              <div
                className="noti-content"
                onClick={() =>
                  router.push(`/home/posts/${postId}/comments/${commentId}`)
                }
              >
                “
                {commentContent.length > 100
                  ? commentContent.slice(0, 100) + "..."
                  : commentContent}
                ”
              </div>
            )}
          </>
        );
      case "comment":
        return (
          <>
            <div className="noti-header">
              <p className="noti-text">
                <strong>{username}</strong> added a comment on your post
              </p>
              <span className="noti-time">{timeAgo}</span>
            </div>
            {commentContent && (
              <div
                className="noti-content"
                onClick={() =>
                  router.push(`/home/posts/${postId}/comments/${commentId}`)
                }
              >
                “
                {commentContent.length > 100
                  ? commentContent.slice(0, 100) + "..."
                  : commentContent}
                ”
              </div>
            )}
          </>
        );
      case "reply":
        return (
          <>
            <div className="noti-header">
              <p className="noti-text">
                <strong>{username}</strong> replied to your comment
              </p>
              <span className="noti-time">{timeAgo}</span>
            </div>
            {commentContent && (
              <div
                className="noti-content"
                onClick={() =>
                  router.push(`/home/posts/${postId}/comments/${commentId}`)
                }
              >
                “
                {commentContent.length > 100
                  ? commentContent.slice(0, 100) + "..."
                  : commentContent}
                ”
              </div>
            )}
          </>
        );
      case "request":
        return (
          <>
            <div className="noti-header">
              <p className="noti-text">
                <strong>{username}</strong> sent a follow request to you
              </p>
              <span className="noti-time">{timeAgo}</span>
            </div>
            <div className="noti-buttons">
              <button
                className="noti-button noti-confirm-button"
                onClick={handleAcceptFollow}
              >
                Confirm
              </button>
              <button
                className="noti-button following-button"
                onClick={handleDeleteFollow}
              >
                Delete
              </button>
            </div>
          </>
        );
      case "share":
        return (
          <>
            <div className="noti-header">
              <p className="noti-text">
                <strong>{username}</strong> shared your post
              </p>
              <span className="noti-time">{timeAgo}</span>
            </div>
            {postContent && (
              <div
                className="noti-content"
                onClick={() => router.push(`/home/posts/${postId}`)}
              >
                {postContent.length > 100
                  ? postContent.slice(0, 100) + "..."
                  : postContent}
              </div>
            )}
          </>
        );
      case "share_comment":
        return (
          <>
            <div className="noti-header">
              <p className="noti-text">
                <strong>{username}</strong> shared your comment
              </p>
              <span className="noti-time">{timeAgo}</span>
            </div>
            {commentContent && (
              <div
                className="noti-content"
                onClick={() =>
                  router.push(`/home/posts/${postId}/comments/${commentId}`)
                }
              >
                “
                {commentContent.length > 100
                  ? commentContent.slice(0, 100) + "..."
                  : commentContent}
                ”
              </div>
            )}
          </>
        );
      case "follow":
        return (
          <>
            <div className="noti-header">
              <p className="noti-text">
                <strong>{username}</strong> is now following you
              </p>
              <span className="noti-time">{timeAgo}</span>
            </div>
            <div className="noti-buttons">
              {isFollowing ? (
                <button
                  className="noti-button following-button"
                  onClick={handleUnfollow}
                >
                  Following
                </button>
              ) : isRequested ? (
                <button
                  className="noti-button following-button"
                  onClick={handleCancelRequest}
                >
                  Pending
                </button>
              ) : (
                <button
                  className="noti-button noti-confirm-button"
                  onClick={handleFollow}
                >
                  Follow Back
                </button>
              )}
            </div>
          </>
        );
      default:
        return null;
    }
  };

  // คำนวณ flag เพื่อดูว่าควร render notification หรือไม่ หลังจากเรียก hooks ทุกตัวแล้ว
  const shouldRender =
    userSettings === undefined || isNotificationEnabled(action, userSettings);

  if (!shouldRender || !isNotificationVisible) return null;

  return (
    <div className="noti-card">
      {/* Left Column: Profile Picture & Icon */}
      <div className="noti-left">
        <img src={profilePic} alt={username} className="noti-profile-pic" />
        <div className="noti-icon-container">{getActionIcon()}</div>
      </div>

      {/* Notification Content */}
      <div className="noti-right">{getNotificationContent()}</div>
    </div>
  );
}
