"use client";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { followUser, unfollowUser } from "@/app/slices/followSlice";
import Image from "next/image";

export default function UserCard({ user }) {
  // Fallback display name: ถ้า username เป็น null ให้รวม firstName กับ lastName
  const displayName = user.username
    ? `${user.username}`
    : `${user.firstName} ${user.lastName}`;

  // ใช้ข้อมูลจาก profile object ถ้ามี
  const profilePic = user.profile?.profilePic || "/images/default-profile.png";
  const bio = user.profile?.bio || "";

  const dispatch = useDispatch();

  // ใช้ค่าเริ่มต้นมาจาก user.isFollowing หรือ false
  const [isFollowing, setIsFollowing] = useState(user.isFollowing || false);
  // สำหรับกรณี follow request ยังไม่อนุมัติ
  const [isRequested, setIsRequested] = useState(user.isRequested || false);

  const handleFollow = async () => {
    // ถ้าเคยติดตามแล้วให้ยกเลิกติดตาม
    if (isFollowing) {
      try {
        await dispatch(unfollowUser(user.userId)).unwrap();
        setIsFollowing(false);
      } catch (error) {
        console.error("Failed to unfollow user:", error);
      }
    } else {
      try {
        const result = await dispatch(followUser(user.userId)).unwrap();
        // สมมติว่า API ส่งกลับ result ที่มี field isApproved
        // ถ้า follow request ได้รับอนุมัติ จะ set isFollowing เป็น true
        if (result && result.isApproved) {
          setIsFollowing(true);
          setIsRequested(false);
        } else {
          // หากยังไม่ได้รับอนุมัติ ให้ set isRequested เป็น true
          setIsRequested(true);
        }
      } catch (error) {
        console.error("Failed to follow user:", error);
      }
    }
  };

  return (
    <div className="user-card">
      <div className="user-info">
        {/* Profile Picture */}
        <img
          src={profilePic}
          alt={`${displayName}'s profile`}
          width={50}
          height={50}
          className="profile-picture"
        />
        {/* Username and Bio */}
        <div>
          <p className="username-search">{displayName}</p>
          <p className="bio">{bio}</p>
        </div>
      </div>
      {/* หากไม่ใช่บัญชีของตัวเอง ให้แสดงปุ่ม Follow */}
      {!user.isMe && (
        <button
          className={
            isFollowing
              ? "following-button"
              : isRequested
              ? "pending-button"
              : "follow-button"
          }
          onClick={handleFollow}
        >
          {isFollowing ? "Following" : isRequested ? "Pending" : "Follow"}
        </button>
      )}
    </div>
  );
}
