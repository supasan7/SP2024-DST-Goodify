"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Header from "@/app/components/header";
import Footer from "@/app/components/footer";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import CoverSelect from "@/app/components/coverselectModal";
import ProfileSelect from "@/app/components/profileselectModal";
import OkayModal from "@/app/components/okaymodal";
import {
  fetchUserProfile,
  updatePersonalInformation,
} from "@/app/slices/userSlice";

export default function EditProfile() {
  const { userId } = useParams();
  const profileState = useSelector((state) => state.user);
  const profile = profileState?.profile || {};
  const dispatch = useDispatch();

  function convertDateFormat(dateStr) {
    const parts = dateStr.split("-");
    const [year, month, day] = parts;

    return `${day}/${month}/${year}`;
  }

  useEffect(() => {
    if (userId) {
      dispatch(fetchUserProfile(userId));
    }
  }, [dispatch, userId]);

  useEffect(() => {
    if (profile.userId) {
      setUsername(profile.username || "");
      setEmail(profile.email || "");
      setFirstName(profile.firstName || "");
      setLastName(profile.lastName || "");
      setBirthdate(
        profile.dateOfBirth ? convertDateFormat(profile.dateOfBirth) : ""
      );
      setGender(profile.gender || "");
      setBackgroundImage(profile.backgroundImage || "");
      setProfileImage(profile.profilePic || "");
    }
  }, [profile]);

  const [birthdate, setBirthdate] = useState("");
  const [gender, setGender] = useState("");
  const [username, setUsername] = useState("");
  const [backgroundImage, setBackgroundImage] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  // const [birthdate, setBirthdate] = useState(
  //   convertDateFormat(mockUserProfile.dateOfBirth)
  // );
  // const [gender, setGender] = useState(mockUserProfile.gender);
  // const [username, setUsername] = useState(mockUserProfile.username);
  // const [backgroundImage, setBackgroundImage] = useState(
  //   mockUserProfile.backgroundImage
  // );
  // const [profileImage, setProfileImage] = useState(
  //   mockUserProfile.backgroundImage
  // );

  const [showConfirmModal, setConfirmModal] = useState(false);

  function convertToISODate(dateStr) {
    const [day, month, year] = dateStr.split("/");
    return `${year}-${month}-${day}`;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(
      updatePersonalInformation({
        userId,
        data: {
          username,
          email,
          firstName,
          lastName,
          dateOfBirth: convertToISODate(birthdate),
          gender,
          profilePic: profileImage,
          backgroundImage,
        },
      })
    )
      .unwrap()
      .then((response) => {
        console.log("Updated successfully:", response);
        setConfirmModal(true);
      })
      .catch((error) => {
        console.error("Update failed:", error);
      });
  };

  const [showModal, setShowModal] = useState(false);

  const handleBackgroundChange = (newImage) => {
    // อาจจะยิง api save ลง db แล้ว fetch ใหม่
    setBackgroundImage(newImage);
    setShowModal(false);
  };

  const [showModalProfile, setShowModalProfile] = useState(false);

  const handleProfileChange = (newImage) => {
    // อาจจะยิง api save ลง db แล้ว fetch ใหม่
    setProfileImage(newImage);
    setShowModalProfile(false);
  };

  return (
    <div className="editprofile-container" style={{ marginTop: "80px" }}>
      <Header
        title="Personal Information"
        navigate={`/profile/${userId}/settings/accountsettings`}
      />
      <div
        className="profile-top-background-edit"
        style={{ backgroundImage: `url(${backgroundImage})` }}
      >
        {/* Profile Picture Container */}
        <div className="profile-profilepic-wrapper">
          <div className="profile-profilepic-edit">
            <img src={profileImage} alt="Profile" />
          </div>
          {/* Profile Picture Edit Button - Moved Outside */}
          <button
            className="profile-edit-btn"
            onClick={() => setShowModalProfile(true)}
          >
            ✎
          </button>
        </div>

        {/* Background Edit Button */}
        <button
          className="background-edit-btn"
          onClick={() => setShowModal(true)}
        >
          ✎
        </button>
      </div>

      <div className="editprofile-form" style={{ marginTop: "20px" }}>
        <form onSubmit={handleSubmit} className="login-form">
          <label className="login-input-label">Username</label>
          <input
            placeholder="Enter your name"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="login-input-field filled"
          />
          <label className="login-input-label">Email</label>
          <input
            placeholder="Email"
            value={email}
            className="login-input-field"
            style={{ color: "black" }}
            disabled
          />
          <label className="login-input-label">First Name</label>
          <input
            placeholder="First Name"
            value={firstName}
            className="login-input-field"
            style={{ color: "black" }}
            disabled
          />
          <label className="login-input-label">Last Name</label>
          <input
            placeholder="Last Name"
            value={lastName}
            className="login-input-field"
            style={{ color: "black" }}
            disabled
          />
          <label className="login-input-label">Date of birth</label>
          <input
            placeholder="Date of Birth"
            value={birthdate}
            className="login-input-field"
            style={{ color: "black" }}
            disabled
          />
          <label className="login-input-label">Gender</label>
          <Select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            displayEmpty
            inputProps={{ "aria-label": "Without label" }}
            sx={{
              width: "100%",
              backgroundColor: gender ? "#F8F8FF" : "#F9F9F9",
              color: gender ? "gray" : "#5F58B0",
              borderRadius: "8px",
              "& .MuiOutlinedInput-notchedOutline": {
                border: "none",
              },
              "& .MuiSelect-select": {
                color: gender ? "#5F58B0" : "gray",
                fontSize: "14px",
                fontFamily: "'Inter', sans-serif",
                fontWeight: 400,
              },
            }}
            MenuProps={{
              PaperProps: {
                sx: {
                  "& .MuiMenuItem-root": {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "14px",
                    fontWeight: 400,
                    color: "#2D2467",
                    "&:hover": {
                      backgroundColor: "#F8F8FF",
                    },
                  },
                },
              },
            }}
          >
            <MenuItem value="">
              <em>None</em>
            </MenuItem>
            <MenuItem value={"Male"}>Male</MenuItem>
            <MenuItem value={"Female"}>Female</MenuItem>
            <MenuItem value={"Other"}>Prefer not to say</MenuItem>
          </Select>
          <button
            type="submit"
            className="login-button"
            //disabled={true}
            style={{ marginTop: "20px" }}
          >
            Save
          </button>
        </form>
      </div>
      <CoverSelect
        show={showModal}
        onClose={() => setShowModal(false)}
        onSelect={handleBackgroundChange}
      />
      <ProfileSelect
        show={showModalProfile}
        onClose={() => setShowModalProfile(false)}
        onSelect={handleProfileChange}
      />
      <OkayModal
        show={showConfirmModal}
        text={"Changes have been saved"}
        buttontext={"Got it"}
        navigate={`/profile/${userId}`}
        image={`/images/checkmark.png`}
      />
    </div>
  );
}
