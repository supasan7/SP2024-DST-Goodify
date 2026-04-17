"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import { comment } from "postcss";
import NotificationCard from "@/app/components/notificationCard";
import { fetchNotifications } from "@/app/slices/notificationSlice";
import { fetchUserSettings } from "@/app/slices/userSettingSlice";

export default function Notifications() {
  const dispatch = useDispatch();
  const { items: notifications, status } = useSelector(
    (state) => state.notifications
  );

  useEffect(() => {
    dispatch(fetchNotifications());
    dispatch(fetchUserSettings());
  }, [dispatch]);

  const mockUserProfile = {
    userId: 2,
    username: "Plai",
    firstName: "Princhon",
    lastName: "Sriurairatana",
    isPrivate: true,
    followers: 100,
    following: 200,
    backgroundImage: "https://picsum.photos/200",
    profilePic: "https://picsum.photos/200",
    bio: "Passionate traveler",
    email: "plai@hotmail.com",
    dateOfBirth: "1999-01-01",
    gender: "Male",
    usersBlocked: [{ userId: 3 }],
    usersMuted: [{ userId: 3 }],
    usersFollowing: [{ userId: 2 }],
    usersFollowers: [{ userId: 4 }],
    requestedFollows: [{ userId: 5 }],
  };
  // Mock noti
  // parent คือคนดูโนติ userid คือคนที่ทำให้เกิดโนติ
  // const notifications = [
  //   {
  //     parentuserId: 2,
  //     userId: 1,
  //     username: "plai like",
  //     profilePic: "https://picsum.photos/200",
  //     action: "like",
  //     updatedAt: "2025-02-20 15:15:13",
  //     postId: 1,
  //     postContent:
  //       "testcontenttestcontenttestcontenttestcontenttestcontenttttttttttttttttttttttttttttttttttttttttttttttt",
  //     commentId: null,
  //     commentContent: null,
  //   },
  //   {
  //     parentuserId: 2,
  //     userId: 1,
  //     username: "mook comment",
  //     profilePic: "https://picsum.photos/200",
  //     action: "comment",
  //     updatedAt: "2025-02-20 15:15:13",
  //     postId: 1,
  //     postContent: "testcontent",
  //     commentId: 1,
  //     commentContent: "test example comment",
  //   },
  //   {
  //     parentuserId: 2,
  //     userId: 3,
  //     username: "sai follow",
  //     profilePic: "https://picsum.photos/200",
  //     action: "follow",
  //     updatedAt: "2025-02-20 15:15:13",
  //     postId: null,
  //     postContent: null,
  //     commentId: null,
  //     commentContent: null,
  //   },
  //   {
  //     parentuserId: 2,
  //     userId: 4,
  //     username: "sai share",
  //     profilePic: "https://picsum.photos/200",
  //     action: "share",
  //     updatedAt: "2025-02-20 15:15:13",
  //     postId: 1,
  //     postContent: "testcontent",
  //     commentId: null,
  //     commentContent: null,
  //   },
  //   {
  //     parentuserId: 2,
  //     userId: 5,
  //     username: "sai request",
  //     profilePic: "https://picsum.photos/200",
  //     action: "request",
  //     updatedAt: "2025-02-20 15:15:13",
  //     postId: null,
  //     postContent: null,
  //     commentId: null,
  //     commentContent: null,
  //   },
  // ];

  return (
    <div>
      <Header title={"Notifications"} noback />

      <div style={{ marginTop: "80px" }}>
        {notifications.map((notif, index) => (
          <NotificationCard
            key={index}
            notification={{
              userId: notif.sender?.userId,
              username: notif.sender?.username || notif.sender?.firstName,
              profilePic:
                notif.sender?.profile?.profilePic ||
                "/images/default-profile.png",
              action: notif.type,
              updatedAt: notif.createdAt,
              postId: notif.post?.postId,
              postContent: notif.post?.content,
              commentId: notif.comment?.commentId,
              commentContent: notif.comment?.content,
              notificationId: notif.notificationId,
            }}
          />
        ))}
      </div>
      <Footer />
    </div>
  );
}
