import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaBarsStaggered } from "react-icons/fa6";
import { Offcanvas, Button } from "react-bootstrap";
import { Input } from "../../../components/Antd";

import { LuMessageSquare } from "react-icons/lu";
import { FcGoogle } from "react-icons/fc";
import Dropdown from "react-bootstrap/Dropdown";

import OtpForm from "./otpForm";
import LoginForm from "./loginForm";
import {
  checkURL,
  getLocalStorageToken,
  modalNotification,
  removeLocalStorageToken,
} from "../../../utils";
import { useDispatch, useSelector } from "react-redux";
import { login, selectUserData } from "../../../redux/AuthSlice/index.slice";
import { ModalComponent } from "../../../components";
import userRouteMap from "../../../routeControl/userRouteMap";

export default function Banner({
  getCityData,
  desktopFilter,
  tabName,
  getData,
}) {
  const modalRef = useRef(null);
  const dispatch = useDispatch();
  const userData = useSelector(selectUserData);
  const [showSecond, setShowSecond] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [modalState, setModalState] = useState(false);
  const [formStep, setFormStep] = useState(1);
  const [show, setShow] = useState(false);
  const token = getLocalStorageToken();
  const [loginLogoutbtn, setLoginLogoutBtn] = useState(false);

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem("tabName", tabName);
  }, [tabName]);

  const handleSecondClose = () => setShowSecond(false);
  const handleSecondShow = () => setShowSecond(true);

  const logout = () => {
    removeLocalStorageToken();
    dispatch(login({}));
    setLoginLogoutBtn(false);
    modalNotification({
      type: "success",
      message: "Logout successfully",
    });
  };

  useEffect(() => {
    if (token) {
      setLoginLogoutBtn(true);
    } else {
      setLoginLogoutBtn(false);
    }
  }, [token]);

  return (
    <>
      <div className="container-fluid px-0">
        {/* className="home_banner" */}
        <div className="home_banner">
          <div className="home_navbar">
            <nav className="navbar navbar-expand-lg bg-transparent p-3">
              <div className="container-fluid">
                <Link className="navbar-brand px-0" to="#">
                  <img src="assets/images/MyDivineTrip_Logo.png" alt="" />
                </Link>
                <button
                  className="navbar-toggler order-lg-2 order-3 d-none"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#navbarSupportedContent"
                  aria-controls="navbarSupportedContent"
                  aria-expanded="false"
                  aria-label="Toggle navigation"
                >
                  <span className="navbar-toggler-icon">
                    <FaBarsStaggered />
                  </span>
                </button>
                <div
                  className="collapse navbar-collapse order-lg-2 order-3 "
                  id="navbarSupportedContent"
                >
                  <ul className="navbar-nav me-auto mb-2 mb-lg-0 d-none">
                    <li className="nav-item">
                      <Link to="/Package" className="nav-link">
                        Packages
                      </Link>
                    </li>
                    <li
                      className="nav-item"
                      onClick={() => {
                        localStorage.setItem("tabName", "flight");
                        navigate("/Package");
                      }}
                    >
                      <Link to="#" className="nav-link">
                        Flight
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link to="/hotel-cabs" className="nav-link">
                        Hotels
                      </Link>
                    </li>
                  </ul>
                </div>
                <dir className="order-1 order-lg-2 my-0 ms-auto me-lg-0 ">
                  {loginLogoutbtn ? (
                    // <button
                    //   className="btn btn_header d-none d-lg-block"
                    //   type="button"

                    //   onClick={() => logout()}
                    // >
                    //   <span style={{ fontWeight: "500", fontSize: "16px" }}>
                    //     Logout
                    //   </span>
                    // </button>
                    <Dropdown className="profile-btn d-flex justify-content-end">
                      <Dropdown.Toggle
                        variant="success"
                        id="dropdown-basic"
                        className="d-flex flex-column bg-transparent border-0 align-items-center"
                      >
                        <img
                          src={
                            checkURL(userData?.user?.photo)
                              ? userData?.user?.photo
                              : "assets/images/noImage.jpg"
                          }
                          width={40}
                          className="img-fluid mb-1"
                          alt=""
                        />
                        <span>{userData?.user?.name}</span>
                      </Dropdown.Toggle>

                      <Dropdown.Menu>
                        <Dropdown.Item
                          onClick={() => navigate(userRouteMap.ACCOUNT.path)}
                        >
                          <span>
                            <img
                              src="assets/images/user.png"
                              className="img-fluid me-2"
                              alt=""
                              style={{ width: "18px" }}
                            />
                          </span>
                          Profile
                        </Dropdown.Item>
                        <Dropdown.Item onClick={() => logout()}>
                          <span>
                            <img
                              src="assets/images/logout.png"
                              className="img-fluid me-2"
                              alt=""
                              style={{ width: "18px" }}
                            />
                          </span>
                          Log out
                        </Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown>
                  ) : (
                    <>
                      <button
                        className="btn btn_header d-none d-lg-block"
                        type="button"
                        // className="btn btn_uni"
                        // data-bs-toggle="modal"
                        // data-bs-target="#exampleModal"
                        onClick={() => setModalState(true)}
                      >
                        <span style={{ fontWeight: "500", fontSize: "16px" }}>
                          Login / Signup
                        </span>
                      </button>
                      {/* For Mobile */}
                      <button
                        className="btn btn_header d-block d-lg-none"
                        type="button"
                        onClick={handleSecondShow}
                        // className="btn btn_uni"
                      >
                        <span style={{ fontWeight: "500", fontSize: "16px" }}>
                          Login / Signup
                        </span>
                      </button>
                    </>
                  )}
                </dir>
              </div>
            </nav>
          </div>
          <div className="banner_content px-2 py-5">
            <h1>Tirupati Darshan Packages By Flight</h1>
            <p className="mb-0">
              Hassle-Free Booking of Tirupati Flights, ₹300 Balaji Darshan,{" "}
              <br /> Star Hotel, AC Cab & More All at One Place
            </p>
          </div>
          <>
            <div className="d-none d-lg-block">{desktopFilter}</div>
          </>
        </div>
      </div>

      <div className="login_registration modal-div d-none d-lg-block ">
        {/* <div
          className="modal fade"
          id="exampleModal"
          tabindex="-1"
          aria-labelledby="exampleModalLabel"
          aria-hidden="true"
          ref={modalRef}
        >
          <LoginForm
            modalRef={modalRef}
            getData={getData}
            getCityData={getCityData}
          />
        </div>

        <div>
          <OtpForm show={show} handleClose={handleClose} />
        </div> */}
        <ModalComponent
          className="login_registration"
          show={modalState}
          modalHeader="Welcome!"
          onHandleCancel={() => setModalState(false)}
        >
          <LoginForm
            modalRef={modalRef}
            getData={getData}
            getCityData={getCityData}
            setModalState={setModalState}
            handleSecondClose={handleSecondClose}
          />
        </ModalComponent>
      </div>

      {/* For Moblie */}
      <Offcanvas
        show={showSecond}
        placement="bottom"
        className="rounded-top login_registration "
      >
        <Offcanvas.Header>
          <Offcanvas.Title>Login to My Divine Trip</Offcanvas.Title>
          <Button
            variant="close"
            onClick={handleSecondClose}
            aria-label="Close"
          ></Button>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <div className="">
            {formStep === 1 ? (
              <LoginForm
                modalRef={modalRef}
                getCityData={getCityData}
                setModalState={setModalState}
                handleSecondClose={handleSecondClose}
              />
            ) : (
              <OtpForm />
            )}
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
}
