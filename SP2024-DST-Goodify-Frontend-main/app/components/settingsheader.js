"use client";

import React from "react";
import { useRouter } from "next/navigation";

export default function SettingsHeader({ title, navigate, goBack }) {
  const router = useRouter();
  return (
    <div className="header-container">
      <img
        src="/images/back.png"
        alt="Back"
        style={{
          cursor: "pointer",
          marginLeft: "20px",
          width: "24px",
          height: "24px",
        }}
        onClick={() => {
          if (navigate) {
            router.push(navigate);
          } else if (goBack) {
            goBack();
          }
        }}
      />
      <div className="header-title">{title}</div>
      <div className="header-border"></div>
    </div>
  );
}
