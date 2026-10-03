import { Form } from "antd";
import { useField } from "formik";
import React, { useState } from "react";

export default function Uploader({
  label_name,
  name,
  icon,
  setFieldValue,
  ...rest
}) {
  const [profilePic, setProfilePic] = useState(null);

  const [field, meta, helpers] = useField(name);
  const config = { ...field, ...rest };

  if (meta && meta.touched && meta.error) {
    config.error = true;
    config.helperText = meta.error;
  }

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setProfilePic(imageUrl);
      helpers.setValue(imageUrl);
    }
  };

  return (
    <>
      <label className="form-label">{label_name}</label>

      <Form.Item
        className="mb-0"
        label={rest?.label}
        help={meta.error && meta?.error && meta?.touched ? meta.error : ""}
        validateStatus={config.error ? "error" : "success"}
      >
        <div className="profile-picture-uploader">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: "none" }} // Hide the default file input
            id="fileInput"
          />
          <label htmlFor="fileInput" style={{ cursor: "pointer" }}>
            {profilePic ? (
              <img
                src={profilePic}
                alt="Profile"
                style={{
                  width: "120px",
                  height: "120px",
                  borderRadius: "50%", // Circular crop
                  objectFit: "cover", // Maintain aspect ratio
                  border: "2px solid #ddd", // Optional border for better visibility
                }}
              />
            ) : (
              <img
                src="assets/images/noImage.jpg"
                alt="Profile"
                style={{
                  width: "150px",
                  height: "150px",
                  borderRadius: "50%", // Circular crop
                  objectFit: "cover", // Maintain aspect ratio
                  border: "2px solid #ddd", // Optional border for better visibility
                }}
              />
            )}
          </label>
        </div>
      </Form.Item>
    </>
  );
}
