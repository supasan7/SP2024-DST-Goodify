"use client";

import React from "react";
import { useRouter } from "next/navigation";

export default function Header({ title, navigate, noback }) {
  const router = useRouter();
  return (
    <div className="header-container">
      {!noback ? (
        <img
          src="/images/back.png"
          style={{
            cursor: "pointer",
            marginLeft: "20px",
          }}
          onClick={() => {
            router.push(navigate);
          }}
        />
      ) : null}
      <div className="header-title">{title}</div>
      <div className="header-border"></div>
    </div>
  );
}
