"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Header from "@/app/components/header";
import Footer from "@/app/components/footer";
import OkayModalOnclose from "@/app/components/okaymodalonclose";
import {
  Settings,
  Lock,
  Bell,
  BellOff,
  Ellipsis,
  X,
  MessageSquareOff,
  Flag,
  UserRoundX,
} from "lucide-react";
import {
  fetchPostById,
  updatePost,
  fetchPostsByUser,
  fetchSharedPostsByUser,
  fetchBookmarkedPostsByUser,
} from "@/app/slices/postSlice";
import Postslist from "@/app/components/postslist";
import { fetchUserProfile } from "@/app/slices/userSlice";
import {
  followUser,
  unfollowUser,
  approveFollow,
  rejectFollow,
} from "@/app/slices/followSlice";

export default function Profile() {
  const { userId } = useParams();
  const router = useRouter();
  const dispatch = useDispatch();
  const [selectedTab, setSelectedTab] = useState("post");
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const [isScrolled, setIsScrolled] = useState(false);
  const profileState = useSelector((state) => state.user);
  const profile = profileState?.profile || {}; // ✅ ป้องกัน undefined
  const { bookmarkedPosts, posts, sharedPosts } = useSelector(
    (state) => state.posts
  );
  const visiblePosts = posts.filter((post) => !post.isHidden);
  const hiddenPosts = posts.filter((post) => post.isHidden);

  useEffect(() => {
    if (selectedTab === "share") {
      dispatch(fetchSharedPostsByUser(userId));
    }
  }, [selectedTab, userId, dispatch]);

  useEffect(() => {
    if (selectedTab === "save") {
      dispatch(fetchBookmarkedPostsByUser(userId));
    }
  }, [selectedTab, userId, dispatch]);

  const displayedPosts =
    selectedTab === "share"
      ? sharedPosts
      : selectedTab === "save"
      ? bookmarkedPosts
      : selectedTab === "hidden"
      ? hiddenPosts
      : visiblePosts;

  const handleModalFeatures = (id, feature) => {
    if (feature === "edit") {
      console.log("Edit post", id);
      router.push(`/home/edit/${id}`);
    } else if (feature === "hide") {
      console.log("Hide post", id);
    } else if (feature === "comment") {
      dispatch(toggleCommenting(id));
      setShowModal(false);
      console.log("Toggled commenting for post", id);
    } else if (feature === "delete") {
      dispatch(deletePost(id));
      setShowModal(false);
      console.log("Delete post", id);
    } else if (feature === "report") {
      setShowReportModal(true);
    }
  };

  const handleReportOptions = (reason) => {
    //sai dispatch reason
    setShowModal(false);
    setShowReportModal(false);
    setShowConfirmationModal(true);
  };

  useEffect(() => {
    if (userId) {
      dispatch(fetchPostsByUser(userId));
      dispatch(fetchUserProfile(userId));
    }
  }, [dispatch, userId]);

  const isSelfProfile = user?.userId === profile?.userId;

  const isProfileMuted = user?.mutedUsers?.includes(profile.userId);
  const isProfileBlocked = user?.blockedUsers?.includes(profile.userId);

  const isIncomingRequest = user?.requestedByOthers?.includes(profile.userId);

  const isFollowingThisProfile = user?.following?.includes(profile.userId);
  const isFollowedByThisProfile = profile?.following?.includes(user.userId);
  const isRequestedThisProfile = user?.requested?.includes(profile.userId);
  //private
  const shouldShowPrivateMessage =
    !isFollowingThisProfile && profile.isPrivate && !isSelfProfile;

  useEffect(() => {
    if (isIncomingRequest) {
      setShowRequestModal(true);
    }
  }, [isIncomingRequest]);

  const handleFollow = () => {
    if (!user || !profile) return;
    dispatch(followUser(profile.userId));
  };

  const handleUnfollow = () => {
    if (!user || !profile) return;
    dispatch(unfollowUser(profile.userId));
  };

  const closeAllModals = () => {
    setShowModal(false);
    setShowReportModal(false);
    setShowConfirmationModal(false);
  };

  console.log("User", user);

  return (
    <div>
      {/* Full Profile Header */}
      {!isScrolled && (
        <div className={`profile-top ${isScrolled ? "hidden" : ""}`}>
          <div
            className="profile-top-background"
            style={{ backgroundImage: `url(${profile.backgroundImage})` }}
          >
            <div className="profile-topright">
              {isProfileBlocked ? (
                <div className="profile-topright-button">
                  <Ellipsis
                    size={32}
                    color="#4F46E5"
                    onClick={() => setShowModal(true)}
                  />
                </div>
              ) : isSelfProfile ? (
                <div className="profile-topright-button">
                  <Settings
                    size={32}
                    color="#4F46E5"
                    onClick={() => router.push(`/profile/${userId}/settings`)}
                  />
                </div>
              ) : isProfileMuted ? (
                <div className="profile-topright-buttons">
                  <div className="profile-topright-button">
                    <BellOff
                      size={32}
                      color="#4F46E5"
                      onClick={() => router.push("/profile/settings")}
                    />
                  </div>
                  <div className="profile-topright-button">
                    <Ellipsis
                      size={32}
                      color="#4F46E5"
                      onClick={() => setShowModal(true)}
                    />
                  </div>
                </div>
              ) : (
                <div className="profile-topright-buttons">
                  <div className="profile-topright-button">
                    <Bell
                      size={32}
                      color="#4F46E5"
                      onClick={() => router.push("/profile/settings")}
                    />
                  </div>
                  <div className="profile-topright-button">
                    <Ellipsis
                      size={32}
                      color="#4F46E5"
                      onClick={() => setShowModal(true)}
                    />
                  </div>
                </div>
              )}
            </div>

            <div
              className={`profile-profilepic${
                isFollowedByThisProfile ? "" : "-unfollowed"
              }`}
              style={{
                width: "120px",
                height: "120px",
                borderRadius: "50%",
                overflow: "hidden",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "#f3f4f6",
              }}
            >
              <img
                src={profile.profilePic}
                alt="Profile"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            </div>
          </div>

          <div className="profile-info">
            <div className="profile-info-username-container">
              {profile.isPrivate && (
                <Lock size={20} color="black" className="profile-info-lock" />
              )}
              <div className="profile-info-username">{profile.username}</div>
            </div>

            {/* Followers and Following */}
            <div className="profile-info-stats">
              <span style={{ color: "#202020", fontWeight: "600" }}>
                {profile.following?.length}
              </span>
              <span>Following</span>
              <span style={{ color: "#202020", fontWeight: "600" }}>
                {profile.followers?.length}
              </span>
              <span>Followers</span>
            </div>

            {/* Bio */}
            <div className="profile-info-bio">{profile.bio}</div>

            {/* Buttons */}
            <div className="profile-info-buttons">
              {isSelfProfile ? null : isProfileBlocked ? (
                <button className="profile-unblock">Unblock</button>
              ) : isRequestedThisProfile ? (
                <button className="profile-following" onClick={handleUnfollow}>
                  Pending
                </button>
              ) : isFollowingThisProfile ? (
                <button className="profile-following" onClick={handleUnfollow}>
                  Following
                </button>
              ) : isFollowedByThisProfile ? (
                <button className="profile-followback" onClick={handleFollow}>
                  Follow Back
                </button>
              ) : (
                <button className="profile-follow" onClick={handleFollow}>
                  Follow
                </button>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="profile-tab-container">
            <div className="profile-tabs">
              {isSelfProfile ? (
                <>
                  <span
                    className={selectedTab === "post" ? "active" : ""}
                    onClick={() => setSelectedTab("post")}
                  >
                    Post
                  </span>
                  <span
                    className={selectedTab === "share" ? "active" : ""}
                    onClick={() => setSelectedTab("share")}
                  >
                    Share
                  </span>
                  <span
                    className={selectedTab === "save" ? "active" : ""}
                    onClick={() => setSelectedTab("save")}
                  >
                    Save
                  </span>
                  <span
                    className={selectedTab === "hidden" ? "active" : ""}
                    onClick={() => setSelectedTab("hidden")}
                  >
                    Hidden
                  </span>
                </>
              ) : (
                <>
                  <span
                    className={selectedTab === "post" ? "active" : ""}
                    onClick={() => setSelectedTab("post")}
                  >
                    Post
                  </span>
                  <span
                    className={selectedTab === "share" ? "active" : ""}
                    onClick={() => setSelectedTab("share")}
                  >
                    Share
                  </span>
                </>
              )}
            </div>
          </div>
          <div className="profile-body">
            {shouldShowPrivateMessage ? (
              <div className="profile-private" style={{ marginTop: "220px" }}>
                <span>This account is private</span>
                <div className="profile-private-text">
                  You won’t see posts from this account unless you unblock them
                </div>
              </div>
            ) : isProfileBlocked ? (
              <div className="profile-private" style={{ marginTop: "220px" }}>
                <span>You can't view this profile</span>
                <div className="profile-private-text">
                  The posts on this account are hidden because it is private.
                  Follow this user to access their updates and shared content.
                </div>
              </div>
            ) : (
              <Postslist posts={displayedPosts} />
            )}
          </div>
        </div>
      )}
      {/* Simplified Sticky Header */}
      {isScrolled && (
        <div className={`simplified-header ${isScrolled ? "active" : ""}`}>
          <div className="simplified-header-content">
            <div className="simplified-header-profilepic">
              <img src={profile.profilePic} alt="Profile" />
            </div>
            <div className="simplified-header-info">
              <div className="simplified-header-username">
                {profile.username}
              </div>
              {isSelfProfile ? (
                <button className="simplified-header-button">
                  Edit Profile
                </button>
              ) : (
                <button className="simplified-header-button">Follow</button>
              )}
            </div>
          </div>
        </div>
      )}
      {showRequestModal && (
        <div className="floater-request">
          <X
            className="close-button"
            size={14}
            onClick={() => setShowRequestModal(false)}
          />

          <div className="floater-text">
            <span style={{ fontWeight: "600" }}>{profile.username}</span>
            <span> wants to follow you</span>
          </div>
          <div className="floater-buttons">
            <button
              className="profile-confirm"
              onClick={() => dispatch(approveFollow(profile.userId))}
            >
              Confirm
            </button>
            <button
              className="profile-following"
              onClick={() => dispatch(rejectFollow(profile.userId))}
            >
              Delete
            </button>
          </div>
        </div>
      )}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <X className="close-button" onClick={() => setShowModal(false)} />
            <ul>
              <li
                className="modal-item"
                onClick={() => handleModalFeatures(profile.userId, "mute")}
              >
                <MessageSquareOff className="modal-icon" />
                <span>Mute</span>
                <span className="modal-username">@{profile.username}</span>
              </li>
              <li
                className="modal-item"
                onClick={() => handleModalFeatures(profile.userId, "block")}
              >
                <UserRoundX className="modal-icon" />
                <span>Block</span>
                <span className="modal-username">@{profile.username}</span>
              </li>
              <li
                className="modal-item delete"
                onClick={() => handleModalFeatures(profile.userId, "report")}
              >
                <Flag className="modal-icon" />
                Report Account
              </li>
            </ul>
          </div>
        </div>
      )}

      {showReportModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowReportModal(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <X
              className="close-button"
              onClick={() => setShowReportModal(false)}
            />
            <ul>
              <li
                className="modal-item-report"
                onClick={() => handleReportOptions("spam")}
              >
                Spam or scam
                <small style={{ fontSize: "10px" }}>
                  Unwanted messages, fake promotions, or fraud attempts
                </small>
              </li>
              <li
                className="modal-item-report"
                onClick={() => handleReportOptions("harassment")}
              >
                Harassment or Bullying
                <small style={{ fontSize: "10px" }}>
                  Targeting or threatening someone
                </small>
              </li>
              <li
                className="modal-item-report"
                onClick={() => handleReportOptions("hatespeech")}
              >
                Hate Speech
                <small style={{ fontSize: "10px" }}>
                  Promoting violence or discrimination
                </small>
              </li>
              <li
                className="modal-item-report"
                onClick={() => handleReportOptions("inappropriate")}
              >
                Inappropriate Content
                <small style={{ fontSize: "10px" }}>
                  Nudity, violence, or other harmful content
                </small>
              </li>
              <li
                className="modal-item-report"
                onClick={() => handleReportOptions("impersonation")}
              >
                Impersonation
                <small style={{ fontSize: "10px" }}>
                  Using someone else’s name, photos, or identity
                </small>
              </li>
            </ul>
          </div>
        </div>
      )}

      <OkayModalOnclose
        show={showConfirmationModal}
        text={"Thank you for your report!"}
        description={
          "Your report helps us protect the community from inappropriate content. Thank you for being a part of this positive space!"
        }
        buttontext={"Done"}
        image={"/images/report.png"}
        onClose={closeAllModals}
      />

      {/* Footer */}
      <Footer />
    </div>
  );
}
