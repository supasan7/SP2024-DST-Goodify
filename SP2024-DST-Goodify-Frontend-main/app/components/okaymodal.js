import React, { use } from "react";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";

export default function OkayModal({ show, text, buttontext, image, navigate }) {
  const router = useRouter();

  if (!show) {
    return null;
  }

  return (
    <div className="modal-overlay" onClick={() => router.push(navigate)}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <X className="close-button" onClick={() => router.push(navigate)} />

        {/* Centered Content Container */}
        <div className="centered-content">
          <img src={image} alt="gologin" className="logo" />
          <div className="okaymodal-text">{text}</div>
          <button
            type="submit"
            className="login-button"
            onClick={() => router.push(navigate)}
          >
            {buttontext}
          </button>
        </div>
      </div>
    </div>
  );
}
