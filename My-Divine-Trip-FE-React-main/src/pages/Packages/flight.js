import React, { useState } from "react";
import { FaArrowDown, FaPlane } from "react-icons/fa6";
import { Link, useLocation, useNavigate } from "react-router-dom";
import DetailsOne from "../FlightListing/DetailsOne";
import { Checkbox } from "../../components";
import { Row, Button, Col, Offcanvas, Accordion } from "react-bootstrap";
import { Slider } from "antd";
import { FaStar } from "react-icons/fa6";
import { Input as TextInput } from "../../components";
import { CiSearch } from "react-icons/ci";
import { BsSunrise } from "react-icons/bs";
import CommonMobileFilter from "../../components/Common/CommonMobileFilter";
import {
  checkValidData,
  formatToINR,
  navigateWithParam,
  timeCountFormatter,
  timeFormatter,
} from "../../utils";
import { getFirstSegment, getFlightSegments, getLastSegment, getStopsLabel } from "../../utils/flight.util";
import userRouteMap from "../../routeControl/userRouteMap";
import { useDispatch, useSelector } from "react-redux";
import {
  flightBookingDispatch,
  getCityData,
} from "../../redux/AuthSlice/index.slice";
function Flight({
  setTrip,
  trip,
  timeSlot,
  setTimeSlot,
  flightsData,
  searchParams,
  state,
  setState,
  setFlightType,
  flightType,
  setCallFlightApi,
}) {
  const cityData = useSelector(getCityData);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const [show, setShow] = useState();
  const [data, setData] = useState();
  const [showFirst, setShowFirst] = useState(false);
  const [showSecond, setShowSecond] = useState(false);
  const isMobile = window.innerWidth <= 768;
  const [tabName, setTabName] = useState();

  const [paxValue, setPAXValue] = useState({
    adult: 1,
    children: 1,
    rooms: 1,
  });

  const handleFirstClose = () => setShowFirst(false);
  const handleFirstShow = () => setShowFirst(true);
  const handleSecondClose = () => setShowSecond(false);
  const handleSecondShow = () => setShowSecond(true);

  const onBooking = (data) => {
    let flightFromCode = cityData?.rows?.find(
      (item) =>
        item?.id ===
        parseFloat(state?.flyingFromID || searchParams?.flyingFromID)
    );
    let flightToCode = cityData?.rows?.find(
      (item) =>
        item?.id === parseFloat(state?.flyingToID || searchParams?.flyingToID)
    );

    let payload = {
      bookingType: "onward",
      onwardFlightData: data,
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

  return (
    <>
      {/* ==for mobile== */}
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
          <p className="m-0">
            <span className="me-2 fw-semibold">BLR</span>Bangalore
          </p>
          <img
            src="assets\images\icn\flight-center-arrow.png"
            style={{ width: "20px" }}
            alt=""
          />
          <p className="m-0">
            <span className="me-2 fw-semibold">BOM</span>Mumbai
          </p>
        </Col>
        <Col xs={2}>
          <Button
            className="bg-transparent border-0 px-2"
            onClick={handleFirstShow}
          >
            <img src="assets\images\icn\filter-con.png" alt="" />
          </Button>
        </Col>
      </Row>

      <Offcanvas placement="bottom" show={showFirst}>
        <Offcanvas.Header>
          <Offcanvas.Title>Filter</Offcanvas.Title>
          <Button
            variant="close"
            onClick={handleFirstClose}
            aria-label="Close"
          ></Button>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <CommonMobileFilter
            state={state}
            setState={setState}
            setTrip={setTrip}
            type="flight"
            trip={trip}
            handleClose={handleFirstClose}
            setPAXValue={setPAXValue}
            paxValue={paxValue}
            setFlightType={setFlightType}
            flightType={flightType}
            setCallFlightApi={setCallFlightApi}
          />
        </Offcanvas.Body>
      </Offcanvas>

      <Offcanvas show={showSecond}>
        <Offcanvas.Header>
          <Offcanvas.Title>Filter</Offcanvas.Title>
          <Button
            variant="close"
            onClick={handleSecondClose}
            aria-label="Close"
          ></Button>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <div className="col-lg-3">
            {tabName === "package" ? (
              <Accordion defaultActiveKey="0">
                <Accordion.Item eventKey="0" className="px-2">
                  <Accordion.Header>Duration</Accordion.Header>
                  <Accordion.Body>
                    <Slider
                      range
                      defaultValue={[0, 100]}
                      className="rangeSlider"
                    />
                    <div className="d-flex justify-content-between">
                      <span>2N</span> <span>11N</span>
                    </div>
                  </Accordion.Body>
                </Accordion.Item>
                <Accordion.Item eventKey="1" className="px-2">
                  <Accordion.Header>Hotel Category</Accordion.Header>
                  <Accordion.Body>
                    <div className="row g-2">
                      <div className="col mt-3 mt-md-0">
                        <div className="time text-center">
                          <div>3</div>
                          <div>
                            <FaStar />
                          </div>
                          <div>(0)</div>
                        </div>
                      </div>
                      <div className="col mt-3 mt-md-0">
                        <div className="time text-center">
                          <div>3</div>
                          <div>
                            <FaStar />
                          </div>
                          <div>(145)</div>
                        </div>
                      </div>
                      <div className="col mt-3 mt-md-0">
                        <div className="time text-center">
                          <div>3</div>
                          <div>
                            <FaStar />
                          </div>
                          <div>(51)</div>
                        </div>
                      </div>
                      <div className="col mt-3 mt-md-0">
                        <div className="time text-center">
                          <div>3</div>
                          <div>
                            <FaStar />
                          </div>
                          <div>(20)</div>
                        </div>
                      </div>
                    </div>
                  </Accordion.Body>
                </Accordion.Item>
                <Accordion.Item eventKey="2" className="px-2">
                  <Accordion.Header>Budget</Accordion.Header>
                  <Accordion.Body>
                    <Slider
                      range
                      defaultValue={[0, 100]}
                      className="rangeSlider"
                    />
                    <div className="d-flex justify-content-between mb-3">
                      <span>₹15,000</span> <span>₹135,000</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center my-2">
                      <div className="d-flex align-items-center">
                        <Checkbox type="Checkbox" />
                        <span className="ms-2">₹40,000</span>
                      </div>
                      <span>(75)</span>
                    </div>

                    <div className="d-flex justify-content-between align-items-center my-2">
                      <div className="d-flex align-items-center">
                        <Checkbox type="Checkbox" />
                        <span className="ms-2">₹40,000 - ₹45,000</span>
                      </div>
                      <span>(38)</span>
                    </div>

                    <div className="d-flex justify-content-between align-items-center my-2">
                      <div className="d-flex align-items-center">
                        <Checkbox type="Checkbox" />
                        <span className="ms-2">₹45,000 - ₹60,000</span>
                      </div>
                      <span>(68)</span>
                    </div>

                    <div className="d-flex justify-content-between align-items-center my-2">
                      <div className="d-flex align-items-center">
                        <Checkbox type="Checkbox" />
                        <span className="ms-2">₹60,000</span>
                      </div>
                      <span>(34)</span>
                    </div>
                  </Accordion.Body>
                </Accordion.Item>

                <Accordion.Item eventKey="3" className="px-2">
                  <Accordion.Header>Places</Accordion.Header>
                  <Accordion.Body>
                    <div className="position-relative">
                      <TextInput name="user" type="text" className="mb-2" />
                      <span
                        style={{
                          right: "0px",
                          top: "10px",
                          paddingRight: "7px",
                        }}
                        className="position-absolute"
                      >
                        <CiSearch style={{ width: "30px", height: "25px" }} />
                      </span>
                    </div>
                    <div className="d-flex justify-content-between mb-3">
                      <span>₹15,000</span> <span>₹135,000</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center my-1">
                      <div className="d-flex align-items-center">
                        <Checkbox type="Checkbox" />
                        <span className="ms-2">Adventure</span>
                      </div>
                      <span>(75)</span>
                    </div>

                    <div className="d-flex justify-content-between align-items-center my-1">
                      <div className="d-flex align-items-center">
                        <Checkbox type="Checkbox" />
                        <span className="ms-2">Wildlife</span>
                      </div>
                      <span>(38)</span>
                    </div>

                    <div className="d-flex justify-content-between align-items-center my-1">
                      <div className="d-flex align-items-center">
                        <Checkbox type="Checkbox" />
                        <span className="ms-2">Culture</span>
                      </div>
                      <span>(68)</span>
                    </div>

                    <div className="d-flex justify-content-between align-items-center my-1">
                      <div className="d-flex align-items-center">
                        <Checkbox type="Checkbox" />
                        <span className="ms-2">Honeymoon</span>
                      </div>
                      <span>(34)</span>
                    </div>

                    <h6 className="text-warning mt-2">
                      <small>Show More</small>
                    </h6>
                  </Accordion.Body>
                </Accordion.Item>
                <Accordion.Item eventKey="4" className="px-2">
                  <Accordion.Header>Themes</Accordion.Header>
                  <Accordion.Body>
                    <div className="position-relative">
                      <TextInput name="user" type="text" className="mb-2" />
                      <span
                        style={{
                          right: "0px",
                          top: "10px",
                          paddingRight: "7px",
                        }}
                        className="position-absolute"
                      >
                        <CiSearch style={{ width: "30px", height: "25px" }} />
                      </span>
                    </div>
                    <div className="d-flex justify-content-between mb-3">
                      <span>₹15,000</span> <span>₹135,000</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center my-1">
                      <div className="d-flex align-items-center">
                        <Checkbox type="Checkbox" />
                        <span className="ms-2">Adventure</span>
                      </div>
                      <span>(75)</span>
                    </div>

                    <div className="d-flex justify-content-between align-items-center my-1">
                      <div className="d-flex align-items-center">
                        <Checkbox type="Checkbox" />
                        <span className="ms-2">Wildlife</span>
                      </div>
                      <span>(38)</span>
                    </div>

                    <div className="d-flex justify-content-between align-items-center my-1">
                      <div className="d-flex align-items-center">
                        <Checkbox type="Checkbox" />
                        <span className="ms-2">Culture</span>
                      </div>
                      <span>(68)</span>
                    </div>

                    <div className="d-flex justify-content-between align-items-center my-1">
                      <div className="d-flex align-items-center">
                        <Checkbox type="Checkbox" />
                        <span className="ms-2">Honeymoon</span>
                      </div>
                      <span>(34)</span>
                    </div>

                    <h6 className="text-warning mt-2">
                      <small>Show More</small>
                    </h6>
                  </Accordion.Body>
                </Accordion.Item>
                <a
                  class="showMoreBtn text-decoration-none d-block mt-3"
                  href="#top"
                >
                  Show more results
                </a>
              </Accordion>
            ) : (
              <>
                <Accordion className="accordion-second" defaultActiveKey="0">
                  <Accordion.Item eventKey="0" className="px-2">
                    <Accordion.Header>Filters</Accordion.Header>
                  </Accordion.Item>

                  <Accordion.Item eventKey="1" className="price_filter px-2">
                    <Accordion.Header>Price</Accordion.Header>
                    <Accordion.Body>
                      <div>
                        <span>₹200</span> - <span>₹7000</span>
                      </div>
                      <Slider
                        range
                        defaultValue={[0, 100]}
                        className="rangeSlider"
                      />
                    </Accordion.Body>
                  </Accordion.Item>

                  <Accordion.Item eventKey="2" className="duration_filter px-2">
                    <Accordion.Header>Duration</Accordion.Header>
                    <Accordion.Body>
                      <div className="d-flex justify-content-between">
                        <span>1 Hr</span> <span>60 Hr</span>
                      </div>
                      <Slider
                        range
                        defaultValue={[0, 100]}
                        className=" rangeSlider"
                      />
                    </Accordion.Body>
                  </Accordion.Item>

                  <Accordion.Item eventKey="3" className="stop_filter px-2">
                    <Accordion.Header>Stops</Accordion.Header>
                    <Accordion.Body>
                      <div className="d-flex justify-content-between align-items-center my-1">
                        <div className="d-flex align-items-center">
                          <Checkbox type="Checkbox" />
                          <span className="ms-2">Nonstop</span>
                        </div>
                        <span>₹3200</span>
                      </div>

                      <div className="d-flex justify-content-between align-items-center my-1">
                        <div className="d-flex align-items-center">
                          <Checkbox type="Checkbox" />
                          <span className="ms-2">1 Stop</span>
                        </div>
                        <span>₹2500</span>
                      </div>

                      <div className="d-flex justify-content-between align-items-center my-1">
                        <div className="d-flex align-items-center">
                          <Checkbox type="Checkbox" />
                          <span className="ms-2">2+ Stops</span>
                        </div>
                        <span>₹1800</span>
                      </div>
                    </Accordion.Body>
                  </Accordion.Item>

                  <Accordion.Item
                    eventKey="4"
                    className="departure_fillter px-2"
                  >
                    <Accordion.Header>Departure Time</Accordion.Header>
                    <Accordion.Body>
                      <div className="row">
                        <div
                          style={{ backgroundColor: "yellow" }}
                          className="col-6"
                          onClick={() =>
                            setTimeSlot({
                              ...timeSlot,
                              departureTimeStart: "00:00:00",
                              departureTimeEnd: "00:00:00",
                            })
                          }
                        >
                          <div className="time">
                            <div className="text-center">
                              <BsSunrise />
                            </div>
                            <div className="text-center">All Time</div>
                          </div>
                        </div>
                        <div
                          className="col-6"
                          onClick={() =>
                            setTimeSlot({
                              ...timeSlot,
                              departureTimeStart: "08:00:00",
                              departureTimeEnd: "14:00:00",
                            })
                          }
                        >
                          <div className="time">
                            <div className="text-center">
                              <BsSunrise />
                            </div>
                            <div className="text-center">Morning 8AM</div>
                          </div>
                        </div>
                        <div
                          className="col-6 mt-3"
                          onClick={() =>
                            setTimeSlot({
                              ...timeSlot,
                              departureTimeStart: "08:00:00",
                              departureTimeEnd: "20:00:00",
                            })
                          }
                        >
                          <div className="time">
                            <div className="text-center">
                              <BsSunrise />
                            </div>
                            <div className="text-center">Afternoon 2PM</div>
                          </div>
                        </div>
                        <div
                          className="col-6 mt-3"
                          onClick={() =>
                            setTimeSlot({
                              ...timeSlot,
                              departureTimeStart: "02:00:00",
                              departureTimeEnd: "20:00:00",
                            })
                          }
                        >
                          <div className="time">
                            <div className="text-center">
                              <BsSunrise />
                            </div>
                            <div className="text-center">Evening 8PM</div>
                          </div>
                        </div>
                      </div>
                    </Accordion.Body>
                  </Accordion.Item>
                  <a
                    class="showMoreBtn text-decoration-none d-block mt-3"
                    href="#top"
                  >
                    Show more results
                  </a>
                </Accordion>
              </>
            )}
          </div>
        </Offcanvas.Body>
      </Offcanvas>

      <div className="pt-4">
        <h2 className="findFlight_head ">
          {/* 320014 Air India Express to mumbai (Heydrabad to mumbai) */}
          {checkValidData(searchParams?.flyingFrom)} to{" "}
          {checkValidData(searchParams?.flyingTo)}
        </h2>
        <Row className="justify-content-end d-md-none">
          <Col xs={12} className="text-end">
            <Button
              className="bg-transparent flight-fliter pill border-0 d-flex gap-2"
              onClick={handleSecondShow}
              style={{ border: "1px solid #000" }}
            >
              <img src="assets\images\icn\filter-icon.png" /> Filter
            </Button>
          </Col>
        </Row>
        <table className="position-relative mt-4 one-way flight-dtl-tbl">
          <tr className="tbl_header d-none d-md-table-row">
            <th className="text-warning d-flex align-items-center">
              <span className="mx-2">Airlines</span>
            </th>
            <th>Departure</th>
            <th className="text-center">Duration</th>
            <th className="text-danger d-flex align-items-center">
              <span className="me-2">Arrival</span>
            </th>
            <th className="text-center">
              Price <FaArrowDown />{" "}
            </th>
          </tr>
          {flightsData?.onward?.map((item, index) => (
            <>
              <tr className="py-2" style={{ borderRadius: "8px" }}>
                <td className="ps-0 py-2">
                  <div className="position-relative line line-findFlight pb-2">
                    <div className="d-flex flex-column flex-md-row gap-1">
                      <div className="text-md-start text-center">
                        <img
                          // src="assets/images/airindiaX.svg.png"
                          src={`assets/AirlineLogo/${[item?.airlineCode]}.gif`}
                          className="img-fluid"
                          alt=""
                        />
                      </div>
                      <div className="text-md-start text-center">
                        <div className="fs-12">
                          {checkValidData(item?.airlineName)}
                        </div>
                        <div>
                          <small className="text-secondary">{`${checkValidData(
                            item?.airlineCode
                          )}-${checkValidData(item?.flightNumber)}`}</small>
                        </div>
                      </div>
                    </div>
                    <div
                      style={{ cursor: "pointer" }}
                      className="mt-3 text-primary"
                      onClick={() => {
                        setShow(
                          show === "" ? index : show === index ? "" : index
                        );
                        setData(getFlightSegments(item));
                      }}
                    >
                      {show === index ? "Hide" : "Flight"} details
                    </div>
                  </div>
                </td>
                <td className="fs-18 text-md-start text-center px-1">
                  {timeFormatter(
                    getFirstSegment(item)?.Origin?.DepTime,
                    "HH:mm"
                  )}
                </td>
                <td className="text-center">
                  <div>
                    <small className="text-secondary fs-14">
                      {timeCountFormatter(item?.duration)}
                    </small>
                  </div>
                  <div className="pln_icn">
                    <FaPlane />
                  </div>
                  <div>
                    <small className="text-secondary fs-14">
                      {getStopsLabel(item)}
                    </small>
                  </div>
                </td>
                <td className="fs-18 text-md-start text-center px-1">
                  {" "}
                  {timeFormatter(
                    getLastSegment(item)?.Destination?.ArrTime,
                    "HH:mm"
                  )}
                </td>
                <td className="text-center position-relative">
                  <div>
                    <b className="fs-20">{formatToINR(item?.totalFare)}</b>
                  </div>
                  <button
                    className="btn btn_uni text-white"
                    onClick={() => onBooking(item)}
                  >
                    Book Now
                  </button>
                  <span className="batch">
                    {Math.min(
                      ...getFlightSegments(item).map(
                        (segment) => Number(segment?.NoOfSeatAvailable) || 9
                      )
                    )}{" "}
                    seats left
                  </span>
                </td>
              </tr>

              {show === index && (
                <tr>
                  <td colSpan={5}>
                    <DetailsOne data={data} />
                  </td>
                </tr>
              )}
            </>
          ))}
        </table>

        {/* <Link to="#" className="showMoreBtn text-center d-block mt-3">
          Show more results
        </Link> */}
      </div>
    </>
  );
}

export default Flight;
