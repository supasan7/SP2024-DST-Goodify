"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Header from "@/app/components/header";
import { fetchUserProfile } from "@/app/slices/userSlice";

export default function LanguageSettings() {
  const { userId } = useParams();
  const dispatch = useDispatch();
  useEffect(() => {
    if (userId) {
      dispatch(fetchUserProfile(userId));
    }
  }, [dispatch, userId]);

  // State to track selected language
  const [selectedLanguage, setSelectedLanguage] = useState("TH");

  const router = useRouter();

  return (
    <div className="settings-global-container">
      <Header
        title="Language Settings"
        navigate={`/profile/${userId}/settings`}
      />
      <div className="settings-container">
        <div className="reasons-container-privacy">
          <label className="reason-item">
            <span className="reason-text">English (UK)</span>
            <input
              type="radio"
              name="language"
              value="EN"
              checked={selectedLanguage === "EN"}
              onChange={() => setSelectedLanguage("EN")}
              className="reason-radio"
            />
          </label>
          <label className="reason-item">
            <span className="reason-text">ไทย (TH)</span>
            <input
              type="radio"
              name="language"
              value="TH"
              checked={selectedLanguage === "TH"}
              onChange={() => setSelectedLanguage("TH")}
              className="reason-radio"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
