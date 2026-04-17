import React, { useState } from "react";
import { X } from "lucide-react";

export default function CoverSelect({ show, onClose, onSelect }) {
  if (!show) return null;

  // Covers shown in the modal
  const covers = [
    "/images/covers/Option-blue.png",
    "/images/covers/Option-green.png",
    "/images/covers/Option-orange.png",
    "/images/covers/Option-pink.png",
    "/images/covers/Option-purple.png",
    "/images/covers/Option-yellow.png",
  ];

  // Mapping modal thumbnails to actual background images
  const coverMap = {
    "/images/covers/Option-blue.png": "/images/covers/Cover-blue.png",
    "/images/covers/Option-green.png": "/images/covers/Cover-green.png",
    "/images/covers/Option-orange.png": "/images/covers/Cover-orange.png",
    "/images/covers/Option-pink.png": "/images/covers/Cover-pink.png",
    "/images/covers/Option-purple.png": "/images/covers/Cover-purple.png",
    "/images/covers/Option-yellow.png": "/images/covers/Cover-yellow.png",
  };

  const [selectedCover, setSelectedCover] = useState(null);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content-cover" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <X className="close-button" onClick={onClose} />

        <div className="okaymodal-text">
          Choose a new cover that represents you
        </div>

        {/* Cover Selection Grid */}
        <div className="cover-grid-cover">
          {covers.map((cover, index) => (
            <img
              key={index}
              src={cover}
              alt={`Cover ${index + 1}`}
              className={`cover-option-cover ${
                selectedCover === cover ? "selected" : ""
              }`}
              onClick={() => setSelectedCover(cover)}
            />
          ))}
        </div>
        <div style={{ marginBottom: "5px" }}></div>

        {/* Done Button */}
        <button
          className="login-button"
          onClick={() => selectedCover && onSelect(coverMap[selectedCover])}
        >
          Done
        </button>
      </div>
    </div>
  );
}
