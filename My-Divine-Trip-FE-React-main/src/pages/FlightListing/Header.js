import React, { useState } from "react";
import {
  Input as TextInput,
  Select as AntSelect,
  Checkbox,
} from "../../components";
import { IoIosSend } from "react-icons/io";
import { FaPlane } from "react-icons/fa";
import { FaHotel } from "react-icons/fa6";
import { FaHeart, FaPlus, FaMinus } from "react-icons/fa";
import { IoAirplane } from "react-icons/io5";
import { Dropdown, Menu, Radio } from "antd";
import AntdSelect from "../../components/Antd/Select/Select";
import ReactDateRang from "../../components/Antd/ReactDateRang/ReactDateRang";
import { IoSearch } from "react-icons/io5";
import RadioBtn from "../../components/Antd/Radio/index.ant";

export default function Header() {
  const [radioValue, setRadioValue] = useState(1);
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

  const menu = (
    <Menu>
      {" "}
      <div className="mainDiv lastEle p-3" style={{ width: "400px" }}>
        <div className="w-100 d-flex justify-content-between align-items-center">
          <div class="fs-5 w-50">
            <span className="header_name">Adults</span>
          </div>

          <div className="w-50 d-flex justify-content-around align-items-center">
            <button class="minus_btn">
              <FaPlus />
            </button>

            <div>
              <span class="Counter">2</span>
            </div>

            <button class="plus_btn">
              <FaMinus />
            </button>
          </div>
        </div>

        <hr />

        <div className="w-100 d-flex justify-content-between align-items-center">
          <div class="fs-5 w-50">
            <span className="header_name d-block">Children</span>
            <small>Ages 0 - 17</small>
          </div>

          <div className="w-50 d-flex justify-content-around align-items-center">
            <button class="minus_btn">
              <FaPlus />
            </button>

            <div>
              <span class="Counter">2</span>
            </div>

            <button class="plus_btn">
              <FaMinus />
            </button>
          </div>
        </div>

        <hr />

        <div className="w-100 d-flex justify-content-between align-items-center">
          <div class="fs-5 w-50">
            <span className="header_name">Rooms</span>
          </div>

          <div className="w-50 d-flex justify-content-around align-items-center">
            <button class="minus_btn">
              <FaPlus />
            </button>

            <div>
              <span class="Counter">2</span>
            </div>

            <button class="plus_btn">
              <FaMinus />
            </button>
          </div>
        </div>
      </div>
    </Menu>
  );
  return (
    <>
      <section className="header_fl m-0">
        <div className="container">
          <div className="row">
            <div className="col-md-7 mt-2 mt-md-0 order-2 order-md-1">
              <ul
                class="nav nav-tabs justify-content-center justify-content-md-start"
                id="myTab"
                role="tablist"
              >
                <li class="nav-item" role="presentation">
                  <button
                    class="nav-link active"
                    id="home-tab"
                    data-bs-toggle="tab"
                    data-bs-target="#home-tab-pane"
                    type="button"
                    role="tab"
                    aria-controls="home-tab-pane"
                    aria-selected="true"
                  >
                    <div className="tab_btn">
                      <span className="tab_icn">
                        <FaPlane />{" "}
                      </span>
                      <span className="tab_text">Find Flight</span>
                    </div>
                  </button>
                </li>
                <li class="nav-item" role="presentation">
                  <button
                    class="nav-link"
                    id="profile-tab"
                    data-bs-toggle="tab"
                    data-bs-target="#profile-tab-pane"
                    type="button"
                    role="tab"
                    aria-controls="profile-tab-pane"
                    aria-selected="false"
                  >
                    <div className="tab_btn">
                      <span className="tab_icn">
                        <FaHotel />{" "}
                      </span>
                      <span className="tab_text">Packages</span>
                    </div>
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-md-5 order-1 order-md-2">
              <div className="d-flex align-items-center justify-content-center justify-content-md-end">
                <div className="me-3">
                  <span className="me-2">
                    <FaHeart />
                  </span>
                  <span
                    className="pe-3"
                    style={{ borderRight: "2px solid black" }}
                  >
                    Favourites
                  </span>
                </div>
                <div>
                  <img
                    src="assets/images/profile.png"
                    className="img-fluid me-2"
                  />
                  <span>Raj K.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mt-5">
        <div className="tab_content">
          <div class="tab-content" id="myTabContent">
            <div
              class="tab-pane fade show active"
              id="home-tab-pane"
              role="tabpanel"
              aria-labelledby="home-tab"
              tabindex="0"
            >
              <div>
                <form>
                  <div className="my-1">
                    <div className="d-flex">
                      {/* <span className="checked">
                        <RadioBtn>
                          <span
                            style={{ fontSize: "14px" }}
                            className="fw-bold"
                          >
                            One Way
                          </span>
                        </RadioBtn>
                      </span>

                      <span className="ms-3">
                        <RadioBtn>Round Trip</RadioBtn>
                      </span> */}
                      <Radio.Group
                        value={radioValue}
                        onChange={(e) => setRadioValue(e.target.value)}
                      >
                        <Radio value={1}>One Way</Radio>
                        <Radio value={2}>Round Trip</Radio>
                      </Radio.Group>
                    </div>
                  </div>
                  <div className="py-3">
                    <div className="row">
                      <div className="col-12 col-md mt-3 mt-md-0">
                        <div className="banner_field">
                          <AntdSelect labelName="From City" options={options} />
                        </div>
                      </div>
                      <div className="col-12 col-md mt-3 mt-md-0">
                        <div className="banner_field">
                          <AntdSelect labelName="To City" options={options} />
                        </div>
                      </div>
                      <div className="col-12 col-md mt-3 mt-md-0">
                        <div className="banner_field">
                          <AntdSelect labelName="No. of Nights" options={[]} />
                        </div>
                      </div>
                      <div className="col-12 col-md mt-3 mt-md-0">
                        <div className="banner_field">
                          {/* <ReactDateRang labelName=" Date" /> */}
                          <TextInput
                            label_name="Starting Date"
                            placeholder="Tap to select return date"
                            // disabled={true}
                            name="user"
                            type="date"
                          />
                        </div>
                      </div>
                      <div className="col-12 col-md mt-3 mt-md-0">
                        <div className="banner_field">
                          <Dropdown trigger={["click"]} overlay={menu}>
                            <TextInput
                              label_name="PAX"
                              placeholder="1 Adult, 1 Child & 1 Infant"
                              disabled={true}
                              name="user"
                              type="data"
                            />
                          </Dropdown>
                        </div>
                      </div>

                      <div className="col-12 col-md-1 mt-3 mt-md-0">
                        <div className="d-flex justify-content-end h-100">
                          <button className="btn show_btn px-3 h-100">
                            <IoSearch />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* <div className="btns">
                                        <div className="d-flex justify-content-end align-items-center">
                                            <Checkbox>With Flight</Checkbox>
                                            <Checkbox>Without Flight</Checkbox>
                                            <button className="btn show_btn">
                                                <span className="icn">
                                                    <IoIosSend />
                                                </span>
                                                <span>Show Packages</span>
                                            </button>
                                        </div>
                                    </div> */}
                </form>
              </div>
            </div>
            <div
              class="tab-pane fade"
              id="profile-tab-pane"
              role="tabpanel"
              aria-labelledby="profile-tab"
              tabindex="0"
            >
              2
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
