import React from "react";
import { GiCommercialAirplane } from "react-icons/gi";
import { FaArrowRightLong } from "react-icons/fa6";
import { IoPeople } from "react-icons/io5";
import { PiSealWarningDuotone } from "react-icons/pi";
import DCCard from "./DCCard";
import UPI from "./UPI";
import NetBanking from "./NetBanking";
import { Checkbox } from "antd";

export default function Main() {
  return (
    <>
      <section className="main mt-3">
        <div className="container">
          <h5 className="fs-22">Pay to complete your booking</h5>

          <div className="row">
            <div className="col-lg-9 mt-4 mt-lg-0 order-2 order-lg-1">
              <div className="pay_box">
                <div className="row">
                  <div className="col-md-3">
                    <div
                      className="nav flex-column nav-pills me-3"
                      id="v-pills-tab"
                      role="tablist"
                      aria-orientation="vertical"
                    >
                      <button
                        className="nav-link active btnText"
                        id="v-pills-home-tab"
                        data-bs-toggle="pill"
                        data-bs-target="#v-pills-home"
                        type="button"
                        role="tab"
                        aria-controls="v-pills-home"
                        aria-selected="true"
                      >
                        UPI
                      </button>

                      <button
                        className="nav-link btnText"
                        id="v-pills-profile-tab"
                        data-bs-toggle="pill"
                        data-bs-target="#v-pills-profile"
                        type="button"
                        role="tab"
                        aria-controls="v-pills-profile"
                        aria-selected="false"
                      >
                        Debit/Credit card
                      </button>

                      <button
                        className="nav-link btnText"
                        id="v-pills-disabled-tab"
                        data-bs-toggle="pill"
                        data-bs-target="#v-pills-disabled"
                        type="button"
                        role="tab"
                        aria-controls="v-pills-disabled"
                        aria-selected="false"
                      >
                        Net banking
                      </button>

                      <button
                        className="nav-link btnText"
                        id="v-pills-settings-tab"
                        data-bs-toggle="pill"
                        data-bs-target="#v-pills-settings"
                        type="button"
                        role="tab"
                        aria-controls="v-pills-settings"
                        aria-selected="false"
                      >
                        Wallets
                      </button>
                    </div>
                  </div>
                  <div className="col-md-9">
                    <div className="tab-content" id="v-pills-tabContent">
                      <div
                        className="tab-pane fade show active"
                        id="v-pills-home"
                        role="tabpanel"
                        aria-labelledby="v-pills-home-tab"
                        tabindex="0"
                      >
                        <UPI />
                      </div>
                      <div
                        className="tab-pane fade"
                        id="v-pills-profile"
                        role="tabpanel"
                        aria-labelledby="v-pills-profile-tab"
                        tabindex="0"
                      >
                        <DCCard />
                      </div>
                      <div
                        className="tab-pane fade"
                        id="v-pills-disabled"
                        role="tabpanel"
                        aria-labelledby="v-pills-disabled-tab"
                        tabindex="0"
                      >
                        <NetBanking />
                      </div>

                      <div
                        className="tab-pane fade"
                        id="v-pills-settings"
                        role="tabpanel"
                        aria-labelledby="v-pills-settings-tab"
                        tabindex="0"
                      >
                        Wallets
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pmnt_dtl mt-4">
                <div className="row">
                  <div className="col-md-8">
                    <div className="d-flex align-items-center justify-content-around">
                      <div className="me-3">
                        {/* <input type="checkbox" name="" id="" /> */}
                        <Checkbox />
                      </div>
                      <small className="text-secondry fs-14 font400Class">
                        I understand and agree to the rules and restrictions of
                        this fare, the{" "}
                        <span className="text-warning">booking policy</span>,
                        the
                        <span className="text-warning">privacy policy</span> and
                        the{" "}
                        <span className="text-warning">
                          terms and conditions
                        </span>{" "}
                        of Cleartrip and confirm address details entered are
                        correct
                      </small>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="d-flex align-items-center justify-content-around">
                      <div>
                        <div className="text-end fs-22">
                          <strong>₹22,695</strong>
                        </div>
                        <div>
                          <small className="text-secondry fs-14 font400Class">
                            Total, inclusive of all taxes
                          </small>
                        </div>
                      </div>
                      <div>
                        <button className=" payNowBtn ">Pay now</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-3 order-1 order-lg-2">
              <div className="pay_box">
                <div className="d-flex  justify-content-between align-items-center">
                  <strong className="fs-18 font600Class">You pay</strong>
                  <strong className="fs-18 font600Class">₹22,695</strong>
                </div>

                <div className="d-flex justify-content-between align-items-center mt-1">
                  <small className="text-secondry fs-14">
                    Base fare (1 traveller)
                  </small>
                  <small className="text-secondry fs-14">₹20,230</small>
                </div>

                <div className="d-flex fs-14 justify-content-between align-items-center mt-1">
                  <small className="text-secondry">
                    Base fare (1 traveller)
                  </small>
                  <small className="text-secondry">₹20,230</small>
                </div>

                <div className="d-flex fs-14 justify-content-between align-items-center mt-1">
                  <small className="text-secondry">Taxes and fees</small>
                  <small className="text-secondry">₹2,136</small>
                </div>

                <div className="d-flex fs-14 justify-content-between align-items-center mt-1">
                  <small className="text-secondry">Convenience fee</small>
                  <small className="text-secondry">₹329</small>
                </div>
              </div>

              <div className="pay_box mt-3">
                <strong className="fs-18 font600Class">Booking summary</strong>

                <div className="mt-3">
                  <div className="d-flex fs-16 font400Class justify-content-around align-items-center pay_h">
                    <small className="text-secondry">
                      <GiCommercialAirplane />
                    </small>
                    <small>Bangalore (BLR)</small>
                    <small>
                      <FaArrowRightLong />
                    </small>
                    <small>New Delhi(DEL)</small>
                  </div>

                  <div className="mt-2 fs-14 font400Class">
                    <small className="text-secondry">
                      21:10, Thu 07 Mar - 23:55, Thu 07 Mar
                    </small>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="d-flex fs-16 font400Class justify-content-around align-items-center pay_h">
                    <small className="text-secondry">
                      <GiCommercialAirplane />
                    </small>
                    <small>Bangalore (BLR)</small>
                    <small>
                      <FaArrowRightLong />
                    </small>
                    <small>New Delhi(DEL)</small>
                  </div>

                  <div className="mt-2 fs-14 font400Class">
                    <small className="text-secondry">
                      21:10, Thu 07 Mar - 23:55, Thu 07 Mar
                    </small>
                  </div>
                </div>

                <hr />

                <div className="d-flex align-items-center ">
                  <span className="fs-5 me-1">
                    <IoPeople />
                  </span>
                  <span className="fs-16 font500Class">1 traveller</span>
                </div>

                <div>
                  <small className="text-secondry fs-14 font400Class">
                    Raj Kumar (M)
                  </small>
                </div>
              </div>

              <div className="pay_box mt-3">
                <strong className="fs-18 font600Class">
                  Billing details
                  <span className="fs-5 ms-2">
                    <img
                      src="assets/images/worningIcon.png"
                      // width={50}
                      alt=""
                    />
                  </span>
                </strong>
                <div className="d-flex justify-content-between fs-14 mt-3 ">
                  <span>Karnataka, 560300</span>

                  <span className="edt_btn fs-16 font500Class">Edit</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
