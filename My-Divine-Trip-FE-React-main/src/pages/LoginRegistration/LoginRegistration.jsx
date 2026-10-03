import React from "react";
import { FaFacebook } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { CgProfile } from "react-icons/cg";
import { LuMessageSquare } from "react-icons/lu";
import { MdLockOutline } from "react-icons/md";

export default function LoginRegistration() {
  return (
    <>
      <section className="login_registration">
        {/* <!-- Button trigger modal --> */}
        <button
          type="button"
          className="btn btn_uni"
          data-bs-toggle="modal"
          data-bs-target="#exampleModal"
        >
          LogIn
        </button>

        {/* <!-- Modal --> */}
        <div
          className="modal fade"
          id="exampleModal"
          tabindex="-1"
          aria-labelledby="exampleModalLabel"
          aria-hidden="true"
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h1
                  className="modal-title text-center w-100 fs-5"
                  id="exampleModalLabel"
                >
                  Welcome!
                </h1>
                {/* <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button> */}
              </div>

              <form className="p-4 pt-0">
                <div className="">
                  <label>Full Name</label>
                  <div className="position-relative">
                    <input type="text" placeholder="Rajesh Kumar" />
                    <span className="position-absolute icn">
                      <CgProfile />
                    </span>
                  </div>
                </div>

                <div className="">
                  <label>Mobile No.</label>
                    <div className="position-relative">
                      <input type="text" placeholder="XXXXX76" />
                      <span className="position-absolute icn">
                        <LuMessageSquare />
                      </span>
                    </div>
                </div>

                <div className="">
                  <label>Email</label>
                  <div className="position-relative">
                    <input type="email" placeholder="xyz@email.com" />
                    <span className="position-absolute icn">
                      <LuMessageSquare />
                    </span>
                  </div>
                </div>

                <div className="">
                  <label>Choose Password</label>
                  <div className="position-relative">
                    <input type="password" placeholder="Minimum 8 characters" />
                    <span className="position-absolute icn">
                      <MdLockOutline />
                    </span>
                  </div>
                  <span
                    style={{ right: "0px", top: "47px" }}
                    className="position-absolute"
                  >
                    Show
                  </span>
                </div>

                <div className="mt-3">
                  <span
                    className="btn btn-uni text-white"
                    data-bs-toggle="modal"
                    data-bs-target="#exampleModal2"
                  >
                    Log In
                  </span>
                </div>

                <div className="mt-3 d-flex align-tems-center justify-content-between gap-2">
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
                </div>
                <hr />
                <div>
                  <small style={{ fontSize: "12px" }} className="text-secondry">
                    By Clicking the button above, you agree to our{" "}
                    <u>Terms of Service</u> and <u>Privacy Policy</u>.
                  </small>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div
          className="modal fade"
          id="exampleModal2"
          tabindex="-1"
          aria-labelledby="exampleModalLabel"
          aria-hidden="true"
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <div className="text-center w-100">
                  <h1
                    className="modal-title text-center w-100 fs-5"
                    id="exampleModalLabel"
                  >
                    Let's go!
                  </h1>
                  {/* <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button> */}
                  <div>
                    <img src="assets/images/mobile.png" alt="" />
                  </div>
                </div>
              </div>
              <div className="text-center">
                <h5 className="text-warning">OTP Sent to Your Mobile Number</h5>
                <p className="mb-0">
                  <small>Please enter the code we sent you.</small>
                </p>
                <div>
                  <small className="text-dark">+91 889-898-8874</small>
                </div>
                <div>
                  <small className="text-dark">Confirmation code</small>
                </div>
              </div>

              <form className="p-4">
                <div class="otp">
                  <div id="inputs" class="inputs">
                    <input
                      class="input"
                      type="text"
                      inputmode="numeric"
                      maxlength="1"
                    />
                    <input
                      class="input"
                      type="text"
                      inputmode="numeric"
                      maxlength="1"
                    />
                    <input
                      class="input"
                      type="text"
                      inputmode="numeric"
                      maxlength="1"
                    />
                    <input
                      class="input"
                      type="text"
                      inputmode="numeric"
                      maxlength="1"
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <button className="btn btn-uni w-100">Verify</button>
                </div>

                <div className="text-center mt-3">
                  <a href="" className="text-warning">
                    <small>Resend code or Call</small>
                  </a>
                </div>
              </form>
              {/* <form className='p-4 pt-0'>
                                <div className='position-relative'>
                                    <label>Full Name</label>
                                    <input type="text" placeholder='Rajesh Kumar' />
                                    <span className='position-absolute icn'><CgProfile /></span>
                                </div>

                                <div className='position-relative'>
                                    <label>Mobile No.</label>
                                    <input type="text" placeholder='XXXXX76' />
                                    <span className='position-absolute icn'><LuMessageSquare /></span>
                                </div>

                                <div className='position-relative'>
                                    <label>Email</label>
                                    <input type="email" placeholder='xyz@email.com' />
                                    <span className='position-absolute icn'><LuMessageSquare /></span>
                                </div>

                                <div className='position-relative'>
                                    <label>Choose Password</label>
                                    <input type="password" placeholder='Minimum 8 characters' />
                                    <span className='position-absolute icn'><MdLockOutline /></span>
                                </div>

                                <div className="mt-3">
                                    <button className='btn btn-uni text-white'>Log In</button>
                                </div>

                                <div className='mt-3 d-flex align-tems-center justify-content-between'>
                                    <div className='mdl_icn'>
                                        <span className='fs-4 me-2'><FaFacebook /></span>
                                        <small>Sign Up with Facebook</small>
                                    </div>

                                    <div className='mdl_icn'>
                                        <span className='fs-4 me-2'><FcGoogle /></span>
                                        <small>Sign Up with Facebook</small>
                                    </div>
                                </div>
                                <hr />
                                <div>
                                    <small style={{ fontSize: '12px' }} className='text-secondry'>By Clicking the button above, you agree to our <u>Terms of Service</u> and <u>Privacy Policy</u>.</small>
                                </div>
                            </form> */}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
