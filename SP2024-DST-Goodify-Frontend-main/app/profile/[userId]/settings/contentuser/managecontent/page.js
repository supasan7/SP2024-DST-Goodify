"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useDispatch } from "react-redux";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import { fetchUserProfile } from "@/app/slices/userSlice";
import { X } from "lucide-react";

export default function Blocked() {
  const { userId } = useParams();
  const dispatch = useDispatch();

  useEffect(() => {
    if (userId) {
      dispatch(fetchUserProfile(userId));
    }
  }, [dispatch, userId]);

  // Mock blocked keywords data
  const blockedContent = [
    { userId: 1, keyword: "test1" },
    { userId: 2, keyword: "test2" },
    { userId: 3, keyword: "test3" },
    { userId: 4, keyword: "test4" },
    { userId: 5, keyword: "test5" },
  ];

  const [newKeyword, setNewKeyword] = useState("");
  const [keywords, setKeywords] = useState(
    blockedContent.map((item) => item.keyword)
  );

  const handleInputChange = (e) => {
    setNewKeyword(e.target.value);
  };

  const handleAddKeyword = () => {
    if (newKeyword && !keywords.includes(newKeyword.trim())) {
      setKeywords([...keywords, newKeyword.trim()]);
      setNewKeyword("");
    }
  };

  const handleDeleteKeyword = (keywordToDelete) => {
    setKeywords((prev) =>
      prev.filter((keyword) => keyword !== keywordToDelete)
    );
  };

  return (
    <div>
      <Header
        title={"Manage Content"}
        navigate={`/profile/${userId}/settings/contentuser`}
      />
      <div className="global-container">
        <div className="content-top">
          <input
            className="content-input"
            type="text"
            value={newKeyword}
            onChange={handleInputChange}
            placeholder="Enter a word or phrase to mute"
          ></input>
          <button onClick={handleAddKeyword}>Add</button>
        </div>
        <div className="content-results">
          <ul>
            {keywords.map((keyword, index) => (
              <li
                key={index}
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginBottom: "10px",
                }}
              >
                <span style={{ marginRight: "10px" }}>{keyword}</span>
                <button
                  className="delete-button"
                  onClick={() => handleDeleteKeyword(keyword)}
                  style={{
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                  }}
                >
                  <X size={12} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Footer />
    </div>
  );
}
