import React, { useState } from "react";
import { X } from "lucide-react";

export default function ProfileSelect({ show, onClose, onSelect }) {
  if (!show) return null;

  // Covers shown in the modal
  const covers = [
    "/images/profiles/profile1.png",
    "/images/profiles/profile2.png",
    "/images/profiles/profile3.png",
    "/images/profiles/profile4.png",
    "/images/profiles/profile5.png",
    "/images/profiles/profile6.png",
    "/images/profiles/profile7.png",
    "/images/profiles/profile8.png",
    "/images/profiles/profile9.png",
    "/images/profiles/profile10.png",
    "/images/profiles/profile11.png",
    "/images/profiles/profile12.png",
  ];

  const [selectedCover, setSelectedCover] = useState(null);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <X className="close-button" onClick={onClose} />

        <div className="okaymodal-text">
          Choose a new cover that represents you
        </div>

        {/* Cover Selection Grid */}
        <div className="cover-grid">
          {covers.map((cover, index) => (
            <img
              key={index}
              src={cover}
              alt={`Cover ${index + 1}`}
              className={`cover-option ${
                selectedCover === cover ? "selected" : ""
              }`}
              onClick={() => setSelectedCover(cover)}
            />
          ))}
        </div>

        {/* Done Button */}
        <button
          className="login-button"
          onClick={() => selectedCover && onSelect(selectedCover)}
        >
          Done
        </button>
      </div>
    </div>
  );
}
