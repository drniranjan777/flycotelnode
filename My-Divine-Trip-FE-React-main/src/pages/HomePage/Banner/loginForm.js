import React, { useRef, useState } from "react";
import { CgProfile } from "react-icons/cg";
// import { FaFacebook } from "react-icons/fa6";
// import { FcGoogle } from "react-icons/fc";
import { LuMessageSquare } from "react-icons/lu";
import { MdLockOutline } from "react-icons/md";
import { Formik, Form } from "formik";
import { CommonButton, FormikInputss } from "../../../components";
import { validation } from "./validation";
import {
  loginService,
  registerService,
} from "../../../Services/index.services";
import { modalNotification, setLocalStorageToken } from "../../../utils";
import { useDispatch } from "react-redux";
import { login } from "../../../redux/AuthSlice/index.slice";

function LoginForm({ setModalState, handleSecondClose }) {
  const closeButtonRef = useRef(null);
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [confirmShowPassword, setConfirmShowPassword] = useState(false);
  const [signupForm, setSignupForm] = useState(false);

  const logininitialValues = {
    email: "",
    password: "",
  };

  const signUpinitialValues = {
    email: "",
    name: "",
    password: "",
    confirm_password: "",
  };

  const onSubmit = async (value) => {
    try {
      let payload = {
        ...value,
      };
      if (signupForm) {
        delete payload.confirm_password;
      }
      const res = signupForm
        ? await registerService(payload)
        : await loginService(payload);
      if (res?.status === 200 || res?.status === 201) {
        modalNotification({
          type: "success",
          message:
            res?.status === 201
              ? "User Register Successfully"
              : "Login Successfully",
        });
        setLocalStorageToken(res?.data?.tokens?.access?.token);
        dispatch(login(res?.data));
        setModalState(false);
        handleSecondClose();
      }
    } catch (error) {
      if (error?.response?.status === 401) {
        modalNotification({
          type: "error",
          message: error?.response?.data?.message,
        });
      }
    }
  };

  return (
    <div
    // className="modal-dialog"
    >
      <div
      // className="modal-content"
      >
        {/* <div className="modal-header">
          <h1
            className="modal-title text-center w-100 fs-5"
            id="exampleModalLabel"
          >
            Welcome!
          </h1>
        </div> */}

        {signupForm ? (
          <Formik
            initialValues={{ ...signUpinitialValues }}
            validationSchema={validation(signupForm)}
            onSubmit={onSubmit}
            enableReinitialize
          >
            {(props) => {
              return (
                <Form className="p-4 pt-0">
                  {/* <label>Full Name</label> */}
                  {signupForm && (
                    <div className="position-relative">
                      <FormikInputss
                        label_name="Full Name"
                        name="name"
                        type="text"
                        className="ps-5 rounded"
                        placeholder="Please enter your name"
                        icon={<CgProfile />}
                        setFieldValue={props.handleChange}
                      />
                    </div>
                  )}

                  <div className="position-relative">
                    <FormikInputss
                      label_name="Email"
                      type="email"
                      placeholder="Please enter your email"
                      icon={<LuMessageSquare />}
                      id="email"
                      className="form-control fieldicon-input-left ps-5 rounded"
                      name="email"
                      disabled={false}
                      variant="standard"
                      setFieldValue={props.handleChange}
                    />
                  </div>
                  <div className="position-relative">
                    <div className="position-relative">
                      <FormikInputss
                        className="ps-5 rounded"
                        label_name={signupForm ? "Choose Password" : "Password"}
                        type={showPassword ? "text" : "password"}
                        placeholder="Minimum 8 characters"
                        style={{ paddingRight: "60px" }}
                        icon={<MdLockOutline />}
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
                    </div>
                  </div>
                  <div className="position-relative">
                    <div className="position-relative">
                      <FormikInputss
                        className="ps-5 rounded"
                        label_name="Confirm Password"
                        type={confirmShowPassword ? "text" : "password"}
                        placeholder="Re-Enter your password"
                        style={{ paddingRight: "60px" }}
                        icon={<MdLockOutline />}
                        // onChange={props.handleChange}
                        name="confirm_password"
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
                        onClick={() =>
                          setConfirmShowPassword(!confirmShowPassword)
                        }
                        className="position-absolute "
                      >
                        {confirmShowPassword ? "Hide" : "Show"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3">
                    <CommonButton
                      // variant="secondary"
                      // loading={loading}
                      htmlType="submit"
                      type="submit"
                      extraClassName="btn btn-uni text-white"
                      // onClick={() => {
                      //   setLoginModal(false);
                      //   // setOtpModal(true);
                      // }}
                    >
                      {signupForm ? "Sign Up" : "Log In"}
                    </CommonButton>
                    {/* <span
                    className="btn btn-uni text-white"
                    // data-bs-toggle="modal"
                    // data-bs-target="#exampleModal2"
                    type="submit"
                    htmlType="submit"
                  >
                    {signupForm ? "Sign Up" : "Log In"}
                  </span> */}
                  </div>

                  {signupForm && (
                    <div className="d-flex justify-content-end mt-3">
                      {" "}
                      <p
                        className="tet-primary"
                        ref={closeButtonRef}
                        style={{ color: "#ffb800", cursor: "pointer" }}
                        onClick={() => setSignupForm(!signupForm)}
                      >
                        Log In
                      </p>
                    </div>
                  )}

                  {!signupForm && (
                    <div className="d-flex justify-content-between mt-3">
                      <p
                        className="tet-primary"
                        style={{ color: "#ffb800", cursor: "pointer" }}
                        onClick={() => setSignupForm(!signupForm)}
                      >
                        Create new account
                      </p>
                      {!signupForm && (
                        <p
                          className="tet-primary"
                          style={{ color: "#ffb800", cursor: "pointer" }}
                        >
                          Forgotten password?
                        </p>
                      )}
                    </div>
                  )}

                  {/* <div className="mt-3 d-flex align-tems-center justify-content-between gap-2">
                <div className="mdl_icn">
                  <span className="fs-4 me-2">
                    <FaFacebook />
                  </span>
                  <small>Sign Up with Facebook</small>
                </div>
    
                <div className="mdl_icn">
                  <span className="fs-4 me-2">
                    <FcGoogle />
                  </span>
                  <small>Sign Up with Facebook</small>
                </div>
              </div> */}
                  <hr />

                  <div>
                    <small
                      style={{ fontSize: "12px" }}
                      className="text-secondry"
                    >
                      By Clicking the button above, you agree to our{" "}
                      <u>Terms of Service</u> and <u>Privacy Policy</u>.
                    </small>
                  </div>
                </Form>
              );
            }}
          </Formik>
        ) : (
          <Formik
            initialValues={{ ...logininitialValues }}
            validationSchema={validation(signupForm)}
            onSubmit={onSubmit}
            enableReinitialize
          >
            {(props) => {
              return (
                <Form className="p-4 pt-0">
                  {/* <label>Full Name</label> */}
                  {/* {signupForm && (
                    <div className="position-relative">
                      <FormikInputss
                        label_name="Full Name"
                        name="name"
                        type="text"
                        placeholder="Rajesh Kumar"
                        icon={<CgProfile />}
                        setFieldValue={props.handleChange}
                      />
                    </div>
                  )} */}

                  {/* <div className="position-relative">
                <Input
                  label_name="Mobile No"
                  type="text"
                  placeholder="XXXXX76"
                  icon={<LuMessageSquare />}
                />
              </div> */}

                  <div className="position-relative">
                    <FormikInputss
                      label_name="Email"
                      type="email"
                      placeholder="Please enter your email"
                      icon={<LuMessageSquare />}
                      id="email"
                      className="form-control fieldicon-input-left ps-5 rounded"
                      name="email"
                      disabled={false}
                      variant="standard"
                      setFieldValue={props.handleChange}
                    />
                  </div>

                  <div className="position-relative">
                    <div className="position-relative">
                      <FormikInputss
                        label_name={signupForm ? "Choose Password" : "Password"}
                        type={showPassword ? "text" : "password"}
                        placeholder="Minimum 8 characters"
                        style={{ paddingRight: "60px" }}
                        icon={<MdLockOutline />}
                        name="password"
                        setFieldValue={props.handleChange}
                        className="ps-5 rounded"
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
                    </div>
                  </div>

                  <div className="mt-3">
                    <CommonButton
                      id="submitBtn"
                      // variant="secondary"
                      // loading={loading}
                      htmlType="submit"
                      type="submit"
                      extraClassName="btn btn-uni text-white"
                      // onClick={() => {
                      //   setLoginModal(false);
                      //   // setOtpModal(true);
                      // }}
                    >
                      {signupForm ? "Sign Up" : "Log In"}
                    </CommonButton>
                    {/* <span
                    className="btn btn-uni text-white"
                    // data-bs-toggle="modal"
                    // data-bs-target="#exampleModal2"
                    type="submit"
                    htmlType="submit"
                  >
                    {signupForm ? "Sign Up" : "Log In"}
                  </span> */}
                  </div>

                  {!signupForm && (
                    <div className="d-flex justify-content-between mt-3">
                      <p
                        className="tet-primary"
                        style={{ color: "#ffb800", cursor: "pointer" }}
                        onClick={() => setSignupForm(!signupForm)}
                      >
                        Create new account
                      </p>
                      {!signupForm && (
                        <p
                          className="tet-primary"
                          style={{ color: "#ffb800", cursor: "pointer" }}
                        >
                          Forgotten password?
                        </p>
                      )}
                    </div>
                  )}

                  {/* <div className="mt-3 d-flex align-tems-center justify-content-between gap-2">
                <div className="mdl_icn">
                  <span className="fs-4 me-2">
                    <FaFacebook />
                  </span>
                  <small>Sign Up with Facebook</small>
                </div>
    
                <div className="mdl_icn">
                  <span className="fs-4 me-2">
                    <FcGoogle />
                  </span>
                  <small>Sign Up with Facebook</small>
                </div>
              </div> */}
                  <hr />

                  <div>
                    <small
                      style={{ fontSize: "12px" }}
                      className="text-secondry"
                    >
                      By Clicking the button above, you agree to our{" "}
                      <u>Terms of Service</u> and <u>Privacy Policy</u>.
                    </small>
                  </div>
                </Form>
              );
            }}
          </Formik>
        )}
      </div>
    </div>
  );
}

export default LoginForm;
