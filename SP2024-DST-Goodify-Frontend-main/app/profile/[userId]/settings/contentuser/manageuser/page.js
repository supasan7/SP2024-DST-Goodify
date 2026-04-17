"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import UserCardManage from "@/app/components/usercardmanage";
import SettingsHeader from "@/app/components/settingsheader";
import { fetchUserProfile } from "@/app/slices/userSlice";

export default function ManageUser() {
  const router = useRouter();
  const { userId } = useParams();
  const dispatch = useDispatch();
  useEffect(() => {
    if (userId) {
      dispatch(fetchUserProfile(userId));
    }
  }, [dispatch, userId]);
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
  };

  const MenuItem = ({ name, iconSrc, onClick }) => (
    <li className="menu-item" onClick={onClick}>
      <span className="menu-item-name">{name}</span>
      <img src={iconSrc} alt="Icon" className="menu-item-icon" />
    </li>
  );

  return (
    <div className="editprofile-container" style={{ marginTop: "80px" }}>
      {/* Header */}
      <SettingsHeader
        title={"Manage Users"}
        navigate={`/profile/${userId}/settings/contentuser`}
      />

      {/* Main Content */}
      <div
        className="settings-menu"
        style={{ width: "393px", marginTop: "20px" }}
      >
        <div>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            <MenuItem
              name="Muted Users"
              iconSrc="/images/gonext.png"
              onClick={() => {
                router.push(
                  `/profile/${userId}/settings/contentuser/manageuser/muted`
                );
              }}
            />
            <MenuItem
              name="Blocked Users"
              iconSrc="/images/gonext.png"
              onClick={() => {
                router.push(
                  `/profile/${userId}/settings/contentuser/manageuser/blocked`
                );
              }}
            />
            <MenuItem
              name="Besties"
              iconSrc="/images/gonext.png"
              onClick={() => {
                router.push(
                  `/profile/${userId}/settings/contentuser/manageuser/besties`
                );
              }}
            />
          </ul>
        </div>
      </div>

      {/* Footer */}
      {/* <Footer /> */}
    </div>
  );
}
