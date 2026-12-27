import React, { useState } from "react";
import { FaPlane } from "react-icons/fa";
import { IoMdStopwatch } from "react-icons/io";
import Details from "./Details";
import {
  checkValidData,
  formatToINR,
  timeCountFormatter,
  timeFormatter,
} from "../../utils";
import { getFirstSegment, getFlightSegments, getLastSegment, getStopsLabel } from "../../utils/flight.util";

export default function FlightReturnTable({
  data,
  setSelectFlight,
  selectFlight,
  type,
}) {
  // const [show, setShow] = useState({ details: false, id: "" });
  const [show, setShow] = useState();

  return (
    <>
      <section className="return_table m-0">
        <div className="tbl_wrapper d-none d-lg-block heading border-0 p-2">
          <div className="row">
            <div className="col-md-3">
              <div className="text-warning d-flex align-items-center">
                <span className="mx-2">Airlines</span>
              </div>
            </div>
            <div className="col-md-7">
              <div className="row">
                <div className="col">
                  <div>Departure</div>
                </div>
                <div className="col">
                  <div className="text-center">Duration</div>
                </div>
                {/* <div className="col">
                  <div className="text-danger d-flex justify-content-center align-items-center">
                    <span className="me-2">Arrival</span>
                    <span>
                      <FaArrowDown />
                    </span>
                  </div>
                </div> */}
              </div>
            </div>
            <div className="col-md-2">
              <div className="text-center text-primary">Price</div>
            </div>
          </div>
        </div>
        {data?.length > 0 &&
          data?.map((item, index) => (
            <div
              className={`tbl_wrapper ${
                selectFlight?.flightFromType === `${type}${index}`
                  ? "tbl_wrapper-show"
                  : "" || selectFlight?.flightReturnType === `${type}${index}`
                  ? "tbl_wrapper-show"
                  : ""
              }`}
              style={{ cursor: "pointer" }}
              onClick={() => {
                if (type === "onward") {
                  setSelectFlight({
                    ...selectFlight,
                    flightFromType: `${type}${index}`,
                    flightFrom: item,
                  });
                } else {
                  setSelectFlight({
                    ...selectFlight,
                    flightReturnType: `${type}${index}`,
                    flightTo: item,
                  });
                }
              }}
            >
              <div className="row align-items-center">
                <div className="col-6 col-lg-3 order-1 order-lg-1">
                  <div className="position-relative return_table_line">
                    <div className="d-flex d-lg-block text-center text-md-start pe-md-3 gap-2">
                      <div>
                        <img
                          // src="assets/images/airindiaX.svg.png"
                          src={`assets/AirlineLogo/${[item?.airlineCode]}.gif`}
                          className="airline_logo"
                          alt=""
                        />
                      </div>
                      <div className="mt-lg-1 mt-0">
                        <div className="fs-12 flt-name d-none d-lg-block">
                          {checkValidData(item?.airlineName)}
                        </div>
                        <div>
                          <small className="text-secondary flt-code">
                            {checkValidData(item?.airlineCode)}-
                            {checkValidData(item?.flightNumber)}
                          </small>
                        </div>
                      </div>
                    </div>
                    <div
                      className="text-primary fl_btn pe-md-3 text-center text-md-start d-none d-lg-block"
                      onClick={() =>
                        // setShow({
                        //   ...show,
                        //   details: !show?.details,
                        //   // id: show?.details ? "" : `${type}${index}`,
                        //   id:
                        //     show?.id === ""
                        //       ? `${type}${index}`
                        //       : show?.id === `${type}${index}`
                        //       ? ""
                        //       : `${type}${index}`,
                        // })
                        setShow(
                          show === ""
                            ? `${type}${index}`
                            : show === `${type}${index}`
                            ? ""
                            : `${type}${index}`
                        )
                      }
                    >
                      {show === `${type}${index}` ? "Hide details" : "Flight details"}
                    </div>
                  </div>
                </div>
                <div className="col-lg-6 order-3 order-lg-2">
                  <div className="row  g-xxl-3 g-0 align-items-center">
                    <div className="col-3">
                      <div className="d-flex align-items-center h-100 fs-16 ">
                        {timeFormatter(
                          getFirstSegment(item)?.Origin?.DepTime,
                          "HH:mm"
                        )}
                      </div>
                    </div>

                    <div className="col-6">
                      <div className="text-center">
                        <div className="d-flex justify-content-center alighn-items-center gap-2">
                          <small className="text-secondary">
                            {timeCountFormatter(item?.duration)}
                            {/* 1h 45m */}
                          </small>
                          <span className="d-flex align-items-center">
                            <IoMdStopwatch />
                          </span>
                        </div>

                        <div className="pln_icn position-relative">
                          {type === "onward" ? (
                            <FaPlane className="fs-18" />
                          ) : (
                            <img src="assets/images/airplane.jpg" alt="" />
                          )}
                          <div className="tblpln_line"></div>
                        </div>
                        <div>
                          <small className="text-secondary">
                            {getStopsLabel(item)}
                          </small>
                        </div>
                      </div>
                    </div>

                    <div className="col-3">
                      <div className="d-flex align-items-center h-100 fs-16">
                        {timeFormatter(
                          getLastSegment(item)?.Destination?.ArrTime,
                          "HH:mm"
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-6 col-lg-3 text-center order-2 order-lg-3">
                  <div className="position-relative">
                    <div>
                      <b className="fs-20">{formatToINR(item?.totalFare)}</b>
                    </div>
                    {/* <button className="btn btn_uni text-white mt-1">
                Book Now
              </button> */}
                    {/* <span className="batch">5 seats left</span> */}
                  </div>
                </div>
                {/* <div
                  className="text-primary fl_btn pe-md-3 order-4 py-1 d-block d-lg-none"
                  onClick={() => setShow(!show)}
                >
                  Flight details
                </div> */}
              </div>
              {show === `${type}${index}` ? (
                <div className="tbl_wrapper tbl_wrapper-inner">
                  <Details data={getFlightSegments(item)} />
                </div>
              ) : (
                ""
              )}
            </div>
          ))}

        {/* <div className="tbl_wrapper">
          <div className="row align-items-center">
            <div className="col-6 col-lg-3 order-1 order-lg-1">
              <div className="position-relative return_table_line">
                <div className="d-flex d-lg-block text-center text-md-start pe-md-3 gap-2">
                  <div>
                    <img
                      src="assets/images/airindiaX.svg.png"
                      className="airline_logo"
                      alt=""
                    />
                  </div>
                  <div className="mt-lg-1 mt-0">
                    <div className="fs-12 flt-name d-none d-lg-block">
                      Air India Express
                    </div>
                    <div>
                      <small className="text-secondary flt-code">I5-338</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6 order-3 order-lg-2">
              <div className="row  g-xxl-3 g-0 align-items-center">
                <div className="col-3">
                  <div className="d-flex align-items-center h-100 fs-16 ">
                    18:25
                  </div>
                </div>

                <div className="col-6">
                  <div className="text-center">
                    <div className="d-flex justify-content-center alighn-items-center gap-2">
                      <small className="text-secondary">1h 45m</small>
                      <span className="d-flex align-items-center">
                        <IoMdStopwatch />
                      </span>
                    </div>

                    <div className="pln_icn position-relative">
                      <FaPlane className="fs-18" />
                      <div className="tblpln_line"></div>
                    </div>
                    <div>
                      <small className="text-secondary">1 Stop</small>
                    </div>
                  </div>
                </div>

                <div className="col-3">
                  <div className="d-flex align-items-center h-100 fs-16">
                    22:30
                  </div>
                </div>
              </div>
            </div>
            <div className="col-6 col-lg-3 text-center order-2 order-lg-3">
              <div className="position-relative">
                <div>
                  <b className="fs-20">₹4,133</b>
                </div>
              </div>
            </div>
          </div>
        </div> */}

        {/* <div className="tbl_wrapper">
          <div className="row align-items-center">
            <div className="col-6 col-lg-3 order-1 order-lg-1">
              <div className="position-relative return_table_line">
                <div className="d-flex d-lg-block text-center text-md-start pe-md-3 gap-2">
                  <div>
                    <img
                      src="assets/images/airindiaX.svg.png"
                      className="airline_logo"
                      alt=""
                    />
                  </div>
                  <div className="mt-lg-1 mt-0">
                    <div className="fs-12 flt-name d-none d-lg-block">
                      Air India Express
                    </div>
                    <div>
                      <small className="text-secondary flt-code">I5-338</small>
                    </div>
                  </div>
                </div>
                <div
                  className="text-primary fl_btn pe-md-3 text-center text-md-start d-none d-lg-block"
                  onClick={() => setShow(!show)}
                >
                  Flight details
                </div>
              </div>
            </div>
            <div className="col-lg-6 order-3 order-lg-2">
              <div className="row  g-xxl-3 g-0 align-items-center">
                <div className="col-3">
                  <div className="d-flex align-items-center h-100 fs-16 ">
                    18:25
                  </div>
                </div>

                <div className="col-6">
                  <div className="text-center">
                    <div className="d-flex justify-content-center alighn-items-center gap-2">
                      <small className="text-secondary">1h 45m</small>
                      <span className="d-flex align-items-center">
                        <IoMdStopwatch />
                      </span>
                    </div>

                    <div className="pln_icn position-relative">
                      <FaPlane className="fs-18" />
                      <div className="tblpln_line"></div>
                    </div>
                    <div>
                      <small className="text-secondary">1 Stop</small>
                    </div>
                  </div>
                </div>

                <div className="col-3">
                  <div className="d-flex align-items-center h-100 fs-16">
                    22:30
                  </div>
                </div>
              </div>
            </div>
            <div className="col-6 col-lg-3 text-center order-2 order-lg-3">
              <div className="position-relative">
                <div>
                  <b className="fs-20">₹4,133</b>
                </div>
              </div>
            </div>
          </div>
        </div> */}

        {/* ================ */}
      </section>
    </>
  );
}
