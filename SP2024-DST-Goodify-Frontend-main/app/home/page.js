"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
  Heart,
  MessageCircle,
  Repeat,
  Bookmark,
  Ellipsis,
  X,
  Edit,
  EyeOff,
  MessageSquareOff,
  Trash2,
  Flag,
  UserRoundX,
  MessageSquare,
} from "lucide-react";
import Footer from "../components/footer";
import {
  fetchPosts,
  likePost,
  deletePost,
  toggleCommenting,
} from "../slices/postSlice";
import { toggleBookmark } from "../slices/bookmarkSlice";
import Postslist from "../components/postslist";
import LoginModal from "../components/loginModal";

export default function Homepage() {
  const router = useRouter();
  const [selectedTab, setSelectedTab] = useState("explore");
  const { user, accessToken } = useSelector((state) => state.auth);
  const { posts, status } = useSelector((state) => state.posts);
  const dispatch = useDispatch();

  const [showReportModal, setShowReportModal] = useState(!accessToken);

  useEffect(() => {
    if (accessToken) {
      setShowReportModal(false);
    }
  }, [accessToken]);

  useEffect(() => {
    const type = selectedTab === "following" ? "following" : "explore";
    dispatch(fetchPosts({ type })); // ✅ ดึงโพสต์ตาม `type`
  }, [selectedTab, dispatch]);

  return (
    <div className="feed-container">
      {/* Tabs */}
      <div className="tab-container">
        <img
          src="/images/headerlogo.png"
          alt="Logo"
          style={{ marginTop: "20px", justifySelf: "center" }}
        />
        <div className="tabs">
          <span
            className={selectedTab === "explore" ? "active" : ""}
            onClick={() => {
              if (!accessToken) {
                setShowReportModal(true);
                return;
              }
              setSelectedTab("explore");
            }}
          >
            Explore
          </span>
          <span
            className={selectedTab === "following" ? "active" : ""}
            onClick={() => {
              if (!accessToken) {
                setShowReportModal(true);
              } else if (accessToken) {
                setSelectedTab("following");
              }
            }}
          >
            Following
          </span>
        </div>
      </div>

      {/* Feed Content */}
      <Postslist posts={posts}></Postslist>
      <LoginModal
        show={showReportModal}
        onClose={() => setShowReportModal(false)}
      ></LoginModal>
    </div>
  );
}
