import React, { use } from "react";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";

export default function LoginModal({ show, onClose }) {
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
          <img src="/images/gologin.png" alt="gologin" className="logo" />
          <div className="loginmodal-bold">Members Only Area</div>
          <div className="loginmodal-grey">
            Join our community to unlock exclusive content!
          </div>
          <button
            type="submit"
            className="login-button"
            onClick={() => router.push("/login")}
          >
            Login
          </button>
          <div className="social-login-container">
            <div className="divider">
              <div className="divider-line"></div>
              <span className="divider-text">OR</span>
            </div>

            <div className="social-login">
              <p className="login-text">Login with</p>
              <div className="social-buttons">
                <button
                  className="social-button"
                  onClick={() =>
                    (window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/oauth/google`)
                  }
                >
                  <img
                    src="/images/google.png"
                    alt="Login with Google"
                    className="social-icon"
                    style={{ cursor: "pointer" }}
                  />
                </button>
                <button
                  className="social-button"
                  onClick={() => {
                    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/oauth/facebook`;
                  }}
                >
                  <img
                    src="/images/facebook.png"
                    alt="Login with Facebook"
                    className="social-icon"
                    style={{ cursor: "pointer" }}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
