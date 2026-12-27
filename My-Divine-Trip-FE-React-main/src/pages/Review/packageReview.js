import CommanHeader from "../../components/Common/Header";
import React, { useEffect, useState } from "react";
import { IoAirplane } from "react-icons/io5";
import { MdEdit } from "react-icons/md";
import { LuBaggageClaim } from "react-icons/lu";
import { ImCross } from "react-icons/im";
import { CgArrowsExchangeAlt, CgProfile } from "react-icons/cg";
import { Checkbox, CommanFilter } from "../../components";
import { Form, Rate, Slider, Spin } from "antd";
import { BsSunrise } from "react-icons/bs";
import Flight from "../Packages/flight";
import { FlightReturn } from "..";
import { useLocation, useNavigate } from "react-router-dom";
import { Accordion } from "react-bootstrap";
import {
  checkURL,
  checkValidData,
  dayAndDateTimeFormatter,
  decodeQueryData,
  enterOnlyNumericValue,
  firstLetterCaps,
  formatToINR,
  layoverLabel,
  logger,
  modalNotification,
  timeCountFormatter,
  tripSummary,
} from "../../utils";
import {
  bookPackageService,
  createOrderService,
  getFireQuoteService,
  verifyOrderService,
} from "../../Services/index.services";
import { useSelector } from "react-redux";
import {
  getBookingData,
  getFlightBookingData,
  selectUserData,
} from "../../redux/AuthSlice/index.slice";
import moment from "moment";
import { travellerCount } from "../../utils";
import TravellersDetails from "./travellersDetails";
import { Grid } from "react-loader-spinner";
import { BiSolidShoppingBags } from "react-icons/bi";
import { IoIosSpeedometer } from "react-icons/io";
import config from "../../config";

const CAB_TYPE_LABELS = { sedan: "Sedan", suv: "SUV", tempo: "Tempo Traveller" };
const cabTypeLabel = (type) =>
  CAB_TYPE_LABELS[String(type || "").toLowerCase()] || "Car";

const ratingLabel = (rating) => {
  const value = Number(rating) || 0;
  if (value >= 5) return "Exceptional";
  if (value >= 4) return "Very Good";
  if (value >= 3) return "Good";
  return "Pleasant";
};

// TBO passenger types: 1 = adult, 2 = child, 3 = infant. The lead (index 0) is an adult.
const paxTypeOf = (traveller, index) => {
  if (index === 0) return 1;
  if (traveller?.travellerType === "child") return 2;
  if (traveller?.travellerType === "infants") return 3;
  return 1;
};

