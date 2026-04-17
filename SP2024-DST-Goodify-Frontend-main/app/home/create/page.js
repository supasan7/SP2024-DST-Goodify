"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Header from "@/app/components/header";
import Footer from "@/app/components/footer";
import { X, Earth, Users, Star } from "lucide-react";
import LoginModal from "@/app/components/loginModal";
import { createPost } from "@/app/slices/postSlice";

export default function Create() {
  const [content, setContent] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [images, setImages] = useState([]);
  const [selectedPrivacy, setSelectedPrivacy] = useState("Who can see this?");
  const router = useRouter();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // if (!user) {
  //   return <LoginModal show={true} onClose={() => router.push("/home")} />;
  // }

  const handleModalOpen = () => {
    setShowModal(true);
  };

  const handleSubmitPost = async () => {
    console.log("User before creating post:", user);

    if (selectedPrivacy === "Who can see this?") {
      setTimeout(() => {
        dispatch(
          createPost({
            userId: user.userId,
            content,
            visibility: "Public",
            media: images.map((img) => ({
              mediaUrl: img.mediaUrl,
              mediaType: "Image",
            })),
          })
        )
          .unwrap()
          .then(() => {
            alert("Post created successfully!");
            router.push("/home");
          })
          .catch((error) => {
            console.error("Failed to create post:", error);
            alert("Failed to create post: " + error);
          });
      }, 0); // Ensures it runs after the state update
    } else {
      dispatch(
        createPost({
          userId: user.userId,
          content,
          visibility: selectedPrivacy, // Uses the already selected value
          media: images.map((img) => ({
            mediaUrl: img.mediaUrl,
            mediaType: "Image",
          })),
        })
      )
        .unwrap()
        .then(() => {
          alert("Post created successfully!");
          router.push("/home");
        })
        .catch((error) => {
          console.error("Failed to create post:", error);
          alert("Failed to create post: " + error);
        });
    }
  };

  const handleModalFeatures = (feature) => {
    if (feature === "Public") {
      setSelectedPrivacy("Public");
      setShowModal(false);
    } else if (feature === "Followers") {
      setSelectedPrivacy("Followers");
      setShowModal(false);
    } else if (feature === "Besties") {
      setSelectedPrivacy("Besties");
      setShowModal(false);
    }
  };

  const handleUploadImage = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    if (images.length + files.length > 2) {
      alert("You can only upload up to 2 images.");
      return;
    }

    const newImages = files.slice(0, 2 - images.length); // จำกัดรูปไม่เกิน 2 รูป

    const resizeImage = (file) => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
          const img = new Image();
          img.src = event.target.result;
          img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");

            // กำหนดขนาดสูงสุด
            const maxWidth = 800;
            const maxHeight = 800;
            let width = img.width;
            let height = img.height;

            if (width > height) {
              if (width > maxWidth) {
                height *= maxWidth / width;
                width = maxWidth;
              }
            } else {
              if (height > maxHeight) {
                width *= maxHeight / height;
                height = maxHeight;
              }
            }

            canvas.width = width;
            canvas.height = height;
            ctx.drawImage(img, 0, 0, width, height);

            const finalBase64 = canvas.toDataURL("image/jpeg", 0.7); // ลดคุณภาพลง 70%
            resolve({
              mediaUrl: finalBase64,
              previewUrl: finalBase64,
              mediaType: "Image",
            });
          };
        };
      });
    };

    const resizedImages = await Promise.all(
      newImages.map((file) => resizeImage(file))
    );

    setImages((prevImages) => [...prevImages, ...resizedImages]);
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  return (
    <div className="post-container">
      <Header title="Create Post" navigate="/home" />
      <div className="mt-20"></div>
      <div
        className="post-card"
        style={{ border: "none", outline: "none", padding: "20px" }}
      >
        <div className="post-header">
          <div className="post-user-info">
            <img
              src={user?.profile.profilePic}
              alt={user?.firstName}
              className="profile-pic"
            />
            <div className="user-text">
              <span className="username">{user?.firstName}</span>
            </div>
          </div>
        </div>
        <textarea
          className="post-input"
          placeholder="What made you smile today?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        {/* Image Upload Section */}
        <div
          className="post-images"
          style={{ display: "flex", flexWrap: "wrap" }}
        >
          {images.map((image, index) => (
            <div
              key={index}
              className="image-wrapper"
              style={{ position: "relative", display: "inline-block" }}
            >
              <img
                src={image.previewUrl}
                alt={`Preview ${index + 1}`}
                className="post-image"
                style={{
                  width: "134px",
                  height: "124px",
                  objectFit: "cover",
                }}
              />
              <button
                className="remove-image-button"
                onClick={() => removeImage(index)}
                style={{
                  position: "absolute",
                  top: "5px",
                  right: "5px",
                  background: "rgba(0,0,0,0.7)",
                  color: "white",
                  border: "none",
                  borderRadius: "50%",
                  width: "24px",
                  height: "24px",
                  fontSize: "16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                ✖
              </button>
            </div>
          ))}
          {images.length < 2 && (
            <label htmlFor="image-upload" className="upload-placeholder">
              <div
                className="post-image"
                style={{
                  backgroundColor: "#E0E0E0",
                  width: "134px",
                  height: "124px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <img
                  src="/images/camera.png"
                  alt="Upload"
                  style={{ width: "42px", height: "42px" }}
                />
              </div>
            </label>
          )}
        </div>
        <input
          type="file"
          id="image-upload"
          accept="image/*"
          className="hidden"
          multiple
          onChange={handleUploadImage}
        />

        <div
          className="post-bottom"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          {selectedPrivacy === "Public" && <Earth size={18} />}
          {selectedPrivacy === "Followers" && <Users size={18} />}
          {selectedPrivacy === "Besties" && <Star size={18} />}
          <span onClick={handleModalOpen} style={{ cursor: "pointer" }}>
            {selectedPrivacy}
          </span>
          <button
            className="post-button"
            onClick={(e) => {
              e.stopPropagation();
              handleSubmitPost();
            }}
          >
            Post
          </button>
        </div>
      </div>
      <Footer />
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <X className="close-button" onClick={() => setShowModal(false)} />
            <ul>
              <>
                <li
                  className="modal-item"
                  onClick={() => handleModalFeatures("Public")}
                >
                  <Earth className="modal-icon" />
                  Public
                </li>
                <li
                  className="modal-item"
                  onClick={() => handleModalFeatures("Followers")}
                >
                  <Users className="modal-icon" />
                  Followers
                </li>
                <li
                  className="modal-item"
                  onClick={() => handleModalFeatures("Besties")}
                >
                  <Star className="modal-icon" />
                  Besties
                </li>
              </>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
