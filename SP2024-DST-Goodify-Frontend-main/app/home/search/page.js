"use client";
import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Footer from "@/app/components/footer";
import {
  X,
  ChevronRight,
  Ellipsis,
  Heart,
  MessageSquare,
  Repeat,
  Bookmark,
  MessageSquareOff,
} from "lucide-react";
import UserCard from "@/app/components/usercard";
import {
  fetchSearchResults,
  clearSearchResults,
} from "@/app/slices/searchSlice";

export default function SearchPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState(["plai", "mook", "sai"]);
  const [results, setResults] = useState([]);
  const [showAllUsers, setShowAllUsers] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const { users, posts, status, error } = useSelector((state) => state.search);
  const { user, accessToken } = useSelector((state) => state.auth) || {};

  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    setShowHistory(true);
  };

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    // Add to history
    setHistory((prev) => [query, ...prev.filter((item) => item !== query)]);

    // Dispatch thunk action ดึงผลลัพธ์จาก API
    dispatch(fetchSearchResults(query));

    setIsFocused(false);
    setShowHistory(false);
    setQuery("");
  };

  const handleDeleteHistoryItem = (itemToDelete) => {
    setHistory((prev) => prev.filter((item) => item !== itemToDelete));
  };

  const toggleShowAllUsers = () => {
    setShowAllUsers((prev) => !prev);
  };

  const handleCardClick = (postId) => {
    console.log(`Post clicked: ${postId}`);

    router.push(`/home/posts/${postId}`);
  };

  return (
    <div>
      {/* Search Bar */}
      <div className={`searchbar-container`}>
        <form onSubmit={handleSearchSubmit} className="searchbar">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            fill="currentColor"
            viewBox="0 0 16 16"
          >
            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z" />
          </svg>
          <input
            type="text"
            placeholder="What are you looking for?"
            value={query}
            onChange={handleInputChange}
            onFocus={() => {
              setIsFocused(true);
              setShowHistory(true);
              dispatch(clearSearchResults());
            }}
            onBlur={() => {
              setIsFocused(false);
              setShowHistory(false);
            }}
          />
        </form>
        {/* Recent Searches */}
        {(isFocused || showHistory) && (
          <div className={`search-history`}>
            <h3 className="recent-text">Recent Searches</h3>
            <ul>
              {history.map((item, index) => (
                <li key={index}>
                  <span onClick={() => setQuery(item)}>{item}</span>
                  <button
                    className="delete-button"
                    onClick={() => handleDeleteHistoryItem(item)}
                  >
                    <X size={12} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Search Results */}
      <div className="search-results">
        {/* Users Section */}
        {users && users.length > 0 && (
          <>
            <h3 className="people-text">People</h3>
            {users.slice(0, showAllUsers ? undefined : 3).map((user) => (
              <div
                key={user.userId}
                onClick={() => router.push(`/profile/${user.userId}`)}
                style={{ cursor: "pointer" }}
              >
                <UserCard user={user} />
              </div>
            ))}
            {users.length > 3 && (
              <div className="view-all" onClick={toggleShowAllUsers}>
                <span>{showAllUsers ? "View Less" : "View All"}</span>
                <ChevronRight className="view-all-icon" />
              </div>
            )}
          </>
        )}

        {/* Posts Section */}
        {posts && posts.length > 0 && (
          <>
            <h3 className="people-text" style={{ marginTop: "10px" }}>
              Posts
            </h3>
            {posts.map((post, index) => (
              <div
                key={post.postId || `post-${index}`}
                className="post-card"
                onClick={() => handleCardClick(post.postId)}
              >
                <div className="post-header">
                  <div className="post-user-info">
                    <img
                      src={
                        post.user.profile.profilePic ||
                        "https://picsum.photos/200"
                      }
                      alt={post.user.username || post.user.firstName}
                      className="profile-pic"
                    />
                    <div className="user-text">
                      <span className="username">
                        {post.user && post.user.firstName
                          ? post.user.firstName
                          : post.username}
                      </span>
                      <span className="timestamp">
                        {new Date(post.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <Ellipsis
                    className="more-options"
                    onClick={(e) => {
                      e.stopPropagation();
                      console.log(`Options opened for post: ${post.postId}`);
                    }}
                  />
                </div>
                <p className="post-text">{post.content}</p>
                <div className="post-actions">
                  <div
                    className="action-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLikePost(post.postId);
                    }}
                  >
                    {post.likesList?.some(
                      (like) => like.userId === user?.userId
                    ) ? (
                      <Heart className="action-icon" style={{ fill: "gray" }} />
                    ) : (
                      <Heart className="action-icon" style={{ fill: "none" }} />
                    )}
                    <span>{post.likeCount || 0}</span>
                  </div>
                  <div
                    className={`action-item ${
                      post.isCommentingEnabled ? "" : "disabled"
                    }`}
                  >
                    {post.isCommentingEnabled ? (
                      <MessageSquare className="action-icon" />
                    ) : (
                      <MessageSquareOff className="action-icon text-gray-400" />
                    )}
                    <span>{post.commentCount || 0}</span>
                  </div>
                  <div
                    className="action-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleShare(post.postId);
                    }}
                  >
                    {post.shares?.some(
                      (share) => share.userId === user?.userId
                    ) ? (
                      <Repeat
                        className="action-icon"
                        style={{ fill: "gray" }}
                      />
                    ) : (
                      <Repeat
                        className="action-icon"
                        style={{ fill: "none" }}
                      />
                    )}
                    <span>{post.shareCount || 0}</span>
                  </div>
                  <div
                    className="action-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBookmark(post.postId);
                    }}
                  >
                    {post.bookmarkedByUsers?.some(
                      (u) => u.userId === user?.userId
                    ) ? (
                      <Bookmark
                        className="action-icon"
                        style={{ fill: "gray" }}
                      />
                    ) : (
                      <Bookmark
                        className="action-icon"
                        style={{ fill: "none" }}
                      />
                    )}
                    <span>{post.bookmarkCount || 0}</span>
                  </div>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}
