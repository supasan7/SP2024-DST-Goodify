"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function VerifyRegister() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verifyEmail = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const token = urlParams.get("token");

      if (!token) {
        //alert("Verification token is missing.");
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/auth/verify-email?token=${token}`
        );

        if (response.ok) {
          router.push("/register/verify/success");
        } else {
          const { message } = await response.json();
          //alert(`Verification failed: ${message}`);
          setIsLoading(false);
        }
      } catch (error) {
        console.error(error);
        //alert("An unexpected error occurred. Please try again.");
        setIsLoading(false);
      }
    };

    verifyEmail();
  }, [router]);

  return (
    <div className="global-container">
      <div className="login-container">
        <img src="/images/verify.png" style={{ alignSelf: "center" }} />
        <div className="mb-32"></div>
        <h1 className="regis-heading-24">
          {isLoading ? "Verifying Your Email..." : "Verify Your Email"}
        </h1>
        <div className="mb-8"></div>
        <h2 className="forgot-h2">
          {isLoading
            ? "Please wait while we verify your email."
            : "Please verify your email to complete your registration. Start sharing good stories once your email is confirmed!"}
        </h2>
      </div>
    </div>
  );
}
