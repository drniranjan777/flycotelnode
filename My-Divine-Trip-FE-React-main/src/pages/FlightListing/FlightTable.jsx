import React from "react";
import { FaArrowUp, FaArrowDown } from "react-icons/fa6";
import { FaPlane } from "react-icons/fa";
import { CiStopwatch } from "react-icons/ci";
import { MdAirlineSeatReclineExtra } from "react-icons/md";
import { IoMdStopwatch } from "react-icons/io";
import Details from "./Details";

export default function FlightTable() {
  return (
    <>
      <div className="tbl_wrapper">
        <div className="row">
          <div className="col-md-4">
            <div className="text-warning d-flex align-items-center">
              <span className="mx-2">Airlines</span>
              <FaArrowUp />
            </div>
          </div>
          <div className="col-md-5">
            <div className="row">
              <div className="col">
                <div>Departure</div>
              </div>
              <div className="col">
                <div className="text-center">Duration</div>
              </div>
              <div className="col">
                <div className="text-danger d-flex justify-content-center align-items-center">
                  <span className="me-2">Arrival</span>
                  <span>
                    <FaArrowDown />
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="text-center text-primary">Price</div>
          </div>
        </div>
      </div>

      <div className="tbl_wrapper">
        <div className="row">
          <div className="col-md-4">
            <div className="position-relative line">
              <div className="d-flex">
                <div>
                  <img
                    src="assets/images/airindiaX.svg.png"
                    className="img-fluid"
                    alt=""
                  />
                </div>
                <div className="ms-2">
                  <div className="fs-12">Air India Express</div>
                  <div>
                    <small className="text-secondary">I5-338</small>
                  </div>
                </div>
              </div>
              <div className="mt-3 text-primary fl_btn">Flight details</div>
            </div>
          </div>
          <div className="col-md-5">
            <div className="row">
              <div className="col-3">
                <div className="d-flex align-items-center h-100">18:25</div>
              </div>

              <div className="col-6">
                <div className="text-center">
                  <div className="d-flex justify-content-center alighn-items-center">
                    <small className="text-secondary">1h 45m</small>
                    <span className="d-flex align-items-center">
                      <IoMdStopwatch />
                    </span>
                  </div>

                  <div className="pln_icn position-relative">
                    <FaPlane />
                    <div className="tblpln_line"></div>
                  </div>
                  <div>
                    <small className="text-secondary">1 stop</small>
                  </div>
                </div>
              </div>

              <div className="col-3">
                <div className="d-flex align-items-center h-100">22:30</div>
              </div>
            </div>
          </div>
          <div className="col-md-3 text-center">
            <div className="position-relative">
              <div>
                <b className="fs-20">₹4,133</b>
              </div>
              <button className="btn btn_uni text-white mt-1">Book Now</button>
              <span className="batch">5 seats left</span>
            </div>
          </div>
        </div>
      </div>

      <div className="tbl_wrapper">
        <div className="row">
          <div className="col-md-4">
            <div className="position-relative line">
              <div className="d-flex">
                <div>
                  <img
                    src="assets/images/airindiaX.svg.png"
                    className="img-fluid"
                    alt=""
                  />
                </div>
                <div className="ms-2">
                  <div className="fs-12">Air India Express</div>
                  <div>
                    <small className="text-secondary">I5-338</small>
                  </div>
                </div>
              </div>
              <div className="mt-3 text-primary fl_btn">Flight details</div>
            </div>
          </div>
          <div className="col-md-5">
            <div className="row">
              <div className="col-3">
                <div className="d-flex align-items-center h-100">18:25</div>
              </div>

              <div className="col-6">
                <div className="text-center">
                  <div className="d-flex justify-content-center alighn-items-center">
                    <small className="text-secondary">1h 45m</small>
                    <span className="d-flex align-items-center">
                      <IoMdStopwatch />
                    </span>
                  </div>

                  <div className="pln_icn position-relative">
                    <FaPlane />
                    <div className="tblpln_line"></div>
                  </div>
                  <div>
                    <small className="text-secondary">1 stop</small>
                  </div>
                </div>
              </div>

              <div className="col-3">
                <div className="d-flex align-items-center h-100">22:30</div>
              </div>
            </div>
          </div>
          <div className="col-md-3 text-center">
            <div className="position-relative">
              <div>
                <b className="fs-20">₹4,133</b>
              </div>
              <button className="btn btn_uni text-white mt-1">Book Now</button>
              <span className="batch">5 seats left</span>
            </div>
          </div>
        </div>

        <div className="tbl_wrapper">
          <Details />
        </div>
      </div>

      <div className="tbl_wrapper">
        <div className="row">
          <div className="col-md-4">
            <div className="position-relative line">
              <div className="d-flex">
                <div>
                  <img
                    src="assets/images/airindiaX.svg.png"
                    className="img-fluid"
                    alt=""
                  />
                </div>
                <div className="ms-2">
                  <div className="fs-12">Air India Express</div>
                  <div>
                    <small className="text-secondary">I5-338</small>
                  </div>
                </div>
              </div>
              <div className="mt-3 text-primary fl_btn">Flight details</div>
            </div>
          </div>
          <div className="col-md-5">
            <div className="row">
              <div className="col-3">
                <div className="d-flex align-items-center h-100">18:25</div>
              </div>

              <div className="col-6">
                <div className="text-center">
                  <div className="d-flex justify-content-center alighn-items-center">
                    <small className="text-secondary">1h 45m</small>
                    <span className="d-flex align-items-center">
                      <IoMdStopwatch />
                    </span>
                  </div>

                  <div className="pln_icn position-relative">
                    <FaPlane />
                    <div className="tblpln_line"></div>
                  </div>
                  <div>
                    <small className="text-secondary">1 stop</small>
                  </div>
                </div>
              </div>

              <div className="col-3">
                <div className="d-flex align-items-center h-100">22:30</div>
              </div>
            </div>
          </div>
          <div className="col-md-3 text-center">
            <div className="position-relative">
              <div>
                <b className="fs-20">₹4,133</b>
              </div>
              <button className="btn btn_uni text-white mt-1">Book Now</button>
              <span className="batch">5 seats left</span>
            </div>
          </div>
        </div>
      </div>

      <div className="tbl_wrapper">
        <div className="row">
          <div className="col-md-4">
            <div className="position-relative line">
              <div className="d-flex">
                <div>
                  <img
                    src="assets/images/airindiaX.svg.png"
                    className="img-fluid"
                    alt=""
                  />
                </div>
                <div className="ms-2">
                  <div className="fs-12">Air India Express</div>
                  <div>
                    <small className="text-secondary">I5-338</small>
                  </div>
                </div>
              </div>
              <div className="mt-3 text-primary fl_btn">Flight details</div>
            </div>
          </div>
          <div className="col-md-5">
            <div className="row">
              <div className="col-3">
                <div className="d-flex align-items-center h-100">18:25</div>
              </div>

              <div className="col-6">
                <div className="text-center">
                  <div className="d-flex justify-content-center alighn-items-center">
                    <small className="text-secondary">1h 45m</small>
                    <span className="d-flex align-items-center">
                      <IoMdStopwatch />
                    </span>
                  </div>

                  <div className="pln_icn position-relative">
                    <FaPlane />
                    <div className="tblpln_line"></div>
                  </div>
                  <div>
                    <small className="text-secondary">1 stop</small>
                  </div>
                </div>
              </div>

              <div className="col-3">
                <div className="d-flex align-items-center h-100">22:30</div>
              </div>
            </div>
          </div>
          <div className="col-md-3 text-center">
            <div className="position-relative">
              <div>
                <b className="fs-20">₹4,133</b>
              </div>
              <button className="btn btn_uni text-white mt-1">Book Now</button>
              <span className="batch">5 seats left</span>
            </div>
          </div>
        </div>
      </div>

      <div className="tbl_wrapper">
        <div className="row">
          <div className="col-md-4">
            <div className="position-relative line">
              <div className="d-flex">
                <div>
                  <img
                    src="assets/images/airindiaX.svg.png"
                    className="img-fluid"
                    alt=""
                  />
                </div>
                <div className="ms-2">
                  <div className="fs-12">Air India Express</div>
                  <div>
                    <small className="text-secondary">I5-338</small>
                  </div>
                </div>
              </div>
              <div className="mt-3 text-primary fl_btn">Flight details</div>
            </div>
          </div>
          <div className="col-md-5">
            <div className="row">
              <div className="col-3">
                <div className="d-flex align-items-center h-100">18:25</div>
              </div>

              <div className="col-6">
                <div className="text-center">
                  <div className="d-flex justify-content-center alighn-items-center">
                    <small className="text-secondary">1h 45m</small>
                    <span className="d-flex align-items-center">
                      <IoMdStopwatch />
                    </span>
                  </div>

                  <div className="pln_icn position-relative">
                    <FaPlane />
                    <div className="tblpln_line"></div>
                  </div>
                  <div>
                    <small className="text-secondary">1 stop</small>
                  </div>
                </div>
              </div>

              <div className="col-3">
                <div className="d-flex align-items-center h-100">22:30</div>
              </div>
            </div>
          </div>
          <div className="col-md-3 text-center">
            <div className="position-relative">
              <div>
                <b className="fs-20">₹4,133</b>
              </div>
              <button className="btn btn_uni text-white mt-1">Book Now</button>
              <span className="batch">5 seats left</span>
            </div>
          </div>
        </div>
      </div>

      <div className="tbl_wrapper">
        <div className="row">
          <div className="col-md-4">
            <div className="position-relative line">
              <div className="d-flex">
                <div>
                  <img
                    src="assets/images/airindiaX.svg.png"
                    className="img-fluid"
                    alt=""
                  />
                </div>
                <div className="ms-2">
                  <div className="fs-12">Air India Express</div>
                  <div>
                    <small className="text-secondary">I5-338</small>
                  </div>
                </div>
              </div>
              <div className="mt-3 text-primary fl_btn">Flight details</div>
            </div>
          </div>
          <div className="col-md-5">
            <div className="row">
              <div className="col-3">
                <div className="d-flex align-items-center h-100">18:25</div>
              </div>

              <div className="col-6">
                <div className="text-center">
                  <div className="d-flex justify-content-center alighn-items-center">
                    <small className="text-secondary">1h 45m</small>
                    <span className="d-flex align-items-center">
                      <IoMdStopwatch />
                    </span>
                  </div>

                  <div className="pln_icn position-relative">
                    <FaPlane />
                    <div className="tblpln_line"></div>
                  </div>
                  <div>
                    <small className="text-secondary">1 stop</small>
                  </div>
                </div>
              </div>

              <div className="col-3">
                <div className="d-flex align-items-center h-100">22:30</div>
              </div>
            </div>
          </div>
          <div className="col-md-3 text-center">
            <div className="position-relative">
              <div>
                <b className="fs-20">₹4,133</b>
              </div>
              <button className="btn btn_uni text-white mt-1">Book Now</button>
              <span className="batch">5 seats left</span>
            </div>
          </div>
        </div>
      </div>

      <div className="tbl_wrapper">
        <div className="row">
          <div className="col-md-4">
            <div className="position-relative line">
              <div className="d-flex">
                <div>
                  <img
                    src="assets/images/airindiaX.svg.png"
                    className="img-fluid"
                    alt=""
                  />
                </div>
                <div className="ms-2">
                  <div className="fs-12">Air India Express</div>
                  <div>
                    <small className="text-secondary">I5-338</small>
                  </div>
                </div>
              </div>
              <div className="mt-3 text-primary fl_btn">Flight details</div>
            </div>
          </div>
          <div className="col-md-5">
            <div className="row">
              <div className="col-3">
                <div className="d-flex align-items-center h-100">18:25</div>
              </div>

              <div className="col-6">
                <div className="text-center">
                  <div className="d-flex justify-content-center alighn-items-center">
                    <small className="text-secondary">1h 45m</small>
                    <span className="d-flex align-items-center">
                      <IoMdStopwatch />
                    </span>
                  </div>

                  <div className="pln_icn position-relative">
                    <FaPlane />
                    <div className="tblpln_line"></div>
                  </div>
                  <div>
                    <small className="text-secondary">1 stop</small>
                  </div>
                </div>
              </div>

              <div className="col-3">
                <div className="d-flex align-items-center h-100">22:30</div>
              </div>
            </div>
          </div>
          <div className="col-md-3 text-center">
            <div className="position-relative">
              <div>
                <b className="fs-20">₹4,133</b>
              </div>
              <button className="btn btn_uni text-white mt-1">Book Now</button>
              <span className="batch">5 seats left</span>
            </div>
          </div>
        </div>
      </div>

      <div className="tbl_wrapper">
        <div className="row">
          <div className="col-md-4">
            <div className="position-relative line">
              <div className="d-flex">
                <div>
                  <img
                    src="assets/images/airindiaX.svg.png"
                    className="img-fluid"
                    alt=""
                  />
                </div>
                <div className="ms-2">
                  <div className="fs-12">Air India Express</div>
                  <div>
                    <small className="text-secondary">I5-338</small>
                  </div>
                </div>
              </div>
              <div className="mt-3 text-primary fl_btn">Flight details</div>
            </div>
          </div>
          <div className="col-md-5">
            <div className="row">
              <div className="col-3">
                <div className="d-flex align-items-center h-100">18:25</div>
              </div>

              <div className="col-6">
                <div className="text-center">
                  <div className="d-flex justify-content-center alighn-items-center">
                    <small className="text-secondary">1h 45m</small>
                    <span className="d-flex align-items-center">
                      <IoMdStopwatch />
                    </span>
                  </div>

                  <div className="pln_icn position-relative">
                    <FaPlane />
                    <div className="tblpln_line"></div>
                  </div>
                  <div>
                    <small className="text-secondary">1 stop</small>
                  </div>
                </div>
              </div>

              <div className="col-3">
                <div className="d-flex align-items-center h-100">22:30</div>
              </div>
            </div>
          </div>
          <div className="col-md-3 text-center">
            <div className="position-relative">
              <div>
                <b className="fs-20">₹4,133</b>
              </div>
              <button className="btn btn_uni text-white mt-1">Book Now</button>
              <span className="batch">5 seats left</span>
            </div>
          </div>
        </div>
      </div>

      <div className="tbl_wrapper">
        <div className="row">
          <div className="col-md-4">
            <div className="position-relative line">
              <div className="d-flex">
                <div>
                  <img
                    src="assets/images/airindiaX.svg.png"
                    className="img-fluid"
                    alt=""
                  />
                </div>
                <div className="ms-2">
                  <div className="fs-12">Air India Express</div>
                  <div>
                    <small className="text-secondary">I5-338</small>
                  </div>
                </div>
              </div>
              <div className="mt-3 text-primary fl_btn">Flight details</div>
            </div>
          </div>
          <div className="col-md-5">
            <div className="row">
              <div className="col-3">
                <div className="d-flex align-items-center h-100">18:25</div>
              </div>

              <div className="col-6">
                <div className="text-center">
                  <div className="d-flex justify-content-center alighn-items-center">
                    <small className="text-secondary">1h 45m</small>
                    <span className="d-flex align-items-center">
                      <IoMdStopwatch />
                    </span>
                  </div>

                  <div className="pln_icn position-relative">
                    <FaPlane />
                    <div className="tblpln_line"></div>
                  </div>
                  <div>
                    <small className="text-secondary">1 stop</small>
                  </div>
                </div>
              </div>

              <div className="col-3">
                <div className="d-flex align-items-center h-100">22:30</div>
              </div>
            </div>
          </div>
          <div className="col-md-3 text-center">
            <div className="position-relative">
              <div>
                <b className="fs-20">₹4,133</b>
              </div>
              <button className="btn btn_uni text-white mt-1">Book Now</button>
              <span className="batch">5 seats left</span>
            </div>
          </div>
        </div>
      </div>
      {/* ================ */}
    </>
  );
}
