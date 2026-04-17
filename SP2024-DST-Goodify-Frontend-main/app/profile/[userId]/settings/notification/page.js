"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Header from "@/app/components/header";
import { styled } from "@mui/material/styles";
import Switch from "@mui/material/Switch";
import { fetchUserProfile } from "@/app/slices/userSlice";
import {
  fetchUserSettings,
  updateUserSettings,
} from "@/app/slices/userSettingSlice";

export default function NotificationSettings() {
  const { userId } = useParams();
  const dispatch = useDispatch();

  // ดึงข้อมูลจาก Redux store
  const userProfile = useSelector((state) => state.user.profile);
  const userSettings = useSelector((state) => state.userSettings.settings);

  // โหลดข้อมูลโปรไฟล์และการตั้งค่าผู้ใช้
  useEffect(() => {
    if (userId) {
      dispatch(fetchUserProfile(userId));
      dispatch(fetchUserSettings());
    }
  }, [dispatch, userId]);

  // ใช้ข้อมูลจาก userSettings ถ้ามี, ถ้ายังไม่มีให้ fallback เป็นค่า default
  const [notifications, setNotifications] = useState({
    noti_likes: userSettings?.noti_likes ?? true,
    noti_comments: userSettings?.noti_comments ?? true,
    noti_sharing: userSettings?.noti_sharing ?? true,
    noti_follow: userSettings?.noti_follow ?? true,
  });

  // เมื่อมีการอัปเดตข้อมูลใน Redux ให้ update local state ด้วย
  useEffect(() => {
    if (userSettings) {
      setNotifications({
        noti_likes: userSettings.noti_likes,
        noti_comments: userSettings.noti_comments,
        noti_sharing: userSettings.noti_sharing,
        noti_follow: userSettings.noti_follow,
      });
    }
  }, [userSettings]);

  const IOSSwitch = styled((props) => (
    <Switch
      focusVisibleClassName=".Mui-focusVisible"
      disableRipple
      {...props}
    />
  ))(({ theme }) => ({
    width: 36,
    height: 21,
    padding: 0,
    "& .MuiSwitch-switchBase": {
      padding: 0,
      margin: 2,
      transitionDuration: "300ms",
      "&.Mui-checked": {
        transform: "translateX(16px)",
        color: "#fff",
        "& + .MuiSwitch-track": {
          backgroundColor: "#2563EB",
          opacity: 1,
          border: 0,
          ...theme.applyStyles("dark", {
            backgroundColor: "#2ECA45",
          }),
        },
        "&.Mui-disabled + .MuiSwitch-track": {
          opacity: 0.5,
        },
      },
      "&.Mui-focusVisible .MuiSwitch-thumb": {
        color: "#33cf4d",
        border: "6px solid #fff",
      },
      "&.Mui-disabled .MuiSwitch-thumb": {
        color: theme.palette.grey[100],
        ...theme.applyStyles("dark", {
          color: theme.palette.grey[600],
        }),
      },
      "&.Mui-disabled + .MuiSwitch-track": {
        opacity: 0.7,
        ...theme.applyStyles("dark", {
          opacity: 0.3,
        }),
      },
    },
    "& .MuiSwitch-thumb": {
      boxSizing: "border-box",
      width: 16,
      height: 16,
    },
    "& .MuiSwitch-track": {
      borderRadius: 26 / 2,
      backgroundColor: "#E9E9EA",
      opacity: 1,
      transition: theme.transitions.create(["background-color"], {
        duration: 500,
      }),
      ...theme.applyStyles("dark", {
        backgroundColor: "#39393D",
      }),
    },
  }));

  const router = useRouter();

  const handleToggle = async (key) => {
    const newValue = !notifications[key];
    setNotifications((prev) => ({ ...prev, [key]: newValue }));

    try {
      await dispatch(updateUserSettings({ userId, [key]: newValue })).unwrap();
      // Optionally show success notification to the user
    } catch (error) {
      console.error("Update failed:", error);
      // Optionally rollback change or notify the user
    }
  };

  return (
    <div className="settings-global-container">
      <Header
        title="Notification Settings"
        navigate={`/profile/${userId}/settings`}
      />
      <div className="settings-container">
        <div className="reasons-container-privacy">
          {Object.entries(notifications).map(([key, value]) => (
            <label key={key} className="reason-item">
              <span className="reason-text">
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </span>
              <IOSSwitch
                sx={{ m: 1 }}
                checked={value}
                onChange={() => handleToggle(key)}
              />
            </label>
          ))}
        </div>
      </div>
      {/* Confirm Modal */}
    </div>
  );
}
