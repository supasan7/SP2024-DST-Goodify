import React from "react";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ChoiceModal({
  show,
  onClose,
  text,
  subtext,
  buttontext1,
  buttontext2,
  image,
  onSubmit,
  // prop ใหม่เพื่อกำหนดลำดับปุ่ม ถ้า confirmFirst เป็น true
  // ให้ปุ่ม Confirm อยู่ตำแหน่งแรก และ Cancel อยู่ตำแหน่งที่สอง
  confirmFirst = false,
}) {
  const router = useRouter();

  if (!show) {
    return null;
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <X className="close-button" onClick={onClose} />

        {/* Centered Content Container */}
        <div className="centered-content">
          {image ? <img src={image} alt="modal icon" className="logo" /> : null}

          <div className="okaymodal-text">{text}</div>
          <div className="okaymodal-subtext">{subtext}</div>
          <div className="choicemodal-buttons">
            {confirmFirst ? (
              <>
                <button
                  type="button"
                  className="choicemodal-button"
                  onClick={onSubmit}
                >
                  {buttontext1}
                </button>
                <button
                  type="button"
                  className="choicemodal-button-white"
                  onClick={onClose}
                >
                  {buttontext2}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="choicemodal-button-white"
                  onClick={onClose}
                >
                  {buttontext1}
                </button>
                <button
                  type="button"
                  className="choicemodal-button"
                  onClick={onSubmit}
                >
                  {buttontext2}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
