"use client";
import { useState } from "react";
import Image from "next/image";

export default function UserCardManage({ user, type, onRemove }) {
  const [isDeleted, setIsDeleted] = useState(false);

  const handleButtonClick = (type) => {
    setIsDeleted(true);
    // ยิง api เปลี่ยน status ตาม status เป็น switch case ก็ได้
    if (onRemove) onRemove(user.userId);
  };

  const renderMutedUser = () => (
    <div className="user-card">
      <div className="user-info">
        <img
          src={user.profilePic}
          alt={`${user.username}'s profile`}
          width={50}
          height={50}
          className="profile-picture"
        />
        <div>
          <p className="username-search">{user.username}</p>
          <p className="bio">{user.bio}</p>
        </div>
      </div>
      <button className={"follow-button"} onClick={handleButtonClick}>
        {"Unmute"}
      </button>
    </div>
  );

  const renderBlockedUser = () => (
    <div className="user-card">
      <div className="user-info">
        <img
          src={user.profilePic}
          alt={`${user.username}'s profile`}
          width={50}
          height={50}
          className="profile-picture"
        />
        <div>
          <p className="username-search">{user.username}</p>
          <p className="bio">{user.bio}</p>
        </div>
      </div>
      <button className={"follow-button"} onClick={handleButtonClick}>
        {"Unblock"}
      </button>
    </div>
  );

  const renderBesties = () => (
    <div className="user-card">
      <div className="user-info">
        <img
          src={user.profilePic}
          alt={`${user.username}'s profile`}
          width={50}
          height={50}
          className="profile-picture"
        />
        <div>
          <p className="username-search">{user.username}</p>
          <p className="bio">{user.bio}</p>
        </div>
      </div>
      <button className={"follow-button"} onClick={handleButtonClick}>
        {"Remove"}
      </button>
    </div>
  );

  const renderUserCard = () => {
    if (isDeleted) return null;
    switch (type) {
      case "muted":
        return renderMutedUser();
      case "blocked":
        return renderBlockedUser();
      case "besties":
        return renderBesties();
      default:
        return null;
    }
  };

  return renderUserCard();
}
