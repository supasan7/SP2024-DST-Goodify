"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Home, Search, PlusCircle, Bell, User } from "lucide-react";
import LoginModal from "@/app/components/loginModal";

export default function Footer() {
  const router = useRouter();

  const [userId, setUserId] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setUserId(user.userId);
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }
  }, []);

  const handlePlusCircleClick = () => {
    if (!userId) {
      setShowLoginModal(true);
    } else {
      router.push("/home/create");
    }
  };

  const handleHomeClick = () => {
    router.push("/home");
  };

  const handleSearchClick = () => {
    if (!userId) {
      setShowLoginModal(true);
    } else {
      router.push("/home/search");
    }
  };

  const handleProfileClick = () => {
    if (!userId) {
      setShowLoginModal(true);
    } else {
      router.push(`/profile/${userId}`);
    }
  };

  const handleNotiClick = () => {
    if (!userId) {
      setShowLoginModal(true);
    } else {
      router.push(`/profile/${userId}/notifications`);
    }
  };

  return (
    <>
      <div className="bottom-nav">
        <Home className="nav-icon" onClick={handleHomeClick} />
        <Search className="nav-icon" onClick={handleSearchClick} />
        <PlusCircle className="nav-icon" onClick={handlePlusCircleClick} />
        <Bell className="nav-icon" onClick={handleNotiClick} />
        <User className="nav-icon" onClick={handleProfileClick} />
      </div>
      {showLoginModal && (
        <LoginModal
          show={true}
          onClose={() => {
            setShowLoginModal(false);
            router.push("/home");
          }}
        />
      )}
    </>
  );
}
