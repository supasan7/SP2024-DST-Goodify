"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfile } from "@/app/slices/userSlice";
import SettingsHeader from "@/app/components/settingsheader";

export default function Settings() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { userId } = useParams();
  const profileState = useSelector((state) => state.user);
  const profile = profileState?.profile || {};

  useEffect(() => {
    if (userId) {
      dispatch(fetchUserProfile(userId));
    }
  }, [dispatch, userId]);

  const MenuItem = ({ name, iconSrc, onClick }) => (
    <li className="menu-item" onClick={onClick}>
      <span className="menu-item-name">{name}</span>
      <img src={iconSrc} alt="Icon" className="menu-item-icon" />
    </li>
  );

  return (
    <div className="editprofile-container" style={{ marginTop: "80px" }}>
      <SettingsHeader title={"Settings"} navigate={`/profile/${userId}`} />

      <div
        className="settings-menu"
        style={{ width: "393px", marginTop: "20px" }}
      >
        <div>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            <MenuItem
              name="Account Settings"
              iconSrc="/images/gonext.png"
              onClick={() => {
                router.push(`/profile/${userId}/settings/accountsettings`);
              }}
            />
            <MenuItem
              name="Privacy Settings"
              iconSrc="/images/gonext.png"
              onClick={() => {
                router.push(`/profile/${userId}/settings/privacy`);
              }}
            />
            <MenuItem
              name="Notification Settings"
              iconSrc="/images/gonext.png"
              onClick={() => {
                router.push(`/profile/${userId}/settings/notification`);
              }}
            />
            <MenuItem
              name="Language Settings"
              iconSrc="/images/gonext.png"
              onClick={() => {
                router.push(`/profile/${userId}/settings/language`);
              }}
            />
            <MenuItem
              name="Content & User Settings"
              iconSrc="/images/gonext.png"
              onClick={() => {
                router.push(`/profile/${userId}/settings/contentuser`);
              }}
            />
          </ul>
        </div>
      </div>
    </div>
  );
}
