"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import UserCardManage from "@/app/components/usercardmanage";
import { fetchUserProfile } from "@/app/slices/userSlice";

export default function Blocked() {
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
  const { userId } = useParams();
  const dispatch = useDispatch();
  useEffect(() => {
    if (userId) {
      dispatch(fetchUserProfile(userId));
    }
  }, [dispatch, userId]);
  // Mock user data
  const users = [
    {
      userId: 1,
      username: "plai",
      bio: "frontend developer",
      profilePic: "https://picsum.photos/200",
    },
    {
      userId: 2,
      username: "mook",
      bio: "ux designer",
      profilePic: "https://picsum.photos/200",
    },
    {
      userId: 3,
      username: "sai",
      bio: "backend developer",
      profilePic: "https://picsum.photos/200",
    },
    {
      userId: 4,
      username: "sai2",
      bio: "backend developer",
      profilePic: "https://picsum.photos/200",
    },
    {
      userId: 5,
      username: "sai3",
      bio: "backend developer",
      profilePic: "https://picsum.photos/200",
    },
  ];

  return (
    <div>
      <Header
        title={"Blocked Users"}
        navigate={`/profile/${userId}/settings/contentuser/manageuser`}
      />
      <div className="search-results" style={{ marginTop: "80px" }}>
        {/* Users Section */}
        {users && users.length > 0 && (
          <>
            {users.slice(0, undefined).map((user) => (
              <UserCardManage key={user.userId} user={user} type={"blocked"} />
            ))}
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}
