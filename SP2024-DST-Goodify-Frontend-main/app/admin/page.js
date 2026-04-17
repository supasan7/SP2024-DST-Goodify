"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { Users, FileText, MessageCircle, Flag } from "lucide-react";
import Header from "@/app/components/header";
import { purple } from "@mui/material/colors";
export default function AdminDashboard() {
  //const

  const dispatch = useDispatch();
  const router = useRouter();
  const { accessToken, user } = useSelector((state) => state.auth);

  useEffect(() => {
    // ✅ รอให้ user โหลดก่อนค่อยเช็ค role
    if (user && accessToken) {
      if (user.role !== "admin") {
        router.push("/home");
      }
    }
  }, [user, accessToken, router]);

  // ✅ ยังโหลด user ไม่เสร็จ ➜ ไม่แสดงอะไร
  if (!user || !accessToken) {
    return null; // หรือ <Loading />
  }

  return (
    <div
      style={{ backgroundColor: "#f0f4f8", width: "100vw", minHeight: "100vh" }}
    >
      <div className="login-container" style={{ backgroundColor: "#f0f4f8" }}>
        <Header title="Admin Dashboard" noback={true} />

        {/* Grid Container for Cards */}
        <div
          className="flex flex-wrap justify-center gap-4"
          style={{ marginTop: "25%" }}
        >
          {/* Users Card */}
          <div
            className="bg-white rounded-lg shadow-md cursor-pointer"
            style={{
              width: "170px",
              height: "300px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center", // Center horizontally
            }}
            onClick={() => {
              router.push("/admin/users");
            }}
          >
            <Users color="#2ecc71" size={30} />
            <h2 className="text-xl font-bold mt-2">Users</h2>
          </div>

          {/* Posts Card */}
          <div
            className="bg-white rounded-lg shadow-md cursor-pointer"
            style={{
              width: "170px",
              height: "300px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <FileText color="#8B5CF6" size={30} />
            <h2 className="text-xl font-bold mt-2">Posts</h2>
          </div>

          {/* Comments Card */}
          <div
            className="bg-white rounded-lg shadow-md cursor-pointer"
            style={{
              width: "170px",
              height: "300px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <MessageCircle color="#3498db" size={30} />
            <h2 className="text-xl font-bold mt-2">Comments</h2>
          </div>

          {/* Reports Card */}
          <div
            className="bg-white rounded-lg shadow-md cursor-pointer"
            style={{
              width: "170px",
              height: "300px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Flag color="#e74c3c" size={30} />
            <h2 className="text-xl font-bold mt-2">Reports</h2>
          </div>
        </div>
      </div>
    </div>
  );
}
