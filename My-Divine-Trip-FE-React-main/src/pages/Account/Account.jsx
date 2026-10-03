import React, { useState } from "react";
import { Checkbox, CommanHeader, ModalComponent } from "../../components";
import { LuPackage2 } from "react-icons/lu";
import { IoAirplane } from "react-icons/io5";
import { RiArrowDropDownLine } from "react-icons/ri";
import { TbEdit } from "react-icons/tb";
import { CiCalendarDate } from "react-icons/ci";
import { FaCcVisa } from "react-icons/fa";
import { MdDeleteForever } from "react-icons/md";
import { IoIosAddCircleOutline } from "react-icons/io";
import AntdSelect from "../../components/Antd/Select/Select";
import Input from "antd/es/input/Input";
import ReactDateRang from "../../components/Antd/ReactDateRang/ReactDateRang";
import ProfileUpdateForm from "./profileUpdate";
import { useSelector } from "react-redux";
import { selectUserData } from "../../redux/AuthSlice/index.slice";
import { checkValidData } from "../../utils";

export default function Account() {
  const userData = useSelector(selectUserData);
  const [tabName, setTabName] = useState();
  const [modalState, setModalState] = useState(false);
  const options = [
    {
      value: "1",
      label: "Delhi",
    },
    {
      value: "2",
      label: "Bhopal",
    },
    {
      value: "3",
      label: "Noida",
    },
    {
      value: "4",
      label: "Indore",
    },
    {
      value: "5",
      label: "Tirupati",
    },
    {
      value: "6",
      label: "Mumbai",
    },
  ];

  return (
    <>
      {/* <CommanHeader setTabKey={setTabName} /> */}

      <div className="container">
        <div className="">
          <div className="tab-content" id="myTabContent">
            <div
              className="tab-pane fade show active"
              id="home-tab-pane"
              role="tabpanel"
              aria-labelledby="home-tab"
              tabindex="0"
            >
              {/* ================================================================== */}
              {/* ------- */}
              <div className="profile text-center">
                <div>
                  <img
                    // src="assets/images/dummy.png"
                    src={userData?.user?.photo || "assets/images/noImage.jpg"}
                    width={100}
                    className="img-fluid"
                    alt=""
                  />
                </div>
                <h6 className="mb-0 fs-14">
                  {checkValidData(userData?.user?.name)}
                </h6>
                <div>
                  <small className="text-secondry fs-14">
                    {checkValidData(userData?.user?.email)}
                  </small>
                </div>
              </div>
              {/* ------- */}
              <section className="account m-0">
                <div className="tab_content p-0 ">
                  <ul className="nav nav-tabs  row" id="myTab" role="tablist">
                    <li className="nav-item col-4" role="presentation">
                      <button
                        className="nav-link active account_tab"
                        id="account"
                        data-bs-toggle="tab"
                        data-bs-target="#account-pane"
                        type="button"
                        role="tab"
                        aria-controls="account-pane"
                        aria-selected="true"
                      >
                        Account
                      </button>
                    </li>
                    <li
                      className="nav-item col-4 navlink_scnd"
                      role="presentation"
                    >
                      <button
                        className="nav-link account_tab"
                        id="hostory-tab"
                        data-bs-toggle="tab"
                        data-bs-target="#hostory-tab-pane"
                        type="button"
                        role="tab"
                        aria-controls="hostory-tab-pane"
                        aria-selected="false"
                      >
                        History
                      </button>
                    </li>
                    <li className="nav-item col-4" role="presentation">
                      <button
                        className="nav-link account_tab"
                        id="payment-tab"
                        data-bs-toggle="tab"
                        data-bs-target="#payment-tab-pane"
                        type="button"
                        role="tab"
                        aria-controls="payment-tab-pane"
                        aria-selected="false"
                      >
                        Payment methods
                      </button>
                    </li>
                  </ul>
                </div>

                <div className="tab-content" id="myTabContent">
                  <div
                    className="tab-pane fade show active"
                    id="account-pane"
                    role="tabpanel"
                    aria-labelledby="account"
                    tabindex="0"
                  >
                    <div className="mt-4">
                      <h4 className="fs-20 ">Account</h4>
                      <div className="tab_content">
                        <div className=" d-flex justify-content-between">
                          <div>
                            <small>Name</small>
                            <h6>{checkValidData(userData?.user?.name)}</h6>
                          </div>

                          {/* <div>
                            <button className="d-flex align-items-end account_btn ">
                              <span className="d-flex align-items-center">
                                <TbEdit />
                              </span>
                              <span className="fs-14 font500Class">Change</span>
                            </button>
                          </div> */}
                        </div>

                        <div className="d-flex justify-content-between mt-3">
                          <div className="">
                            <small>Email</small>
                            <h6>{checkValidData(userData?.user?.email)}</h6>
                          </div>

                          {/* <div className="d-flex">
                            <div className="me-2">
                              <button className="d-flex align-items-center account_btn">
                                <span className="d-flex align-items-center">
                                  <TbEdit />
                                </span>
                                <span className="fs-14 font500Class">
                                  Add another email
                                </span>
                              </button>
                            </div>
                            <div>
                              <button className="d-flex align-items-center account_btn">
                                <span className="d-flex align-items-center">
                                  <TbEdit />
                                </span>
                                <span className="fs-14 font500Class">
                                  Change
                                </span>
                              </button>
                            </div>
                          </div> */}
                        </div>

                        <div className="d-flex justify-content-between mt-3mt-3">
                          <div className="">
                            <small>Password</small>
                            <h6>{checkValidData(userData?.user?.password)}</h6>
                          </div>

                          {/* <div>
                            <button className="d-flex align-items-center account_btn">
                              <span className="d-flex align-items-center">
                                <TbEdit />
                              </span>
                              <span className="fs-14 font500Class">Change</span>
                            </button>
                          </div> */}
                        </div>

                        {/* <div className="d-flex justify-content-between mt-3 mt-3">
                          <div className="">
                            <small>Phone number</small>
                            <h6>+1 000-000-0000</h6>
                          </div> */}

                        {/* <div>
                            <button className="d-flex align-items-center account_btn">
                              <span className="d-flex align-items-center">
                                <TbEdit />
                              </span>
                              <span className="fs-14 font500Class">Button</span>
                            </button>
                          </div> */}
                        {/* </div> */}

                        <div className="d-flex justify-content-between mt-3 mt-3">
                          <div>
                            <small>Address</small>
                            <h6>{checkValidData(userData?.user?.address)}</h6>
                          </div>

                          {/* <div>
                            <button className="d-flex align-items-center account_btn">
                              <span className="d-flex align-items-center">
                                <TbEdit />
                              </span>
                              <span className="fs-14 font500Class">Button</span>
                            </button>
                          </div> */}
                        </div>

                        <div className="d-flex justify-content-between mt-3 mt-3">
                          <div className="">
                            <small>Date of birth</small>
                            <h6>{checkValidData(userData?.user?.dob)}</h6>
                          </div>

                          {/* <div>
                            <button className="d-flex align-items-center account_btn">
                              <span className="d-flex align-items-center">
                                <TbEdit />
                              </span>
                              <span className="fs-14 font500Class">Button</span>
                            </button>
                          </div> */}
                        </div>
                      </div>
                    </div>
                    <div className="d-flex justify-content-center mb-3">
                      <button
                        onClick={() => setModalState(true)}
                        className="d-flex align-items-center justify-content-center account_btn"
                      >
                        <span className="d-flex align-items-center">
                          <TbEdit />
                        </span>
                        <span className="fs-14 font500Class">
                          Update Profile
                        </span>
                      </button>
                    </div>
                  </div>
                  <div
                    className="tab-pane fade"
                    id="hostory-tab-pane"
                    role="tabpanel"
                    aria-labelledby="hostory-tab"
                    tabindex="0"
                  >
                    <div className="mt-3 ">
                      <div className="d-flex justify-content-between align-items-cneter ">
                        <h4 className="fs-20 ">Tickets/Bookings</h4>
                        <small>
                          Upcoming
                          <RiArrowDropDownLine />
                        </small>
                      </div>
                      <div className="tab_content ">
                        <div className="tab_content p-0">
                          <ul
                            className="nav nav-tabs row"
                            id="myTab"
                            role="tablist"
                          >
                            <li
                              className="nav-item col-6  "
                              role="presentation"
                            >
                              <button
                                className="nav-link active"
                                id="aflight"
                                data-bs-toggle="tab"
                                data-bs-target="#aflight-pane"
                                type="button"
                                role="tab"
                                aria-controls="aflight-pane"
                                aria-selected="true"
                              >
                                <div className="tab_btn justify-content-start">
                                  <span className="tab_icn">
                                    <IoAirplane />{" "}
                                  </span>
                                  <span className="tab_text text-dark">
                                    Flights
                                  </span>
                                </div>
                              </button>
                            </li>
                            <li className="nav-item col-6" role="presentation">
                              <button
                                className="nav-link navlink_scnd"
                                id="apackages-tab"
                                data-bs-toggle="tab"
                                data-bs-target="#apackages-tab-pane"
                                type="button"
                                role="tab"
                                aria-controls="apackages-tab-pane"
                                aria-selected="false"
                              >
                                <div className="tab_btn justify-content-start">
                                  <span className="tab_icn">
                                    <LuPackage2 />{" "}
                                  </span>
                                  <span className="tab_text text-dark">
                                    Packages
                                  </span>
                                </div>
                              </button>
                            </li>
                          </ul>
                        </div>

                        <div className="tab-content" id="myTabContent">
                          <div
                            className="tab-pane fade show active"
                            id="aflight-pane"
                            role="tabpanel"
                            aria-labelledby="aflight-"
                            tabindex="0"
                          >
                            <div className="row mt-4 shadow mt-2 p-4">
                              <div className="col-md-2  mt-4">
                                <div>
                                  <img
                                    src="assets/images/pln.png"
                                    className="img-fluid"
                                    width={50}
                                    alt=""
                                  />
                                </div>
                              </div>
                              <div className="col-md-3  mt-4">
                                <div className="d-flex">
                                  <div>
                                    <span className="fs-14 text-secondry d-block ">
                                      Bangalore(BLR)
                                    </span>
                                    <strong>12:00 pm</strong>
                                  </div>

                                  <div className="line"></div>

                                  <div>
                                    <small className="fs-14 text-secondry d-block ">
                                      Bangalore(BLR)
                                    </small>
                                    <strong>12:00 pm</strong>
                                  </div>
                                </div>
                              </div>
                              <div className="col-md-5 mt-2 mt-md-0">
                                <div className="d-flex">
                                  <div>
                                    <div className="d-flex">
                                      <div>
                                        <span className="fs-5 icn_date">
                                          <CiCalendarDate />
                                        </span>
                                      </div>
                                      <div>
                                        <small className="d-block fs-14 text-secondry">
                                          Date
                                        </small>
                                        <b>12-11-22</b>
                                      </div>
                                    </div>

                                    <div className="d-flex mt-2">
                                      <div>
                                        <span className="fs-5 icn_date">
                                          <CiCalendarDate />
                                        </span>
                                      </div>
                                      <div>
                                        <small className="d-block fs-14 text-secondry">
                                          Date
                                        </small>
                                        <b>12-11-22</b>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="ms-4">
                                    <div className="d-flex">
                                      <div>
                                        <span className="fs-5 icn_date">
                                          <CiCalendarDate />
                                        </span>
                                      </div>
                                      <div>
                                        <small className="d-block fs-14 text-secondry">
                                          Date
                                        </small>
                                        <b>12-11-22</b>
                                      </div>
                                    </div>

                                    <div className="d-flex mt-2">
                                      <div>
                                        <span className="fs-5 icn_date">
                                          <CiCalendarDate />
                                        </span>
                                      </div>
                                      <div>
                                        <small className="d-block fs-14 text-secondry">
                                          Date
                                        </small>
                                        <b>12-11-22</b>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="col-md-2  mt-4">
                                <button className="bookTicket">
                                  Download Ticket
                                </button>
                              </div>
                            </div>
                            <div className="row mt-4 shadow mt-2 p-4">
                              <div className="col-md-2  mt-4">
                                <div>
                                  <img
                                    src="assets/images/pln.png"
                                    className="img-fluid"
                                    width={50}
                                    alt=""
                                  />
                                </div>
                              </div>
                              <div className="col-md-3  mt-4">
                                <div className="d-flex">
                                  <div>
                                    <span className="fs-14 text-secondry d-block ">
                                      Bangalore(BLR)
                                    </span>
                                    <strong>12:00 pm</strong>
                                  </div>

                                  <div className="line"></div>

                                  <div>
                                    <small className="fs-14 text-secondry d-block ">
                                      Bangalore(BLR)
                                    </small>
                                    <strong>12:00 pm</strong>
                                  </div>
                                </div>
                              </div>
                              <div className="col-md-5 mt-2 mt-md-0">
                                <div className="d-flex">
                                  <div>
                                    <div className="d-flex">
                                      <div>
                                        <span className="fs-5 icn_date">
                                          <CiCalendarDate />
                                        </span>
                                      </div>
                                      <div>
                                        <small className="d-block fs-14 text-secondry">
                                          Date
                                        </small>
                                        <b>12-11-22</b>
                                      </div>
                                    </div>

                                    <div className="d-flex mt-2">
                                      <div>
                                        <span className="fs-5 icn_date">
                                          <CiCalendarDate />
                                        </span>
                                      </div>
                                      <div>
                                        <small className="d-block fs-14 text-secondry">
                                          Date
                                        </small>
                                        <b>12-11-22</b>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="ms-4">
                                    <div className="d-flex">
                                      <div>
                                        <span className="fs-5 icn_date">
                                          <CiCalendarDate />
                                        </span>
                                      </div>
                                      <div>
                                        <small className="d-block fs-14 text-secondry">
                                          Date
                                        </small>
                                        <b>12-11-22</b>
                                      </div>
                                    </div>

                                    <div className="d-flex mt-2">
                                      <div>
                                        <span className="fs-5 icn_date">
                                          <CiCalendarDate />
                                        </span>
                                      </div>
                                      <div>
                                        <small className="d-block fs-14 text-secondry">
                                          Date
                                        </small>
                                        <b>12-11-22</b>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="col-md-2  mt-4">
                                <button className="bookTicket">
                                  Download Ticket
                                </button>
                              </div>
                            </div>
                          </div>
                          <div
                            className="tab-pane fade"
                            id="apackages-tab-pane"
                            role="tabpanel"
                            aria-labelledby="apackages-tab"
                            tabindex="0"
                          >
                            2
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    className="tab-pane fade"
                    id="payment-tab-pane"
                    role="tabpanel"
                    aria-labelledby="payment-tab"
                    tabindex="0"
                  >
                    <div className="mt-4">
                      <h4 className="fs-20 ">Payment methods</h4>

                      <div className="row">
                        <div className="col-md-4">
                          <div className="box">
                            <div className="d-flex justify-content-between">
                              <div>
                                <h6 className="m-0">**** **** ****</h6>
                                <h5>4321</h5>
                              </div>

                              <div>
                                <span className="fs-4">
                                  <MdDeleteForever />
                                </span>
                              </div>
                            </div>

                            <div className="d-flex justify-content-between mt-4">
                              <div>
                                <small>Valid Thru</small>
                                <h5>02/27</h5>
                              </div>

                              <div>
                                <span className="fs-4">
                                  <FaCcVisa />
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="col-md-4 mt-3 mt-md-0">
                          <div className="box_add">
                            <div
                              data-bs-toggle="modal"
                              data-bs-target="#exampleModal"
                            >
                              <div className="add_icn fs-2 text-center">
                                <IoIosAddCircleOutline />
                              </div>
                              <div>
                                <small>Add new card</small>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="col-md-4 mt-3 mt-md-0"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>
            <div
              className="tab-pane fade "
              id="profile-tab-pane"
              role="tabpanel"
              aria-labelledby="profile-tab"
              tabindex="0"
            >
              <div className="profile text-center">
                <div>
                  <img
                    src="assets/images/dummy.png"
                    width={100}
                    className="img-fluid"
                    alt=""
                  />
                </div>
                <h6 className="mb-0">Raj K.</h6>
                <div>
                  <small className="text-secondry">rajK956@gmail.com</small>
                </div>
              </div>
              {/* ------- */}
              <section className="account m-0">
                <div className="tab_content p-0">
                  <ul className="nav nav-tabs row" id="myTab" role="tablist">
                    <li className="nav-item col-4" role="presentation">
                      <button
                        className="nav-link active"
                        id="account"
                        data-bs-toggle="tab"
                        data-bs-target="#account-pane"
                        type="button"
                        role="tab"
                        aria-controls="account-pane"
                        aria-selected="true"
                      >
                        Account
                      </button>
                    </li>
                    <li
                      className="nav-item col-4 navlink_scnd"
                      role="presentation"
                    >
                      <button
                        className="nav-link"
                        id="hostory-tab"
                        data-bs-toggle="tab"
                        data-bs-target="#hostory-tab-pane"
                        type="button"
                        role="tab"
                        aria-controls="hostory-tab-pane"
                        aria-selected="false"
                      >
                        History
                      </button>
                    </li>
                    <li className="nav-item col-4" role="presentation">
                      <button
                        className="nav-link"
                        id="payment-tab"
                        data-bs-toggle="tab"
                        data-bs-target="#payment-tab-pane"
                        type="button"
                        role="tab"
                        aria-controls="payment-tab-pane"
                        aria-selected="false"
                      >
                        Payment methods
                      </button>
                    </li>
                  </ul>
                </div>

                <div className="tab-content" id="myTabContent">
                  <div
                    className="tab-pane fade show active"
                    id="account-pane"
                    role="tabpanel"
                    aria-labelledby="account"
                    tabindex="0"
                  >
                    <div className="mt-4">
                      <h4>Account</h4>
                      <div className="tab_content">
                        <div className="row">
                          <div className="col-md-6">
                            <small>Name</small>
                            <h6>Raj K.</h6>
                          </div>

                          <div className="col-md-6 d-flex justify-md-content-end">
                            <div>
                              <button className="d-flex align-items-center account_btn">
                                <span className="d-flex align-items-center">
                                  <TbEdit />
                                </span>
                                <span>Change</span>
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="row mt-3">
                          <div className="col-md-6">
                            <small>Email</small>
                            <h6>rajK956@gmail.com</h6>
                          </div>

                          <div className="col-md-6 d-flex justify-md-content-end">
                            <div className="d-flex">
                              <div className="me-2">
                                <button className="d-flex align-items-center account_btn">
                                  <span className="d-flex align-items-center">
                                    <TbEdit />
                                  </span>
                                  <span>Add another email</span>
                                </button>
                              </div>
                              <div>
                                <button className="d-flex align-items-center account_btn">
                                  <span className="d-flex align-items-center">
                                    <TbEdit />
                                  </span>
                                  <span>Change</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="row mt-3">
                          <div className="col-md-6">
                            <small>Password</small>
                            <h6>**********</h6>
                          </div>

                          <div className="col-md-6 d-flex justify-md-content-end">
                            <div>
                              <button className="d-flex align-items-center account_btn">
                                <span className="d-flex align-items-center">
                                  <TbEdit />
                                </span>
                                <span>Change</span>
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="row mt-3">
                          <div className="col-md-6">
                            <small>Phone number</small>
                            <h6>+1 000-000-0000</h6>
                          </div>

                          <div className="col-md-6 d-flex justify-md-content-end">
                            <div>
                              <button className="d-flex align-items-center account_btn">
                                <span className="d-flex align-items-center">
                                  <TbEdit />
                                </span>
                                <span>Button</span>
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="row mt-3">
                          <div className="col-md-6">
                            <small>Address</small>
                            <h6>123, Street , ABC Road, Xyz City</h6>
                          </div>

                          <div className="col-md-6 d-flex justify-md-content-end">
                            <div>
                              <button className="d-flex align-items-center account_btn">
                                <span className="d-flex align-items-center">
                                  <TbEdit />
                                </span>
                                <span>Button</span>
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="row mt-3">
                          <div className="col-md-6">
                            <small>Date of birth</small>
                            <h6>01-01-1992</h6>
                          </div>

                          <div className="col-md-6 d-flex justify-md-content-end">
                            <div>
                              <button className="d-flex align-items-center account_btn">
                                <span className="d-flex align-items-center">
                                  <TbEdit />
                                </span>
                                <span>Button</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    className="tab-pane fade"
                    id="hostory-tab-pane"
                    role="tabpanel"
                    aria-labelledby="hostory-tab"
                    tabindex="0"
                  >
                    <div className="mt-4">
                      <div className="d-flex justify-content-between align-items-cneter">
                        <h4>Tickets/Bookings</h4>
                        <small>
                          Upcoming
                          <RiArrowDropDownLine />
                        </small>
                      </div>
                      <div className="tab_content">
                        <div className="tab_content p-0">
                          <ul
                            className="nav nav-tabs row"
                            id="myTab"
                            role="tablist"
                          >
                            <li className="nav-item col-6" role="presentation">
                              <button
                                className="nav-link active"
                                id="aflight"
                                data-bs-toggle="tab"
                                data-bs-target="#aflight-pane"
                                type="button"
                                role="tab"
                                aria-controls="aflight-pane"
                                aria-selected="true"
                              >
                                <div className="tab_btn justify-content-start">
                                  <span className="tab_icn">
                                    <IoAirplane />{" "}
                                  </span>
                                  <span className="tab_text text-dark">
                                    Flights
                                  </span>
                                </div>
                              </button>
                            </li>
                            <li className="nav-item col-6" role="presentation">
                              <button
                                className="nav-link navlink_scnd"
                                id="apackages-tab"
                                data-bs-toggle="tab"
                                data-bs-target="#apackages-tab-pane"
                                type="button"
                                role="tab"
                                aria-controls="apackages-tab-pane"
                                aria-selected="false"
                              >
                                <div className="tab_btn justify-content-start">
                                  <span className="tab_icn">
                                    <LuPackage2 />{" "}
                                  </span>
                                  <span className="tab_text text-dark">
                                    Packages
                                  </span>
                                </div>
                              </button>
                            </li>
                          </ul>
                        </div>

                        <div className="tab-content" id="myTabContent">
                          <div
                            className="tab-pane fade show active"
                            id="aflight-pane"
                            role="tabpanel"
                            aria-labelledby="aflight-"
                            tabindex="0"
                          >
                            <div className="row mt-4">
                              <div className="col-md-2 mt-2 mt-md-0">
                                <div>
                                  <img
                                    src="assets/images/pln.png"
                                    className="img-fluid"
                                    width={50}
                                  />
                                </div>
                              </div>
                              <div className="col-md-3 mt-2 mt-md-0">
                                <div className="d-flex">
                                  <div>
                                    <small className="d-block">
                                      Bangalore(BLR)
                                    </small>
                                    <b>12:00 pm</b>
                                  </div>

                                  <div className="line"></div>

                                  <div>
                                    <small className="d-block">
                                      Bangalore(BLR)
                                    </small>
                                    <b>12:00 pm</b>
                                  </div>
                                </div>
                              </div>
                              <div className="col-md-5 mt-2 mt-md-0">
                                <div className="d-flex">
                                  <div>
                                    <div className="d-flex">
                                      <div>
                                        <span className="fs-5 icn_date">
                                          <CiCalendarDate />
                                        </span>
                                      </div>
                                      <div>
                                        <small className="d-block">Date</small>
                                        <b>12-11-22</b>
                                      </div>
                                    </div>

                                    <div className="d-flex mt-2">
                                      <div>
                                        <span className="fs-5 icn_date">
                                          <CiCalendarDate />
                                        </span>
                                      </div>
                                      <div>
                                        <small className="d-block">Date</small>
                                        <b>12-11-22</b>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="ms-4">
                                    <div className="d-flex">
                                      <div>
                                        <span className="fs-5 icn_date">
                                          <CiCalendarDate />
                                        </span>
                                      </div>
                                      <div>
                                        <small className="d-block">Date</small>
                                        <b>12-11-22</b>
                                      </div>
                                    </div>

                                    <div className="d-flex mt-2">
                                      <div>
                                        <span className="fs-5 icn_date">
                                          <CiCalendarDate />
                                        </span>
                                      </div>
                                      <div>
                                        <small className="d-block">Date</small>
                                        <b>12-11-22</b>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="col-md-2 mt-2 mt-md-0">
                                <button className="btn btn_uni">
                                  Download Ticket
                                </button>
                              </div>
                            </div>
                          </div>
                          <div
                            className="tab-pane fade"
                            id="apackages-tab-pane"
                            role="tabpanel"
                            aria-labelledby="apackages-tab"
                            tabindex="0"
                          >
                            2
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    className="tab-pane fade"
                    id="payment-tab-pane"
                    role="tabpanel"
                    aria-labelledby="payment-tab"
                    tabindex="0"
                  >
                    <div className="mt-4">
                      <h4>Payment methods</h4>

                      <div className="row">
                        <div className="col-md-4">
                          <div className="box">
                            <div className="d-flex justify-content-between">
                              <div>
                                <h6 className="m-0">**** **** ****</h6>
                                <h5>4321</h5>
                              </div>

                              <div>
                                <span className="fs-4">
                                  <MdDeleteForever />
                                </span>
                              </div>
                            </div>

                            <div className="d-flex justify-content-between mt-4">
                              <div>
                                <small>Valid Thru</small>
                                <h5>02/27</h5>
                              </div>

                              <div>
                                <span className="fs-4">
                                  <FaCcVisa />
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="col-md-4 mt-3 mt-md-0">
                          <div className="box_add">
                            <div
                              data-bs-toggle="modal"
                              data-bs-target="#exampleModal"
                            >
                              <div className="add_icn fs-2 text-center">
                                <IoIosAddCircleOutline />
                              </div>
                              <div>
                                <small>Add new card</small>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="col-md-4 mt-3 mt-md-0"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>

      {/* =================Modal popup================ */}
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
                className="modal-title text-center w-100 fs-5 ps-3"
                id="exampleModalLabel"
              >
                Add a new Card
              </h1>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>

            <form className="p-4 pt-0">
              <div className="">
                <div className="banner_field">
                  <label className="form-label">Card Number</label>
                  <Input />
                </div>
              </div>

              <div className="row mt-4">
                <div className="col-6">
                  <div className="">
                    <div className="banner_field">
                      <ReactDateRang labelName="Exp. Date" />
                      {/* <label className='form-label'>Exp. Date</label>
                                            <Input /> */}
                    </div>
                  </div>
                </div>

                <div className="col-6">
                  <div className="">
                    <div className="banner_field">
                      <label className="form-label">CVC</label>
                      <Input />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <div className="banner_field">
                  <label className="form-label">Name on Card</label>
                  <Input />
                </div>
              </div>

              <div className="mt-4">
                <div className="banner_field">
                  <AntdSelect labelName="Country or Region" options={options} />
                </div>
              </div>

              <div className="d-flex align-items-center mt-4">
                <Checkbox />
                <span className="ms-2 d-flex align-items-center">
                  <small>
                    Securely save my information for 1-click checkout
                  </small>
                </span>
              </div>

              <div className="mt-3">
                <div className="">
                  <button className="btn btn_uni w-100">
                    <b>Add Card</b>
                  </button>
                </div>
              </div>

              <div className="text-center">
                <small style={{ fontSize: "12px" }} className="text-center">
                  By confirming your subscription, you allow My Divine Trip to
                  charge your card for this payment and future payments in
                  accordance with their terms. You can always cancel your
                  subscription.
                </small>
              </div>
            </form>
          </div>
        </div>
      </div>
      {/* =================Modal popup================ */}

      <ModalComponent
        className="login_registration"
        show={modalState}
        modalHeader="Profile Update"
        onHandleCancel={() => setModalState(false)}
      >
        <ProfileUpdateForm
          // modalRef={modalRef}
          // getData={getData}
          // getCityData={getCityData}
          userData={userData}
          setModalState={setModalState}
        />
      </ModalComponent>
    </>
  );
}
