"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Header from "@/app/components/header";
import Footer from "@/app/components/footer";
import { X, Earth, Users, Star } from "lucide-react";
import { fetchPostById, updatePost } from "@/app/slices/postSlice";

export default function Edit() {
  const mockUser = {
    postId: 1,
    userId: 1,
    username: "plai",
    profilePic: "https://picsum.photos/200",
    timestamp: "2h ago",
    content:
      "Finally moved into my new space, and I’m absolutely loving the fresh, cozy vibe here! The natural light in the living room is perfect for morning coffee, and the bedroom feels like a calm retreat. I’ve got a few ideas to add personal touches, but it already feels like home. Excited to experience",
    image: ["https://picsum.photos/200"],
    likes: 0,
    comments: 1,
    shares: 3,
    saves: 7,
  };

  const params = useParams();
  const dispatch = useDispatch();
  const [showModal, setShowModal] = useState(false);
  const [images, setImages] = useState(mockUser.image || []);
  const router = useRouter();
  const [selectedPrivacy, setSelectedPrivacy] = useState("Who can see this?");
  const [content, setContent] = useState("");
  const { selectedPost } = useSelector((state) => state.posts);

  const { postId } = params;

  useEffect(() => {
    if (postId) {
      console.log("Dispatching fetchPostById with Post ID:", postId);
      dispatch(fetchPostById(postId));
    }
  }, [dispatch, postId]);

  useEffect(() => {
    if (selectedPost) {
      console.log("Selected Post from Redux:", selectedPost);
      setContent(selectedPost.content || "");
      setImages(selectedPost.media?.map((m) => m.mediaUrl) || []);
      setSelectedPrivacy(selectedPost.visibility || "Who can see this?");
    }
  }, [selectedPost]);

  const handleModalOpen = () => {
    setShowModal(true);
  };

  const handleSavePost = () => {
    const mediaData = images
      .map((img) => {
        if (typeof img === "string") {
          return { mediaUrl: img, mediaType: "Image" };
        } else if (typeof img === "object" && img.mediaUrl) {
          return {
            mediaUrl: img.mediaUrl,
            mediaType: img.mediaType || "Image",
          };
        } else {
          return null;
        }
      })
      .filter((item) => item !== null);

    const updatedData = {
      postId,
      content,
      visibility: selectedPrivacy,
      media: mediaData,
    };

    dispatch(updatePost(updatedData))
      .unwrap()
      .then(() => {
        alert("Post updated successfully!");
        router.push("/home");
      })
      .catch((error) => {
        console.error("Failed to update post:", error);
        alert("Failed to update post: " + error);
      });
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

    // จำกัดจำนวนไฟล์ที่อัปโหลดไม่เกิน 2 รูป
    const newImages = files.slice(0, 2 - images.length);

    // ฟังก์ชัน resizeImage ใช้ canvas ในการปรับขนาดภาพและแปลงเป็น Base64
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

            // กำหนดขนาดสูงสุดของภาพ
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

            // ลดคุณภาพของภาพลง 70%
            const finalBase64 = canvas.toDataURL("image/jpeg", 0.7);
            resolve({
              mediaUrl: finalBase64,
              previewUrl: finalBase64,
              mediaType: "Image",
            });
          };
        };
      });
    };

    // ใช้ Promise.all เพื่อปรับขนาดภาพทั้งหมดพร้อมกัน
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
      <Header title="Edit Post" navigate="/home" />
      <div className="mt-20"></div>
      <div
        className="post-card"
        style={{ border: "none", outline: "none", padding: "20px" }}
      >
        <div className="post-header">
          <div className="post-user-info">
            <img
              src={mockUser.profilePic}
              alt={content.user?.firstName || "User"}
              className="profile-pic"
            />
            <div className="user-text">
              <span className="username">
                {selectedPost?.user?.firstName || "Unknown"}
              </span>
            </div>
          </div>
        </div>
        <textarea
          className="post-input"
          placeholder="What made you smile today?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        ></textarea>

        {/* Image Upload Section */}
        <div
          className="post-images"
          style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}
        >
          {images.map((image, index) => (
            <div
              key={index}
              className="image-wrapper"
              style={{ position: "relative", display: "inline-block" }}
            >
              <img
                src={image.previewUrl || image}
                alt={`Preview ${index + 1}`}
                className="post-image"
                style={{
                  width: "120px",
                  height: "120px",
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
                  width: "120px",
                  height: "120px",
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
          <button className="post-button" onClick={handleSavePost}>
            Save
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
