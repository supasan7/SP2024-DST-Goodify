"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Header from "@/app/components/header";
import ChoiceModal from "@/app/components/choicemodal";
import { updatePrivacy, fetchUserProfile } from "@/app/slices/userSlice";
import { useDispatch, useSelector } from "react-redux";

export default function PrivacySettings() {
  const { userId } = useParams();
  const dispatch = useDispatch();
  const router = useRouter();

  // ดึงข้อมูลโปรไฟล์จาก Redux store
  const profile = useSelector((state) => state.user.profile);

  // ใช้ state privacy โดยเริ่มต้นจากข้อมูลใน profile (หรือ default เป็น false)
  const [privacy, setPrivacy] = useState(profile?.isPrivate ?? false);
  const [previousPrivacy, setPreviousPrivacy] = useState(privacy);

  const [showPublicModal, setShowPublicModal] = useState(false);
  const [showPrivateModal, setShowPrivateModal] = useState(false);

  // เมื่อเข้า page ให้ fetch โปรไฟล์จาก backend
  useEffect(() => {
    if (userId) {
      dispatch(fetchUserProfile(userId));
    }
  }, [dispatch, userId]);

  // อัปเดต state privacy เมื่อข้อมูล profile เปลี่ยนแปลง
  useEffect(() => {
    if (profile && profile.isPrivate !== undefined) {
      setPrivacy(profile.isPrivate);
      setPreviousPrivacy(profile.isPrivate);
    }
  }, [profile]);

  const handleChangePrivacy = (newPrivacy) => {
    dispatch(updatePrivacy({ userId, isPrivate: newPrivacy }))
      .unwrap()
      .then((res) => {
        console.log("Privacy updated:", res);
        // ปิด modal หลังจาก update สำเร็จ
        setPrivacy(newPrivacy);
        setPreviousPrivacy(newPrivacy);
        setShowPublicModal(false);
        setShowPrivateModal(false);
        setPrivacy(newPrivacy);
        // เรียก fetchUserProfile ใหม่เพื่อดึงข้อมูลล่าสุด
        dispatch(fetchUserProfile(userId));
      })
      .catch((err) => {
        console.error("Update privacy error:", err);
      });
  };

  const handleRadioChange = (value) => {
    setPreviousPrivacy(privacy);
    setPrivacy(value);
    setPrivacy(value);
    if (value === true) {
      setShowPrivateModal(true);
    } else {
      setShowPublicModal(true);
    }
  };

  const handleModalClose = () => {
    setPrivacy(previousPrivacy);
    setShowPublicModal(false);
    setShowPrivateModal(false);
  };

  return (
    <div className="settings-global-container">
      <Header
        title="Privacy Settings"
        navigate={`/profile/${userId}/settings`}
      />
      <div className="settings-container">
        <div className="reasons-container-privacy">
          <label className="reason-item">
            <span className="reason-text">Public</span>
            <input
              type="radio"
              name="privacy"
              value="false"
              checked={privacy === false}
              onChange={() => handleRadioChange(false)}
              className="reason-radio"
            />
          </label>
          <label className="reason-item">
            <span className="reason-text">Private</span>
            <input
              type="radio"
              name="privacy"
              value="true"
              checked={privacy === true}
              onChange={() => handleRadioChange(true)}
              className="reason-radio"
            />
          </label>
        </div>
      </div>

      {/* Confirm Modal สำหรับ Public */}
      <ChoiceModal
        show={showPublicModal}
        onClose={handleModalClose}
        text="Switching to Public Account"
        subtext="Anyone will be able to see your posts, profile, and interactions. Your content may also appear in search results and be discoverable by non-followers."
        buttontext1="Cancel"
        buttontext2="Confirm"
        onSubmit={() => handleChangePrivacy(false)}
        image={"/images/public.png"}
      />

      {/* Confirm Modal สำหรับ Private */}
      <ChoiceModal
        show={showPrivateModal}
        onClose={handleModalClose}
        text="Switching to Private Account"
        subtext="Others will still be able to find and mention you, as well as see your comments on public posts. However, your profile and posts will remain locked until you approve a follow request."
        buttontext1="Cancel"
        buttontext2="Confirm"
        onSubmit={() => handleChangePrivacy(true)}
        image={"/images/private.png"}
      />
    </div>
  );
}