export default function PackageReview() {
  const navigate = useNavigate();
  const bookingData = useSelector(getBookingData);
  const flightData = useSelector(getFlightBookingData);
  const userData = useSelector(selectUserData);
  const location = useLocation();
  const params = location?.search ? decodeQueryData(location?.search) : "";
  const [tabName, setTabName] = useState();
  const [fireRuleData, setFireRuleData] = useState({
    onwordQuoteData: {},
    returnQuoteData: {},
  });
  const [loader, setLoader] = useState(false);
  const [trip, setTrip] = useState(1);
  const [pageLoading, setPageLoading] = useState(false);
  const [contactDetails, setContactDetails] = useState({
    Title: "",
    email: "",
    lastName: "",
    firstName: "",
    phoneNumber: "",
    gender: "",
    address: "",
    dob: "",
  });

  const [formData, setFormData] = useState({
    adults: Array.from(
      { length: params?.adult ? parseFloat(params?.adult) : 1 },
      () => ({
        Title: "",
        travellerType: "adult",
        bookingId: 1,
        firstName: "",
        lastName: "",
        gender: "",
        dob: "",
      })
    ),

    children: Array.from(
      { length: params?.child ? parseFloat(params?.child) : 1 },
      () => ({
        Title: "",
        bookingId: 1,
        travellerType: "child",
        firstName: "",
        lastName: "",
        gender: "",
        dob: "",
      })
    ),
    infants: Array.from(
      { length: params?.infants ? parseFloat(params?.infants) : 1 },
      () => ({
        Title: "",
        bookingId: 1,
        travellerType: "infants",
        firstName: "",
        lastName: "",
        gender: "",
        dob: "",
      })
    ),
  });

  // flightData.total (from the package page) already includes the selected flights.
  const totalFire = () => {
    const results = parseFloat(flightData?.total);
    return results > 0 ? formatToINR(results) : "";
  };

  const getFareQuote = async () => {
    try {
      setLoader(true);
      let paylaod = {
        traceId: flightData?.selectFlight?.flightFrom?.traceId,
        resultIndex: flightData?.selectFlight?.flightFrom?.ResultIndex,
      };
      let returnFlightPayload = {
        traceId: flightData?.selectFlight?.flightTo?.traceId,
        resultIndex: flightData?.selectFlight?.flightTo?.ResultIndex,
      };
      const fireQuoteResponse = await getFireQuoteService(paylaod);
      const returnQuoteResponse = await getFireQuoteService(
        (paylaod = returnFlightPayload)
      );
      Promise.all([fireQuoteResponse, returnQuoteResponse]).then((results) => {
        setFireRuleData({
          ...fireRuleData,
          onwordQuoteData: results[0]?.data?.quote?.Results?.FareBreakdown,
          returnQuoteData: results[1]?.data?.quote?.Results?.FareBreakdown,
        });
        setLoader(false);
      });
    } catch (error) {
      logger(error);
      setLoader(false);
    }
  };

  const handleSubmit = async (paymentId) => {
    try {
      setPageLoading(true);
      const combined = [
        contactDetails,
        // The contact person is the lead adult, so the form holds one adult less.
        ...formData?.adults
          ?.slice(0, Math.max(0, (parseFloat(params?.adult) || 1) - 1))
          .map((person) => ({ ...person })),
        ...formData.children
          .slice(0, parseFloat(params?.child) || 0)
          .map((person) => ({ ...person })),
        ...formData.infants
          .slice(0, parseFloat(params?.infants) || 0)
          .map((person) => ({ ...person })),
      ];

      const finalArr = combined?.map((item, index) => {
        if (index === 0) {
          let obj = {
            Email: item?.email || "",
            Title: item?.Title || "Mr",
            FirstName: item?.firstName || "",
            LastName: item?.lastName || "",
            ContactNo: item?.phoneNumber || "",
            PaxType: paxTypeOf(item, index),
            DateOfBirth: item?.dob || "",
            Gender: item?.gender || "",
            AddressLine1: item?.address || "",
            City: "",
            CountryCode: "IN",
            CountryName: "India",
            Nationality: "IN",
            IsLeadPax: true,
          };
          return obj;
        } else {
          let obj = {
            Email: item?.email || "",
            Title: item?.Title || "Mr",
            FirstName: item?.firstName || "",
            LastName: item?.lastName || "",
            ContactNo: item?.phoneNumber || "",
            PaxType: paxTypeOf(item, index),
            DateOfBirth: `${item?.dob}T00:00:00` || "",
            Gender: item?.gender || "",
            AddressLine1: item?.address || "Indore",
            City: "indore",
            CountryCode: "IN",
            CountryName: "India",
            Nationality: "IN",
            IsLeadPax: false,
          };
          return obj;
        }
      });
      let payload = {};

      payload = {
        flightBookingPayload:
          params?.flightType !== "3"
            ? {
                isLcc: flightData?.selectFlight?.flightFrom?.isLCC,
                TraceId: flightData?.selectFlight?.flightFrom?.traceId,
                ResultIndex: flightData?.selectFlight?.flightFrom?.ResultIndex,
                FareBreakdown: fireRuleData?.onwordQuoteData?.map((item) => {
                  return {
                    PassengerType: item?.PassengerType,
                    PassengerCount: item?.PassengerCount,
                    BaseFare: item?.BaseFare,
                    Tax: item?.Tax,
                  };
                }),
              }
            : "",
        returnFlightBookingPayload:
          params?.flightType !== "3"
            ? {
                isLcc: flightData?.selectFlight?.flightTo?.isLCC,
                TraceId: flightData?.selectFlight?.flightTo?.traceId,
                ResultIndex: flightData?.selectFlight?.flightTo?.ResultIndex,
                FareBreakdown: fireRuleData?.returnQuoteData?.map((item) => {
                  return {
                    PassengerType: item?.PassengerType,
                    PassengerCount: item?.PassengerCount,
                    BaseFare: item?.BaseFare,
                    Tax: item?.Tax,
                  };
                }),
              }
            : "",
        paymentId: paymentId,
        hotelIds: (flightData?.stay || [])
          .map((item) => item?.data?.id)
          .filter(Boolean),
        cabIds: [flightData?.cab?.id],
        packageId: flightData?.packageId,
        totalAmount: parseFloat(flightData?.total),
        adult: parseFloat(params?.adult),
        child: parseFloat(params?.child),
        infant: parseFloat(params?.infants),
        startDate: moment(flightData?.startDate, ["DD-MM-YYYY", "YYYY-MM-DD"]).format("YYYY-MM-DD"),
        endDate: moment(flightData?.endDate, ["DD-MM-YYYY", "YYYY-MM-DD"]).format("YYYY-MM-DD"),
        passengersDetials: finalArr,
      };

      if (params?.flightType === "3") {
        delete payload.flightBookingPayload;
        delete payload.returnFlightBookingPayload;
      }

      const response = await bookPackageService(payload);

      if (response?.status === 201) {
        modalNotification({
          type: "success",
          message: "Package booking successfully",
        });
        navigate("/");
      } else {
        modalNotification({
          type: "error",
          message: response?.data?.message,
        });
      }
    } catch (error) {
      logger(error);
    }
    setPageLoading(false);
  };

  const paymentGetWay = async function () {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!contactDetails?.firstName) {
      modalNotification({
        type: "error",
        message: "First name is required",
      });
      return;
    } else if (!contactDetails?.lastName) {
      modalNotification({
        type: "error",
        message: "Last name is required",
      });
      return;
    } else if (!contactDetails?.gender) {
      modalNotification({
        type: "error",
        message: "Gender is required",
      });
      return;
    } else if (!contactDetails?.dob) {
      modalNotification({
        type: "error",
        message: "Date of birth is required",
      });
      return;
    } else if (!contactDetails?.phoneNumber) {
      modalNotification({
        type: "error",
        message: "Phone number is required",
      });
      return;
    } else if (!contactDetails?.email) {
      modalNotification({
        type: "error",
        message: "Email is required",
      });
      return;
    } else if (
      contactDetails?.email &&
      !emailRegex.test(contactDetails?.email)
    ) {
      modalNotification({
        type: "error",
        message: "Please enter valid email",
      });
      return;
    }

    setPageLoading(true);
    let payload = {
      amount: 1, // 500 Rupees
      currency: "INR",
    };
    let orderResponse;
    try {
      orderResponse = await createOrderService(payload);
    } catch (error) {
      logger(error);
    }
    if (orderResponse?.data?.order?.id) {
      var options = {
        key: config?.RAZORPAY_KEY,
        amount: orderResponse?.data?.order?.amount,
        currency: orderResponse?.data?.order?.currency,
        // name: "Your Company Name",
        // description: "Test Transaction",
        order_id: orderResponse?.data?.order?.id,
        handler: async function (response) {
          // console.log("response", response);
          let payload = {
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature,
          };
          const verifyResponse = await verifyOrderService(payload);
          if (verifyResponse?.data?.success) {
            // modalNotification({
            //   type: "success",
            //   message: verifyResponse?.data?.message,
            // });
            // navigate("/");
            setPageLoading(true);
            handleSubmit(response.razorpay_payment_id);
          }
        },
        prefill: {
          name: userData?.user?.name,
          email: userData?.user?.email,
          contact: "",
        },
        modal: {
          ondismiss: () => setPageLoading(false),
        },
      };
      if (orderResponse?.data?.order?.demo) {
        // Demo mode: the backend simulates the payment, so skip the Razorpay window.
        modalNotification({
          type: "info",
          message: "Demo mode: payment simulated, no money is charged.",
        });
        await options.handler({
          razorpay_payment_id: `demo_pay_${Date.now()}`,
          razorpay_order_id: orderResponse.data.order.id,
          razorpay_signature: "demo",
        });
        return;
      }
      var rzp1 = new window.Razorpay(options);
      rzp1.open();
    } else {
      setPageLoading(false);
      modalNotification({
        type: "error",
        message: "Could not start the payment. Please try again.",
      });
    }
  };

  useEffect(() => {
    if (params?.flightType !== "3") {
      getFareQuote();
    }
  }, []);

  return (
    <>
      {pageLoading && (
        <div className="loader-container">
          <div className="loader"></div>
        </div>
      )}
      {loader ? (
        <div className="loaderBox">
          <Grid
            visible={true}
            height="80"
            width="80"
            color="#F7CC42"
            ariaLabel="grid-loading"
            radius="12.5"
            wrapperStyle={{}}
            wrapperClass="grid-wrapper"
          />
        </div>
      ) : (
        <>
        <CommanHeader />
        <div className="bookingReview">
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
                  <div className="review">
                    <div className="mt-3">
                      <h5 className="mainHeading">
                        Review Your Package Details
                      </h5>
                      <p className="headingContent">
                        {flightData?.packageName ||
                          `${checkValidData(flightData?.flyingFrom)} to ${checkValidData(
                            flightData?.flyingTo
                          )} package`}
                      </p>
                    </div>

                    <div className="row d-flex">
                      <div className="col-lg-9">
                        {params?.flightType !== "3" && (
                          <>
                            <div className="flight_dtl_header rounded-0">
                              <h6 className="subHeading">Flight Details</h6>

                              <div
                                className="chng_fligt"
                                style={{ cursor: "pointer" }}
                                onClick={() =>
                                  navigate(flightData?.prevPagePath)
                                }
                              >
                                <span>
                                  <MdEdit />
                                </span>
                                <span className="subHeading">
                                  {" "}
                                  Change Flight
                                </span>
                              </div>
                            </div>
                            <div className="tab-content my-3 p-4">
                              {flightData?.selectFlight?.flightFrom?.segments
                                ?.length > 0 &&
                                flightData?.selectFlight?.flightFrom?.segments?.map(
                                  (item, index) => (
                                    <>
                                      <div className="row py-3">
                                        <div className="col-md-2">
                                          <button className="btn btn_uni text-white py-1">
                                            <span className="subHeading">
                                              Depart
                                            </span>
                                          </button>
                                        </div>

                                        <div className="col-6">
                                          <span className="fs-15 font400Class">
                                            {checkValidData(
                                              item?.Origin?.Airport?.CityName
                                            )}{" "}
                                            -{" "}
                                            {checkValidData(
                                              item?.Destination?.Airport
                                                ?.CityName
                                            )}{" "}
                                            (
                                            {timeCountFormatter(item?.Duration)}
                                            )
                                          </span>
                                        </div>

                                        <div className="col-4 text-end">
                                          <span className="fs-12  font400Class fireColor ">
                                            Fare Type:
                                          </span>{" "}
                                          <b className="fs-15 font400Class">
                                            {" "}
                                            {checkValidData(
                                              item?.FareClassification?.Type
                                            )}
                                          </b>
                                        </div>
                                      </div>
                                      <div className="row">
                                        <div className="col-md-2">
                                          <div className="d-flex align-items-center">
                                            <div className="pe-2">
                                              <img
                                                // src="assets/images/AI.svg.png"
                                                src={`assets/AirlineLogo/${[
                                                  item?.Airline?.AirlineCode,
                                                ]}.gif`}
                                                width={40}
                                                alt=""
                                              />
                                            </div>
                                            <div>
                                              <div className="fs-15 font400Class">
                                                {checkValidData(
                                                  item?.Airline?.AirlineName
                                                )}
                                              </div>
                                              <div className="fs-14 font400Class">
                                                {checkValidData(
                                                  item?.Airline?.AirlineCode
                                                )}
                                                -{" "}
                                                {checkValidData(
                                                  item?.Airline?.FlightNumber
                                                )}
                                              </div>
                                            </div>
                                          </div>
                                        </div>

                                        <div className="col-md-10">
                                          <div className="d-flex justify-content-around">
                                            <div>
                                              <b className="fs-18 d-block font500Class">
                                                {dayAndDateTimeFormatter(
                                                  item?.Origin?.DepTime
                                                )}
                                              </b>
                                              <span className="fs-16 d-block font400Class">
                                                {dayAndDateTimeFormatter(
                                                  item?.Origin?.DepTime,
                                                  "date"
                                                )}
                                              </span>
                                              <small className="fs-14 d-block font400Class locationTextColor">
                                                {checkValidData(
                                                  item?.Origin?.Airport
                                                    ?.CityName
                                                )}
                                              </small>
                                              <small className="fs-14 text-secondry d-block font400Class">
                                                {checkValidData(
                                                  item?.Origin?.Airport
                                                    ?.AirportName
                                                )}
                                              </small>
                                            </div>

                                            <div className="position-relative d-flex align-items-center w-25">
                                              <hr className="dashedLine px-2 w-100" />
                                              <span
                                                className="position-absolute"
                                                style={{
                                                  color: "#FFB800",
                                                  top: "37%",
                                                  left: "40%",
                                                }}
                                              >
                                                <IoAirplane className="fs-18 mt-1" />
                                              </span>
                                            </div>

                                            <div className="text-end">
                                              <div>
                                                <b className="fs-18 d-block font500Class">
                                                  {dayAndDateTimeFormatter(
                                                    item?.Destination?.ArrTime
                                                  )}
                                                </b>
                                                <span className="fs-16 d-block">
                                                  {dayAndDateTimeFormatter(
                                                    item?.Destination?.ArrTime,
                                                    "date"
                                                  )}
                                                </span>
                                                <small className="fs-14 d-block font400Class locationTextColor">
                                                  {checkValidData(
                                                    item?.Destination?.Airport
                                                      ?.CityName
                                                  )}
                                                </small>
                                                <small className="fs-14 text-secondry d-block font400Class">
                                                  {checkValidData(
                                                    item?.Destination?.Airport
                                                      ?.AirportName
                                                  )}
                                                </small>
                                                <small className="fs-13 text-secondry d-block font400Class">
                                                  Terminal:{" "}
                                                  {checkValidData(
                                                    item?.Destination?.Airport
                                                      ?.Terminal
                                                  )}
                                                </small>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      </div>

                                      {index !==
                                        flightData?.selectFlight?.flightFrom
                                          ?.segments?.length -
                                          1 && (
                                        <div className="d-flex mt-2 mb-2">
                                          <hr className=" px-2 w-25" />
                                          <span className="longLayover">
                                            {" "}
                                            <img
                                              src="assets/images/sheet.png"
                                              width={30}
                                              alt=""
                                            />{" "}
                                            Layover{" "}
{layoverLabel(item, flightData?.selectFlight?.flightFrom?.segments?.[index + 1])}
                                          </span>
                                          <hr className=" px-2 w-25" />
                                        </div>
                                      )}
                                    </>
                                  )
                                )}
                              <hr className="my-2" />
                              <div className="row py-2">
                                <div className="col-md-4 text-center btn_review">
                                  <div>
                                    <span className="fs-5 pe-1">
                                      <LuBaggageClaim />
                                    </span>
                                    <span className="fs-11 font400Class">
                                      Checked Baggage
                                    </span>
                                  </div>
                                  <small className="text-secondry fs-13 font400Class">
                                    {flightData?.selectFlight?.flightFrom?.segments?.[0]?.Baggage ||
"As per airline"}
                                  </small>
                                </div>
                                <div className="col-md-4 text-center btn_review">
                                  <div>
                                    <span className="pe-1">
                                      <ImCross />
                                    </span>
                                    <span className="fs-11 font400Class">
                                      Cancellation Fee
                                    </span>
                                  </div>
                                  <small className="text-secondry fs-13 font400Class">
                                    As per airline rules
                                  </small>
                                </div>
                                <div className="col-md-4 text-center btn_review">
                                  <div>
                                    <span className="fs-5 pe-1">
                                      <CgArrowsExchangeAlt />
                                    </span>
                                    <span className="fs-11 font400Class">
                                      Change Fee
                                    </span>
                                  </div>
                                  <small className="text-secondry fs-13 font400Class">
                                    As per airline rules
                                  </small>
                                </div>
                              </div>
                            </div>

                            {flightData?.selectFlight?.flightTo !== "" && (
                              <div className="tab-content my-3 p-4">
                                {flightData?.selectFlight?.flightTo?.segments
                                  ?.length > 0 &&
                                  flightData?.selectFlight?.flightTo?.segments?.map(
                                    (item, index) => (
                                      <>
                                        <div className="row py-3">
                                          <div className="col-md-2">
                                            <button className="btn btn_uni text-white py-1">
                                              <span className="subHeading">
                                                Return
                                              </span>
                                            </button>
                                          </div>

                                          <div className="col-6">
                                            <span className="fs-15 font400Class">
                                              {checkValidData(
                                                item?.Origin?.Airport?.CityName
                                              )}{" "}
                                              -{" "}
                                              {checkValidData(
                                                item?.Destination?.Airport
                                                  ?.CityName
                                              )}{" "}
                                              (
                                              {timeCountFormatter(
                                                item?.Duration
                                              )}
                                              )
                                            </span>
                                          </div>

                                          <div className="col-4 text-end">
                                            <span className="fs-12  font400Class fireColor ">
                                              Fare Type:
                                            </span>{" "}
                                            <b className="fs-15 font400Class">
                                              {" "}
                                              {checkValidData(
                                                item?.FareClassification?.Type
                                              )}
                                            </b>
                                          </div>
                                        </div>
                                        <div className="row">
                                          <div className="col-md-2">
                                            <div className="d-flex align-items-center">
                                              <div className="pe-2">
                                                <img
                                                  // src="assets/images/AI.svg.png"
                                                  src={`assets/AirlineLogo/${[
                                                    item?.Airline?.AirlineCode,
                                                  ]}.gif`}
                                                  width={40}
                                                  alt=""
                                                />
                                              </div>
                                              <div>
                                                <div className="fs-15 font400Class">
                                                  {checkValidData(
                                                    item?.Airline?.AirlineName
                                                  )}
                                                </div>
                                                <div className="fs-14 font400Class">
                                                  {checkValidData(
                                                    item?.Airline?.AirlineCode
                                                  )}
                                                  -{" "}
                                                  {checkValidData(
                                                    item?.Airline?.FlightNumber
                                                  )}
                                                </div>
                                              </div>
                                            </div>
                                          </div>

                                          <div className="col-md-10">
                                            <div className="d-flex justify-content-around">
                                              <div>
                                                <b className="fs-18 d-block font500Class">
                                                  {dayAndDateTimeFormatter(
                                                    item?.Origin?.DepTime
                                                  )}
                                                </b>
                                                <span className="fs-16 d-block font400Class">
                                                  {dayAndDateTimeFormatter(
                                                    item?.Origin?.DepTime,
                                                    "date"
                                                  )}
                                                </span>
                                                <small className="fs-14 d-block font400Class locationTextColor">
                                                  {checkValidData(
                                                    item?.Origin?.Airport
                                                      ?.CityName
                                                  )}
                                                </small>
                                                <small className="fs-14 text-secondry d-block font400Class">
                                                  {checkValidData(
                                                    item?.Origin?.Airport
                                                      ?.AirportName
                                                  )}
                                                </small>
                                              </div>

                                              <div className="position-relative d-flex align-items-center w-25">
                                                <hr className="dashedLine px-2 w-100" />
                                                <span
                                                  className="position-absolute"
                                                  style={{
                                                    color: "#FFB800",
                                                    top: "37%",
                                                    left: "40%",
                                                  }}
                                                >
                                                  {/* <IoAirplane className="fs-18 mt-1" /> */}
                                                  <img
                                                    src="assets/images/airplane.jpg"
                                                    alt=""
                                                  />
                                                </span>
                                              </div>

                                              <div className="text-end">
                                                <div>
                                                  <b className="fs-18 d-block font500Class">
                                                    {dayAndDateTimeFormatter(
                                                      item?.Destination?.ArrTime
                                                    )}
                                                  </b>
                                                  <span className="fs-16 d-block">
                                                    {dayAndDateTimeFormatter(
                                                      item?.Destination
                                                        ?.ArrTime,
                                                      "date"
                                                    )}
                                                  </span>
                                                  <small className="fs-14 d-block font400Class locationTextColor">
                                                    {checkValidData(
                                                      item?.Destination?.Airport
                                                        ?.CityName
                                                    )}
                                                  </small>
                                                  <small className="fs-14 text-secondry d-block font400Class">
                                                    {checkValidData(
                                                      item?.Destination?.Airport
                                                        ?.AirportName
                                                    )}
                                                  </small>
                                                  <small className="fs-13 text-secondry d-block font400Class">
                                                    Terminal:{" "}
                                                    {checkValidData(
                                                      item?.Destination?.Airport
                                                        ?.Terminal
                                                    )}
                                                  </small>
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        </div>

                                        {index !==
                                          flightData?.selectFlight?.flightTo
                                            ?.segments?.length -
                                            1 && (
                                          <div className="d-flex mt-2 mb-2">
                                            <hr className=" px-2 w-25" />
                                            <span className="longLayover">
                                              {" "}
                                              <img
                                                src="assets/images/sheet.png"
                                                width={30}
                                                alt=""
                                              />{" "}
                                              Layover{" "}
{layoverLabel(item, flightData?.selectFlight?.flightTo?.segments?.[index + 1])}
                                            </span>
                                            <hr className=" px-2 w-25" />
                                          </div>
                                        )}
                                      </>
                                    )
                                  )}
                                <hr className="my-2" />
                                <div className="row py-2">
                                  <div className="col-md-4 text-center btn_review">
                                    <div>
                                      <span className="fs-5 pe-1">
                                        <LuBaggageClaim />
                                      </span>
                                      <span className="fs-11 font400Class">
                                        Checked Baggage
                                      </span>
                                    </div>
                                    <small className="text-secondry fs-13 font400Class">
                                      {flightData?.selectFlight?.flightTo?.segments?.[0]?.Baggage ||
"As per airline"}
                                    </small>
                                  </div>
                                  <div className="col-md-4 text-center btn_review">
                                    <div>
                                      <span className="pe-1">
                                        <ImCross />
                                      </span>
                                      <span className="fs-11 font400Class">
                                        Cancellation Fee
                                      </span>
                                    </div>
                                    <small className="text-secondry fs-13 font400Class">
                                      As per airline rules
                                    </small>
                                  </div>
                                  <div className="col-md-4 text-center btn_review">
                                    <div>
                                      <span className="fs-5 pe-1">
                                        <CgArrowsExchangeAlt />
                                      </span>
                                      <span className="fs-11 font400Class">
                                        Change Fee
                                      </span>
                                    </div>
                                    <small className="text-secondry fs-13 font400Class">
                                      As per airline rules
                                    </small>
                                  </div>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                        {/* ====================================================== */}
                        <div className="flight_dtl_header">
                          <h6 className="subHeading">Cab & Hotel Details</h6>
                        </div>
                        <div className="pt-3">
                          <div className="row">
                            <div className="hotel_cab">
                              <div className="row d-flex">
                                {(flightData?.stay || flightData?.hotel)?.map((item) => (
                                  <div className="col-md-6 mb-3">
                                    <div className="hc_card">
                                      <img
                                        className="img-fluid"
                                        src={
                                          checkURL(item?.data?.images)
                                            ? item?.data?.images
                                            : "assets/images/noProducts.jpg"
                                        }
                                        alt=""
                                      />
                                      <div className="content mt-2 p-2">
                                        <div className="mb-2 cardHeading d-flex align-items-center justify-content-between">
                                          <p className="w-100 mb-0">
                                            {item?.data?.name}
                                            {item?.city && (
                                              <small className="d-block subContent">
                                                {item?.city}
                                              </small>
                                            )}
                                          </p>
                                          <div className="your-review w-100">
                                            <Rate
                                              allowHalf
                                              value={item?.data?.rating}
                                              disabled
                                            />
                                          </div>
                                        </div>
                                        <p className="subContent mb-0">
                                          {item?.data?.roomType}
                                        </p>
                                        <div className="d-flex align-items-center justify-content-between">
                                          <div className="d-flex align-items-center gap-2">
                                            <div className="exceptional">
                                              {ratingLabel(
                                                item?.data?.trip_advisor_rating ||
                                                  item?.data?.rating
                                              )}
                                            </div>
                                            <p className="m-0 subContent">
                                              {item?.data?.trip_advisor_reviews ||
                                                `${item?.data?.rating || 0} reviews`}
                                            </p>
                                          </div>

                                          <div>
                                            <h6 className="priceHotel fs-22">
                                              {Number(item?.allocations?.upgradeCost) > 0
                                                ? `+ ${formatToINR(item?.allocations?.upgradeCost)}`
                                                : "Included"}
                                            </h6>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                                <div className="col-md-6 mb-3">
                                  <div className="hc_card">
                                    <img
                                      className="img-fluid"
                                      src={
                                        checkURL(flightData?.cab?.image || flightData?.cab?.images)
                                          ? flightData?.cab?.image || flightData?.cab?.images
                                          : "assets/images/noProducts.jpg"
                                      }
                                      alt="car"
                                    />
                                    <div className="content  py-3 p-2 mt-1">
                                      <div className="d-flex align-items-center justify-content-between">
                                        <div className="d-flex">
                                          <span className=" cabSubContent">
                                            {cabTypeLabel(flightData?.cab?.type)}
                                          </span>{" "}
                                          <span class="dot   mt-2"></span>
                                          <span className="cabSubContent m-0 mx-2 ms-3">
                                            AC
                                          </span>
                                          <span class="dot   m-0 mx-2 mt-2"></span>
                                          <span className="m-0 cabSubContent">
                                            {flightData?.cab?.seats} Seats
                                          </span>
                                        </div>

                                        <div>
                                          <h6 className="priceHotel fs-22">
                                            {formatToINR(
                                              flightData?.cab?.price
                                            )}
                                            /day
                                          </h6>
                                        </div>
                                      </div>
                                      <div className="d-flex align-items-baseline mt-2">
                                        <h6 className="m-0 fs-18">
                                          {flightData?.cab?.name}
                                        </h6>
                                        <p className="mx-2"></p>
                                      </div>
                                      <div className="d-flex align-items-center fs-small">
                                        <div className="fs-14">
                                          <span>
                                            <CgProfile />
                                          </span>
                                          <span className="ms-2 fs-14">
                                            {flightData?.cab?.seats}
                                          </span>
                                        </div>
                                        <div className="mx-2 fs-14">
                                          <span>
                                            <BiSolidShoppingBags />
                                          </span>
                                          <span className="ms-2 fs-14">1</span>
                                        </div>
                                        <div className="mx-2 fs-14">
                                          <span>
                                            <IoIosSpeedometer />
                                          </span>
                                          <span className="ms-2 fs-14">
                                            <b>Driver, fuel &amp; tolls included</b>
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div>
                          <div className="flight_dtl_header my-3">
                            <h6 className="subHeading">Contact Details</h6>
                          </div>

                          <div className="contact_dtl">
                            <Form>
                              <div className="row">
                                <div className="col-md-2 mt-3 mt-md-0 ">
                                  <label className="fld_label">Title</label>
<select
                                    className="fs-14"
                                    onChange={(e) =>
                                      setContactDetails({
                                        ...contactDetails,
                                        Title: e?.target?.value,
                                      })
                                    }
                                  >
                                    <option value="Mr ">Mr.</option>
                                    <option value="Miss">Miss</option>
                                  </select>
                                </div>
                                <div className="col-md-4 mt-3 mt-md-0 fs-14">
                                  <label className="fld_label">First name</label>
<input
                                    type="text"
                                    placeholder="Enter First Name"
                                    value={contactDetails?.firstName}
                                    onChange={(event) =>
                                      setContactDetails({
                                        ...contactDetails,
                                        firstName: event?.target?.value,
                                      })
                                    }
                                  />
                                </div>
                                <div className="col-md-4 mt-3 mt-md-0 fs-14">
                                  <label className="fld_label">Last name</label>
<input
                                    type="text"
                                    placeholder="Enter Last Name"
                                    value={contactDetails?.lastName}
                                    onChange={(event) =>
                                      setContactDetails({
                                        ...contactDetails,
                                        lastName: event?.target?.value,
                                      })
                                    }
                                  />
                                </div>
                                <div className="col-md-2 mt-3 mt-md-0 ">
                                  <label className="fld_label">Gender</label>
<select
                                    name="gender"
                                    id="gender"
                                    className="fs-14"
                                    onChange={(event) =>
                                      setContactDetails({
                                        ...contactDetails,
                                        gender: event?.target?.value,
                                      })
                                    }
                                  >
                                    <option value="">Gender</option>
                                    <option value="1">Male</option>
                                    <option value="2">Female</option>
                                    <option value="3">Other</option>
                                  </select>
                                </div>

                                <div className="col-6 mt-3 fs-14">
                                  <label className="fld_label">Date of birth</label>
<input
                                    type="date"
                                    value={contactDetails?.dob}
                                    onChange={(e) =>
                                      setContactDetails({
                                        ...contactDetails,
                                        dob: e.target.value,
                                      })
                                    }
                                    required
                                  />
                                </div>
                                <div className="col-6 mt-3 fs-14">
                                  <label className="fld_label">Phone number</label>
<input
                                    type="text"
                                    placeholder="Enter Phone Number"
                                    value={contactDetails?.phoneNumber}
                                    onKeyPress={(e) => enterOnlyNumericValue(e)}
                                    onChange={(event) => {
                                      if (event?.target?.value?.length === 11) {
                                        event.preventDefault();
                                      } else {
                                        setContactDetails({
                                          ...contactDetails,
                                          phoneNumber: event?.target?.value,
                                        });
                                      }
                                    }}
                                  />
                                </div>
                                <div className="col-12 mt-3 fs-14">
                                  <label className="fld_label">Email</label>
<input
                                    type="email"
                                    placeholder="Enter Email"
                                    value={contactDetails?.email}
                                    onChange={(event) =>
                                      setContactDetails({
                                        ...contactDetails,
                                        email: event?.target?.value,
                                      })
                                    }
                                  />
                                </div>
                                <div className="col-12 mt-3 fs-14">
                                  <label className="fld_label">Address</label>
<input
                                    type="text"
                                    placeholder="Enter your address"
                                    value={contactDetails?.address}
                                    onChange={(event) =>
                                      setContactDetails({
                                        ...contactDetails,
                                        address: event?.target?.value,
                                      })
                                    }
                                  />
                                </div>
                                {/* <div
                                className="text-center mt-3 "
                                onClick={() => addDetails()}
                              >
                                <button
                                  className="btn btn_uni2 btnText"
                                  htmlType="submit"
                                  type="submit"
                                >
                                  Change
                                </button>
                              </div> */}
                              </div>
                            </Form>
                          </div>
                        </div>
                        <div>
                          {travellerCount(params) > 1 && (
                          <div className="flight_dtl_header my-3">
                            <h6 className="subHeading">Travellers Details</h6>
                          </div>
                          )}

                          <div className="contact_dtl">
                            <TravellersDetails
                              setFormData={setFormData}
                              formData={formData}
                              params={params}
                              handleSubmit={handleSubmit}
                            />
                          </div>
                        </div>
                        <div className="flight_dtl_header my-3">
                          <h6 className="subHeading">Good to Know</h6>
                        </div>
                        <div className="my-2 fs-16">
                          <ul>
                            <li>Traditional attire is mandatory for darshan at Tirumala for all travellers.</li>
                            <li>Carry the original photo ID used for booking; it is checked at the darshan entry.</li>
                            <li>Your darshan slot and hotel details are shared on email 48 hours before travel.</li>
                            <li>Mobile phones, cameras and footwear are not allowed inside the temple premises.</li>
                          </ul>
                        </div>
                      </div>

                      <div className="col-lg-3">
                        <div className="rv_box rv_summary">
                          {checkURL(flightData?.packageImage) && (
                            <img src={flightData?.packageImage} alt="" />
                          )}
                          <h6>{flightData?.packageName || "Your package"}</h6>
                          <dl>
                            {flightData?.day > 0 && (
                              <div>
                                <dt>Duration</dt>
                                <dd>
                                  {flightData?.night}N / {flightData?.day}D
                                </dd>
                              </div>
                            )}
                            {flightData?.startDate && (
                              <div>
                                <dt>Dates</dt>
                                <dd>
                                  {moment(
                                    flightData?.startDate,
                                    "DD-MM-YYYY"
                                  ).format("DD MMM")}{" "}
                                  –{" "}
                                  {moment(
                                    flightData?.endDate,
                                    "DD-MM-YYYY"
                                  ).format("DD MMM YYYY")}
                                </dd>
                              </div>
                            )}
                            <div>
                              <dt>Travellers</dt>
                              <dd>
                                {tripSummary({
                                  adult: params?.adult,
                                  child: params?.child,
                                  infants: params?.infants,
                                }).replace(/ \| /g, ", ")}
                              </dd>
                            </div>
                            <div>
                              <dt>Flights</dt>
                              <dd>
                                {params?.flightType !== "3"
                                  ? "Included"
                                  : "Not included"}
                              </dd>
                            </div>
                          </dl>
                          <div className="rv_total">
                            <span>Total price</span>
                            <b>{totalFire()}</b>
                          </div>
                          <button
                            type="button"
                            className="btn btn_uni2 btnText w-100"
                            onClick={paymentGetWay}
                          >
                            Continue to Payment
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* ================================================================== */}
                </div>
                <div
                  className="tab-pane fade"
                  id="profile-tab-pane"
                  role="tabpanel"
                  aria-labelledby="profile-tab"
                  tabindex="0"
                >
                  <div class="tab-content mt-4" id="myTabContent">
                    <CommanFilter
                      setTrip={setTrip}
                      search
                      packageFilter={tabName === "package"}
                    />
                  </div>
                  <div className="row">
                    <div className="col-lg-3">
                      <Accordion
                        className="accordion-second px-2"
                        defaultActiveKey="0"
                      >
                        <Accordion.Item eventKey="0">
                          <Accordion.Header>Filters</Accordion.Header>
                        </Accordion.Item>

                        <Accordion.Item
                          eventKey="1"
                          className="price_filter px-2"
                        >
                          <Accordion.Header>Price</Accordion.Header>
                          <Accordion.Body>
                            <div>
                              <span>₹200</span> - <span>₹7000</span>
                            </div>
                            <Slider
                              range
                              defaultValue={[0, 100]}
                              className=" rangeSlider"
                            />
                          </Accordion.Body>
                        </Accordion.Item>

                        <Accordion.Item
                          eventKey="2"
                          className="duration_filter px-2"
                        >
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

                        <Accordion.Item
                          eventKey="3"
                          className="stop_filter px-2"
                        >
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
                              <div className="col-6">
                                <div className="time">
                                  <div className="text-center">
                                    <BsSunrise />
                                  </div>
                                  <div className="text-center">Before 6 AM</div>
                                </div>
                              </div>
                              <div className="col-6">
                                <div className="time">
                                  <div className="text-center">
                                    <BsSunrise />
                                  </div>
                                  <div className="text-center">Before 6 AM</div>
                                </div>
                              </div>
                              <div className="col-6 mt-3">
                                <div className="time">
                                  <div className="text-center">
                                    <BsSunrise />
                                  </div>
                                  <div className="text-center">Before 6 AM</div>
                                </div>
                              </div>
                              <div className="col-6 mt-3">
                                <div className="time">
                                  <div className="text-center">
                                    <BsSunrise />
                                  </div>
                                  <div className="text-center">Before 6 AM</div>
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
                    </div>
                    <div className="col-lg-9">
                      {trip === 1 ? <Flight /> : <FlightReturn />}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        </>
      )}
    </>
  );
}
