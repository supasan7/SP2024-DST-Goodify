"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Header from "@/app/components/header";
import OkayModal from "@/app/components/okaymodal";
import ChoiceModal from "@/app/components/choicemodal";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfile } from "@/app/slices/userSlice";

export default function DeleteAccount() {
  const [reason, setReason] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showChoiceModal, setShowChoiceModal] = useState(false);
  const router = useRouter();
  const { userId } = useParams();
  const dispatch = useDispatch();
  useEffect(() => {
    if (userId) {
      dispatch(fetchUserProfile(userId));
    }
  }, [dispatch, userId]);

  const mockUserProfile = {
    userId: 2,
    username: "Plai",
    firstName: "Princhon",
    lastName: "Sriurairatana",
    isPrivate: true,
    followers: 100,
    following: 200,
    backgroundImage: "https://picsum.photos/200",
    profilePic: "https://picsum.photos/200",
    bio: "Passionate traveler",
    email: "plai@hotmail.com",
    dateOfBirth: "1999-01-01",
    gender: "Male",
    currentPassword: "oldPassword123",
  };

  const reasons = [
    "I no longer use this account",
    "I have privacy concerns",
    "I’m unhappy with the app’s features",
    "I receive too many notifications",
    "I’m concerned about data security",
    "I can’t find people I know on this app",
    "The app is difficult to use",
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (reason) {
      setShowChoiceModal(true);
    }
  };

  const handleDeleteAccount = () => {
    console.log("Deleting account with reason:", reason);

    setShowChoiceModal(false);
    setShowModal(true);
  };

  return (
    <div className="settings-global-container">
      <Header
        title="Delete Account"
        navigate={`/profile/${userId}/settings/accountsettings`}
      />
      <div className="settings-container">
        <form onSubmit={handleSubmit} className="login-form">
          <h3 className="resetpassword-heading-3">
            We’d love to understand why you’re leaving
          </h3>
          <div className="reasons-container">
            {reasons.map((item, index) => (
              <label key={index} className="reason-item">
                <span className="reason-text">{item}</span>
                <input
                  type="radio"
                  name="reason"
                  value={item}
                  checked={reason === item}
                  onChange={(e) => setReason(e.target.value)}
                  className="reason-radio"
                />
              </label>
            ))}
          </div>
          <button
            type="submit"
            className={`login-button-red ${reason ? "disabled" : ""}`}
            disabled={!reason}
          >
            Confirm
          </button>
        </form>
      </div>

      {/* Confirm Modal */}
      <ChoiceModal
        show={showChoiceModal}
        onClose={() => setShowChoiceModal(false)}
        text="Are you sure you want to leave us?"
        subtext="If you delete your account, everything will be gone forever. We’re sad to see you go, but if you’re sure, we’ll respect your choice."
        buttontext1="Delete"
        buttontext2="Go Back"
        onSubmit={handleDeleteAccount}
        image={"/images/delete_acc.png"}
        confirmFirst={false}
      />
      <OkayModal
        show={showModal}
        text={"Account Deleted Successfully"}
        buttontext={"Got it"}
        navigate={`/login`}
        image={`/images/checkmark.png`}
      />
    </div>
  );
}
