import React, { use } from "react";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";

export default function OkayModalOnclose({
  show,
  text,
  buttontext,
  image,
  navigate,
  onClose,
  description,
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
          <img src={image} alt="gologin" className="logo" />
          <div className="okaymodal-text">{text}</div>
          <div className="okaymodal-desc">{description}</div>
          <button type="submit" className="login-button" onClick={onClose}>
            {buttontext}
          </button>
        </div>
      </div>
    </div>
  );
}
