"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Header from "@/app/components/header";
import OkayModal from "@/app/components/okaymodal";
import { changePassword } from "@/app/slices/changePasswordSlice";
import { useDispatch } from "react-redux";

export default function ChangePassword() {
  // Step 3: State for passwords and validation criteria
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordCriteria, setPasswordCriteria] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    match: false,
  });
  const [focused, setFocused] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const { userId } = useParams();
  const dispatch = useDispatch();
  const router = useRouter();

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
    currentPassword: "oldPassword123", // need
  };

  const isFormFilledStep3 = () => {
    return (
      currentPassword &&
      newPassword &&
      confirmNewPassword &&
      passwordCriteria.match &&
      passwordCriteria.length &&
      passwordCriteria.uppercase &&
      passwordCriteria.lowercase &&
      passwordCriteria.number
    );
  };

  const validatePassword = (password) => {
    return {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
    };
  };

  const handleCurrentPasswordChange = (e) => {
    setCurrentPassword(e.target.value);
  };

  const handleNewPasswordChange = (e) => {
    const value = e.target.value;
    setNewPassword(value);
    const criteria = validatePassword(value);
    setPasswordCriteria({
      ...criteria,
      match: value === confirmNewPassword && value !== "",
    });
  };

  const handleConfirmNewPasswordChange = (e) => {
    const value = e.target.value;
    setConfirmNewPassword(value);
    setPasswordCriteria((prev) => ({
      ...prev,
      match: newPassword === value && value !== "",
    }));
  };

  const handleFocus = (field) => {
    setFocused(field);
  };

  const getConstraintsText = () => {
    return (
      <>
        {focused && (
          <div>
            <div className="reset-constraint-top">
              Please create a new password that meets the following
              requirements:
            </div>
            <ul>
              <li
                className="reset-constraints"
                style={{
                  color: passwordCriteria.match ? "green" : "red",
                }}
              >
                {passwordCriteria.match ? "✔" : "✕"} Passwords{" "}
                {passwordCriteria.match ? "match" : "do not match"}
              </li>
              <li
                className="reset-constraints"
                style={{
                  color: passwordCriteria.length ? "green" : "red",
                }}
              >
                {passwordCriteria.length ? "✔" : "✕"} At least 8 characters long
              </li>
              <li
                className="reset-constraints"
                style={{
                  color: passwordCriteria.number ? "green" : "red",
                }}
              >
                {passwordCriteria.number ? "✔" : "✕"} Contains at least one
                number {"(0-9)"}
              </li>
              <li
                className="reset-constraints"
                style={{
                  color: passwordCriteria.uppercase ? "green" : "red",
                }}
              >
                {passwordCriteria.uppercase ? "✔" : "✕"} Contains at least one
                uppercase letter {"(A-Z)"}
              </li>
              <li
                className="reset-constraints"
                style={{
                  color: passwordCriteria.lowercase ? "green" : "red",
                }}
              >
                {passwordCriteria.lowercase ? "✔" : "✕"} Contains at least one
                lowercase letter {"(a-z)"}
              </li>
            </ul>
          </div>
        )}
      </>
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // เรียก dispatch changePassword โดยส่ง currentPassword และ newPassword ไปยัง API
    dispatch(changePassword({ currentPassword, newPassword }))
      .unwrap()
      .then((response) => {
        console.log("Password changed successfully", response);
        setShowModal(true);
        // Reset form หลังการเปลี่ยนรหัสผ่าน
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
        setPasswordCriteria({
          length: false,
          uppercase: false,
          lowercase: false,
          number: false,
          match: false,
        });
      })
      .catch((error) => {
        console.error("Error changing password:", error);
        alert(error);
      });
  };

  return (
    <div className="settings-global-container">
      <Header
        navigate={`/profile/${userId}/settings/accountsettings`}
        title="Change Password"
      />
      <div className="settings-container">
        <form onSubmit={handleSubmit} className="login-form">
          <>
            <h3 className="resetpassword-heading-3">Set a new password</h3>
            <div className="resetpassword-subheading">
              Create a new password. Ensure it differs from previous ones for
              security
            </div>
            {/* Current Password */}
            <label className="login-input-label">Current Password</label>
            <input
              type="password"
              placeholder="Enter your current password"
              value={currentPassword}
              onChange={handleCurrentPasswordChange}
              required
              className={`login-input-field ${currentPassword ? "filled" : ""}`}
            />

            {/* New Password */}
            <label className="login-input-label">New Password</label>
            <input
              type="password"
              placeholder="Enter your new password"
              value={newPassword}
              onChange={handleNewPasswordChange}
              onFocus={() => handleFocus(true)}
              required
              className={`login-input-field ${newPassword ? "filled" : ""}`}
            />

            {/* Confirm New Password */}
            <label className="login-input-label">Confirm New Password</label>
            <input
              type="password"
              placeholder="Re-enter new password"
              value={confirmNewPassword}
              onChange={handleConfirmNewPasswordChange}
              onFocus={() => handleFocus(true)}
              required
              className={`login-input-field ${
                confirmNewPassword ? "filled" : ""
              }`}
            />

            {/* Show password constraints */}
            {focused && <div>{getConstraintsText()}</div>}

            {/* Submit Button */}
            <button
              type="submit"
              className="login-button"
              disabled={!isFormFilledStep3()}
            >
              Change Password
            </button>
          </>
        </form>
        <OkayModal
          show={showModal}
          text={"Your password has been changed successfully"}
          buttontext={"Got it"}
          navigate={`/profile/${userId}/settings`}
          image={`/images/checkmark.png`}
        />
      </div>
    </div>
  );
}
