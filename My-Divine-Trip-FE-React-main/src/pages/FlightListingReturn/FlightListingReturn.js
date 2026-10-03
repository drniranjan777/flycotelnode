import React, { useState } from "react";
import { FaPlane } from "react-icons/fa";
import FlightReturnTable from "./FlightReturnTable";
import { Button, Col, Offcanvas, Row } from "react-bootstrap";
import CommonMobileFilter from "../../components/Common/CommonMobileFilter";
import {
  checkValidData,
  formatToINR,
  modalNotification,
  navigateWithParam,
  timeFormatter,
} from "../../utils";
import { getStopsLabel } from "../../utils/flight.util";
import userRouteMap from "../../routeControl/userRouteMap";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  flightBookingDispatch,
  getCityData,
  // getFlightBookingData,
} from "../../redux/AuthSlice/index.slice";

export default function FlightListingReturn({
  footer = true,
  trip,
  setTrip,
  setPAXValue,
  paxValue,
  flightsData,
  setSelectFlight,
  selectFlight,
  searchParams,
  state,
  setFlightType,
  flightType,
  setCallFlightApi,
  setState,
}) {
  const cityData = useSelector(getCityData);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const [showFirst, setShowFirst] = useState(false);
  const [showSecond, setShowSecond] = useState(false);
  const handleFirstClose = () => setShowFirst(false);
  const handleFirstShow = () => setShowFirst(true);

  const handleSecondClose = () => setShowSecond(false);
  // const handleSecondShow = () => setShowSecond(true);

  const totalFire = (selectFlight) => {
    let results =
      parseFloat(selectFlight?.flightFrom?.totalFare) +
      parseFloat(selectFlight?.flightTo?.totalFare);
    return results > 0 ? formatToINR(results) : "0";
  };

  const onBooking = () => {
    if (!selectFlight?.flightFrom || !selectFlight?.flightTo) {
      modalNotification({
        type: "error",
        message: "Please select both an onward and a return flight.",
      });
      return;
    }
    let flightFromCode = cityData?.rows?.find(
      (item) =>
        item?.id ===
        parseFloat(state?.flyingFromID || searchParams?.flyingFromID)
    );
    let flightToCode = cityData?.rows?.find(
      (item) =>
        item?.id === parseFloat(state?.flyingToID || searchParams?.flyingToID)
    );
    let obj = {
      ...selectFlight,
      tripDetails: selectFlight?.flightFrom?.tripDetails,
    };
    let payload = {
      bookingType: "return",
      onwardFlightData: obj,
      prevPagePath: location?.pathname + location?.search,
      flightFrom: searchParams?.flyingFrom,
      flightTo: searchParams?.flyingTo,
      flightFromCode: flightFromCode?.code,
      flightToCode: flightToCode?.code,
    };

    dispatch(flightBookingDispatch(payload));
    navigateWithParam(
      {
        adult: searchParams?.adult,
        child:
          parseFloat(searchParams?.children) > 0 ? searchParams?.children : 0,
        infants:
          parseFloat(searchParams?.infants) > 0 ? searchParams?.infants : 0,
      },
      navigate,
      userRouteMap.BOOKING_REVIEW.path
    );
  };

  const getCityCode = (id) => {
    let result = cityData?.rows?.find((item) => item?.id === parseFloat(id));
    return (
      <>
        {" "}
        <span className="me-2 fw-semibold">{result?.code}</span>
        {result?.name}
      </>
    );
  };

  return (
    <>
      <Row className="justify-content-between align-items-center d-md-none">
        <Col xs={1}>
          <img
            src="assets\images\icn\flight-back-btn.png"
            style={{ width: "20px" }}
            alt=""
          />
        </Col>
        <Col
          xs={9}
          className="d-flex justify-content-between align-items-center py-3"
        >
          <p className="m-0">{getCityCode(searchParams?.flyingFromID)}</p>
          <img
            src="assets\images\icn\flight-center-arrow.png"
            style={{ width: "20px" }}
            alt=""
          />
          <p className="m-0">
            {/* <span className="me-2 fw-semibold"> */}
            {getCityCode(searchParams?.flyingToID)}
            {/* </span>
            Mumbai */}
          </p>
        </Col>
        <Col xs={2}>
          <Button
            className="bg-transparent border-0 px-2"
            onClick={handleFirstShow}
          >
            <img src="assets\images\icn\filter-con.png" />
          </Button>
        </Col>
      </Row>

      <Offcanvas show={showFirst} placement="bottom">
        <Offcanvas.Header>
          <Offcanvas.Title>Filter</Offcanvas.Title>
          <Button
            variant="close"
            onClick={handleFirstClose}
            aria-label="Close"
          ></Button>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <div className="packageFilter">
            <CommonMobileFilter
              state={state}
              setState={setState}
              setCallFlightApi={setCallFlightApi}
              setTrip={setTrip}
              type="flight"
              trip={trip}
              handleClose={handleFirstClose}
              setPAXValue={setPAXValue}
              paxValue={paxValue}
              setFlightType={setFlightType}
              flightType={flightType}
            />
          </div>
        </Offcanvas.Body>
      </Offcanvas>

      <Offcanvas show={showSecond}>
        <Offcanvas.Header>
          <Offcanvas.Title>Filter Offcanvas</Offcanvas.Title>
          <Button
            variant="close"
            onClick={handleSecondClose}
            aria-label="Close"
          ></Button>
        </Offcanvas.Header>
        <Offcanvas.Body>Filter</Offcanvas.Body>
      </Offcanvas>

      <div className="container return-flt p-0 flight-section">
        <div className="row mt-3">
          <div className="col-6 pe-0 pe-lg-2">
            <FlightReturnTable
              data={flightsData?.onward}
              setSelectFlight={setSelectFlight}
              selectFlight={selectFlight}
              type="onward"
            />
          </div>

          <div className="col-6 ps-0 ps-lg-2">
            <FlightReturnTable
              data={flightsData?.return}
              setSelectFlight={setSelectFlight}
              selectFlight={selectFlight}
              type="return"
            />
          </div>
          {footer && (
            <>
              <div className="bottomDetails position-fixed d-none d-lg-block">
                <div className="flr_ftr">
                  <div className="row align-items-center justify-content-between">
                    <div className="col-lg-4 col-6 mt-4 mt-lg-0 position-relative line">
                      <div className="row justify-content-between align-items-start roundTrip-oneSide">
                        <div className="col-6 col-lg-2 order-1 order-lg-1">
                          {selectFlight?.flightFrom && (
                            <img
                              // src="assets/images/AI.svg.png"
                              src={`assets/AirlineLogo/${[
                                selectFlight?.flightFrom?.airlineCode,
                              ]}.gif`}
                              alt=""
                              className="img-fluid"
                            />
                          )}
                        </div>
                        <div className="col-lg-8 order-3 order-lg-2 py-2 py-lg-0">
                          <div className="row">
                            <div className="col-md-3 text-center text-md-start">
                              <b>
                                {timeFormatter(
                                  selectFlight?.flightFrom?.tripDetails
                                    ?.departureTime,
                                  "HH:mm"
                                )}
                              </b>
                              <br />
                              <span>
                                {checkValidData(
                                  selectFlight?.flightFrom?.tripDetails?.origin
                                )}
                              </span>
                            </div>
                            <div className="whiteLine position-relative col-md-6 text-center my-2">
                              <FaPlane />
                            </div>
                            <div className="col-md-3 text-center text-md-end">
                              <b>
                                {timeFormatter(
                                  selectFlight?.flightFrom?.tripDetails
                                    ?.arrivalTime,
                                  "HH:mm"
                                )}
                              </b>
                              <br />
                              <span>
                                {checkValidData(
                                  selectFlight?.flightFrom?.tripDetails
                                    ?.destination
                                )}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="col-6 col-lg-2 text-lg-center text-end order-2 order-lg-3">
                          <b className="fs-16">
                            {selectFlight?.flightFrom !== "" &&
                              formatToINR(selectFlight?.flightFrom?.totalFare)}
                          </b>
                          <br />
                          {selectFlight?.flightFrom !== "" && (
                              <small> {getStopsLabel(selectFlight?.flightFrom)}</small>
                            )}
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-4 col-6 mt-4 mt-lg-0 position-relative line border-lg-0 border-start">
                      <div className="row justify-content-between align-items-start roundTrip-oneSide">
                        <div className="col-6 col-lg-2 order-1 order-lg-1">
                          {selectFlight?.flightTo && (
                            <img
                              src={`assets/AirlineLogo/${[
                                selectFlight?.flightTo?.airlineCode,
                              ]}.gif`}
                              alt=""
                              className="img-fluid"
                            />
                          )}
                        </div>
                        <div className="col-lg-8 order-3 order-lg-2 py-2 py-lg-0">
                          <div className="row">
                            <div className="col-md-3 text-center text-md-start">
                              <b>
                                {timeFormatter(
                                  selectFlight?.flightTo?.tripDetails
                                    ?.departureTime,
                                  "HH:mm"
                                )}
                              </b>
                              <br />
                              <span>
                                {checkValidData(
                                  selectFlight?.flightTo?.tripDetails?.origin
                                )}
                              </span>
                            </div>
                            <div className="whiteLine position-relative col-md-6 text-center my-2">
                              <FaPlane />
                            </div>
                            <div className="col-md-3 text-center text-md-end">
                              <b>
                                {timeFormatter(
                                  selectFlight?.flightTo?.tripDetails
                                    ?.arrivalTime,
                                  "HH:mm"
                                )}
                              </b>
                              <br />
                              <span>
                                {checkValidData(
                                  selectFlight?.flightTo?.tripDetails
                                    ?.destination
                                )}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="col-6 col-lg-2 text-lg-center text-end order-2 order-lg-3">
                          <b className="fs-16">
                            {selectFlight?.flightTo !== "" &&
                              formatToINR(selectFlight?.flightTo?.totalFare)}
                          </b>
                          <br />
                          {selectFlight?.flightTo !== "" && (
                              <small> {getStopsLabel(selectFlight?.flightTo)}</small>
                            )}
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-2 pt-2 pt-lg-0">
                      <div className="d-flex justify-content-between align-items-center fs-18">
                        <b className="fs-20">{totalFire(selectFlight)}</b>
                        <button
                          className="btn btn_uni mx-2 fs-16"
                          onClick={() => onBooking()}
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bottomDetails position-fixed px-3 w-100  d-block d-lg-none">
                <div className="flr_ftr">
                  <div className="row align-items-center">
                    <div className="position-relative d-flex align-items-center justify-content-between">
                      <div className="priceTag ms-0 ms-md-3 w-100 w-md-auto">
                        <div className="discountPrice gap-3 d-flex align-items-center ms-0 ms-md-3 justify-content-between">
                          <div>
                            <span>Price</span>
                            <span className="fixPrice d-flex align-items-baseline gap-2 ">
                              {totalFire(selectFlight)}
                            </span>
                            {/* <span className="" style={{ color: "#FFFFFF" }}>
                              Per Person
                            </span> */}
                            {/* <span
                              className="d-block"
                              style={{
                                color: "red",
                                textDecoration: "line-through",
                              }}
                            >
                              <span style={{ color: "#D2CFCF" }}>
                                &#8377; 26,935
                              </span>
                            </span> */}
                          </div>
                          <button
                            className="fs-16 bookNowBtn"
                            onClick={() => onBooking()}
                          >
                            Book Now
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      {/* <Footer /> */}
    </>
  );
}
