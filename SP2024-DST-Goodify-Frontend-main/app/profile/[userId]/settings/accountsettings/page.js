"use client";

import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import SettingsHeader from "@/app/components/settingsheader";
import { logoutUser } from "@/app/slices/authSlice";

export default function AccountSettings() {
  const { userId } = useParams();
  const dispatch = useDispatch();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      router.push("/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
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
        title={"Account Settings"}
        navigate={`/profile/${userId}/settings`}
      />

      {/* Main Content */}
      <div
        className="settings-menu"
        style={{ width: "393px", marginTop: "20px" }}
      >
        <div>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            <MenuItem
              name="Personal Information"
              iconSrc="/images/gonext.png"
              onClick={() => {
                router.push(
                  `/profile/${userId}/settings/accountsettings/editprofile`
                );
              }}
            />
            <MenuItem
              name="Change Password"
              iconSrc="/images/gonext.png"
              onClick={() => {
                router.push(
                  `/profile/${userId}/settings/accountsettings/changepassword`
                );
              }}
            />
            <MenuItem
              name="Delete Account"
              iconSrc="/images/gonext.png"
              onClick={() => {
                router.push(
                  `/profile/${userId}/settings/accountsettings/deleteaccount`
                );
              }}
            />
          </ul>
        </div>
        <div
          className="text-center text-[#F00000] font-inter text-sm font-semibold leading-[20px] tracking-[0.5px]"
          onClick={handleLogout}
        >
          Logout
        </div>
      </div>

      {/* Footer */}
      {/* <Footer /> */}
    </div>
  );
}
