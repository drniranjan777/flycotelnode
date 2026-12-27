/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useRef, useState } from "react";
import { FaHotel } from "react-icons/fa6";
import userRouteMap from "../../../routeControl/userRouteMap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  checkURL,
  decodeQueryData,
  getLocalStorageToken,
  modalNotification,
  removeLocalStorageToken,
} from "../../../utils";
import Dropdown from "react-bootstrap/Dropdown";
import CommonButton from "../Button/index.btn";
import ModalComponent from "../../Modal/Index";
import LoginForm from "../../../pages/HomePage/Banner/loginForm";
import { useDispatch, useSelector } from "react-redux";
import { login, selectUserData } from "../../../redux/AuthSlice/index.slice";
import { Button, Offcanvas } from "react-bootstrap";
import OtpForm from "../../../pages/HomePage/Banner/otpForm";
export default function CommanHeader({ setTabKey = false, pageName = "" }) {
  const modalRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [tabName, setTabName] = useState();
  const token = getLocalStorageToken();
  const userData = useSelector(selectUserData);
  const location = useLocation();
  const searchParams = location?.search
    ? decodeQueryData(location?.search)
    : "";
  const [modalState, setModalState] = useState(false);
  const [loginLogoutbtn, setLoginLogoutBtn] = useState(!!token);
  const [showSecond, setShowSecond] = useState(false);
  // useEffect(() => {
  //   let tab = localStorage.getItem("tabName");
  //   setTabName(tab);
  //   setTabKey(tab);
  // }, []);

  // useEffect(() => {
  //   localStorage.setItem("tabName", tabName);
  // }, [tabName]);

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
    if (searchParams?.tabName) {
      localStorage.setItem("tabName", tabName);
      setTabName(searchParams?.tabName);
      if (setTabKey) {
        setTabKey(searchParams?.tabName);
      }
    }
  }, [searchParams?.tabName]);

  useEffect(() => {
    if (token) {
      setLoginLogoutBtn(true);
    }
  }, [token]);

  return (
    <>
      <section className="header_fl m-0">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-4 col-md-2">
              <Link to="/">
                <img
                  src="MyDivineTrip_Logofooter.png"
                  alt="My Divine Trip"
                  className="header_logo"
                />
              </Link>
            </div>
            <div className="col-md-9 order-2 order-md-1">
              <ul
                class="nav nav-tabs justify-content-center justify-content-md-start"
                id="myTab"
                role="tablist"
              >
                {searchParams?.tabName === "package" &&
                  pageName === "details" && (
                    <li class="nav-item" role="presentation">
                      <button
                        className={`nav-link ${
                          tabName === "package" && "active"
                        }`}
                        id="home-tab"
                        data-bs-toggle="tab"
                        data-bs-target="#home-tab-pane"
                        type="button"
                        role="tab"
                        aria-controls="home-tab-pane"
                        aria-selected="true"
                        onClick={() => {
                          setTabName("package");
                          if (setTabKey) {
                            setTabKey("package");
                          }
                        }}
                      >
                        <div className="tab_btn">
                          <span className="tab_icn">
                            <FaHotel />{" "}
                          </span>
                          <span className="tab_text"> Packages</span>
                        </div>
                      </button>
                    </li>
                  )}
                {searchParams?.tabName === "flight" &&
                  pageName === "details" && (
                    <li class="nav-item" role="presentation">
                      <button
                        className={`nav-link ${
                          tabName === "flight" && "active"
                        }`}
                        id="profile-tab"
                        data-bs-toggle="tab"
                        data-bs-target="#profile-tab-pane"
                        type="button"
                        role="tab"
                        aria-controls="profile-tab-pane"
                        aria-selected="false"
                        onClick={() => {
                          setTabName("flight");
                          if (setTabKey) {
                            setTabKey("flight");
                          }
                        }}
                      >
                        <div className="tab_btn">
                          <span className="tab_icn">
                            <img
                              src="/assets/images/icn/airplane-right.svg"
                              alt="airplane-right"
                            />{" "}
                          </span>
                          <span className="tab_text">Find Flights</span>
                        </div>
                      </button>
                    </li>
                  )}
                {pageName === "" && (
                  <>
                    <li class="nav-item" role="presentation">
                      <button
                        className={`nav-link ${
                          tabName === "package" && "active"
                        }`}
                        id="home-tab"
                        data-bs-toggle="tab"
                        data-bs-target="#home-tab-pane"
                        type="button"
                        role="tab"
                        aria-controls="home-tab-pane"
                        aria-selected="true"
                        onClick={() => {
                          setTabName("package");
                          if (setTabKey) {
                            setTabKey("package");
                          }
                        }}
                      >
                        <div className="tab_btn">
                          <span className="tab_icn">
                            <FaHotel />{" "}
                          </span>
                          <span className="tab_text"> Packages</span>
                        </div>
                      </button>
                    </li>
                    <li class="nav-item" role="presentation">
                      <button
                        className={`nav-link ${
                          tabName === "flight" && "active"
                        }`}
                        id="profile-tab"
                        data-bs-toggle="tab"
                        data-bs-target="#profile-tab-pane"
                        type="button"
                        role="tab"
                        aria-controls="profile-tab-pane"
                        aria-selected="false"
                        onClick={() => {
                          setTabName("flight");
                          if (setTabKey) {
                            setTabKey("flight");
                          }
                        }}
                      >
                        <div className="tab_btn">
                          <span className="tab_icn">
                            <img
                              src="/assets/images/icn/airplane-right.svg"
                              alt="airplane-right"
                            />{" "}
                          </span>
                          <span className="tab_text">Find Flights</span>
                        </div>
                      </button>
                    </li>
                  </>
                )}
              </ul>
            </div>

            <div className="col-md-1 col-8 text-center order-1 order-md-2">
              {loginLogoutbtn ? (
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
                      className="img-fluid mb-1"
                      width={40}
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
                    <Dropdown.Item href="#/action-2" onClick={() => logout()}>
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
                  {" "}
                  <CommonButton
                    className="btn btn_header d-none d-lg-block"
                    type="button"
                    // className="btn btn_uni"
                    // data-bs-toggle="modal"
                    // data-bs-target="#exampleModal"
                    onClick={() => setModalState(true)}
                    style={{ width: "max-content" }}
                  >
                    <span style={{ fontWeight: "500", fontSize: "16px" }}>
                      Login / Signup
                    </span>
                  </CommonButton>{" "}
                  <div className="d-block d-lg-none  d-flex justify-content-end">
                    <button
                      className="btn btn_header "
                      type="button"
                      onClick={handleSecondShow}
                      // className="btn btn_uni"
                    >
                      <span style={{ fontWeight: "500", fontSize: "16px" }}>
                        Login / Signup
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <ModalComponent
        className="login_registration"
        show={modalState}
        modalHeader="Welcome!"
        onHandleCancel={() => setModalState(false)}
      >
        <LoginForm setModalState={setModalState} />
      </ModalComponent>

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
            {/* {formStep === 1 ? ( */}
            <LoginForm
              modalRef={modalRef}
              setModalState={setModalState}
              handleSecondClose={handleSecondClose}
            />
            {/* ) : (
              <OtpForm />
            )} */}
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
}
