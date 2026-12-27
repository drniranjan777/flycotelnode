import { Form, Formik } from "formik";
import React, { useState } from "react";
import { CommonButton, FormikInputss, Uploader } from "../../components";
import { validation } from "./validation";
import { useDispatch } from "react-redux";
import { login } from "../../redux/AuthSlice/index.slice";
import { checkURL, logger, modalNotification } from "../../utils";
import {
  updateProfileDetailsService,
  uploadProfilePhotoService,
} from "../../Services/index.services";
// import { CgProfile } from "react-icons/cg";
// import { LuMessageSquare } from "react-icons/lu";
// import { MdLockOutline } from "react-icons/md";

export default function ProfileUpdateForm({ setModalState, userData }) {
  const dispatch = useDispatch();
  const [photoFile, setPhotoFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const initialValues = {
    password: "",
    name: userData?.user?.name || "",
    address: userData?.user?.address || "",
    dob: userData?.user?.dob?.slice(0, 10) || "",
    email: userData?.user?.email || "",
  };

  const removeMatchingKeyValuePairs = (obj1, obj2) => {
    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);
    keys1.forEach((key) => {
      if (keys2.includes(key) && obj1[key] === obj2[key]) {
        delete obj2[key];
      }
    });
  };

  const onSubmit = async (value) => {
    let payload = {
      ...value,
    };
    removeMatchingKeyValuePairs(userData?.user, payload);
    Object.keys(payload).forEach((key) => {
      if (!payload[key]) delete payload[key];
    });
    if (Object.keys(payload).length === 0 && !photoFile) {
      setModalState(false);
      return;
    }
    // Each part is stored as soon as it is saved, so a later failure cannot hide it.
    let user = userData?.user;
    const keep = (changes) => {
      user = { ...user, ...changes };
      dispatch(login({ ...userData, user }));
    };
    setSaving(true);
    try {
      if (Object.keys(payload).length > 0) {
        await updateProfileDetailsService({ ...payload }, user?.id);
        const { password, ...changes } = payload;
        keep(changes);
      }
      if (photoFile) {
        const res = await uploadProfilePhotoService(photoFile, user?.id);
        keep({ photo: res?.data?.photo });
      }
      modalNotification({
        type: "success",
        message: "Profile updated successfully",
      });
      setModalState(false);
    } catch (error) {
      logger(error);
    }
    setSaving(false);
  };

  return (
    <Formik
      initialValues={{ ...initialValues }}
      validationSchema={validation()}
      onSubmit={onSubmit}
      enableReinitialize
    >
      {(props) => {
        return (
          <Form className="p-4 pt-0">
            <div className="position-relative">
              <div className="d-flex mt-3 mt-lg-0 align-items-center  justify-content-center">
                <Uploader
                  currentUrl={
                    checkURL(userData?.user?.photo) ? userData?.user?.photo : ""
                  }
                  onSelect={setPhotoFile}
                />
              </div>
            </div>

            <div className="position-relative">
              <FormikInputss
                label_name="Full Name"
                name="name"
                type="text"
                placeholder="Please enter your name"
                // icon={<CgProfile />}
                setFieldValue={props.handleChange}
              />
              <span className="position-absolute accnt-icn">
                <img src="assets/images/name.png" />
              </span>
            </div>
            <div className="position-relative">
              <FormikInputss
                label_name="Email"
                type="text"
                placeholder="Please enter your email"
                // icon={<LuMessageSquare />}
                id="email"
                className="form-control fieldicon-input-left"
                name="email"
                disabled={false}
                variant="standard"
                setFieldValue={props.handleChange}
              />
              <span className="position-absolute accnt-icn">
                <img src="assets/images/email.png" />
              </span>
            </div>
            <div className="position-relative">
              <FormikInputss
                label_name="Date Of Birth"
                name="dob"
                type="date"
                placeholder="Please enter your name"
                // icon={<CgProfile />}
                setFieldValue={props.handleChange}
              />
            </div>
            <div className="position-relative">
              <div className="position-relative">
                <FormikInputss
                  label_name="New password (optional)"
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 8 characters"
                  style={{ paddingRight: "60px" }}
                  // icon={<MdLockOutline />}
                  name="password"
                  setFieldValue={props.handleChange}
                />
                <span
                  style={{
                    right: "0px",
                    top: "70px",
                    transform: "translateY(-50%)",
                    paddingRight: "15px",
                    fontWeight: "400",
                    cursor: "pointer",
                  }}
                  onClick={() => setShowPassword(!showPassword)}
                  className="position-absolute "
                >
                  {showPassword ? "Hide" : "Show"}
                </span>
                <span className="position-absolute accnt-icn">
                  <img src="assets/images/password.png" />
                </span>
              </div>
            </div>
            <div className="position-relative">
              <FormikInputss
                label_name="Address"
                name="address"
                type="text"
                placeholder="Please enter your address"
                // icon={<CgProfile />}
                setFieldValue={props.handleChange}
              />
              <span className="position-absolute accnt-icn">
                <img
                  src="assets/images/location.png"
                  style={{ width: "24px" }}
                />
              </span>
            </div>

            <div className="mt-3">
              <CommonButton
                // variant="secondary"
                loading={saving}
                disabled={saving}
                htmlType="submit"
                type="submit"
                extraClassName="btn btn-uni text-white"
                // onClick={() => {
                //   setLoginModal(false);
                //   // setOtpModal(true);
                // }}
              >
                Update
              </CommonButton>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
}
