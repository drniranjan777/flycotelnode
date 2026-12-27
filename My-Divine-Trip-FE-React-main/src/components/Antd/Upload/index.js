import React, { useEffect, useState } from "react";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_MB = 5;

// Round photo picker with a preview. The parent uploads the chosen file.
export default function Uploader({ currentUrl, onSelect }) {
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");

  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (!TYPES.includes(file.type)) {
      setError("Please choose a JPG, PNG or WebP image");
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`The image must be smaller than ${MAX_SIZE_MB} MB`);
      return;
    }
    setError("");
    setPreview(URL.createObjectURL(file));
    onSelect(file);
  };

  return (
    <div className="photo_picker">
      <input
        type="file"
        id="profilePhoto"
        className="visually-hidden"
        accept={TYPES.join(",")}
        onChange={handleFileChange}
      />
      <label htmlFor="profilePhoto">
        <img
          src={preview || currentUrl || "assets/images/noImage.jpg"}
          alt="Profile"
        />
        Change photo
      </label>
      {error && (
        <div className="text-danger" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
