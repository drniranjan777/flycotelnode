import React, { useEffect, useState } from "react";
import { IoAirplane } from "react-icons/io5";
import { MdEdit } from "react-icons/md";
import { LuBaggageClaim } from "react-icons/lu";
import { ImCross } from "react-icons/im";
import { CgArrowsExchangeAlt } from "react-icons/cg";
import { FaCheck } from "react-icons/fa6";
import { FiMinus } from "react-icons/fi";
import { Checkbox, CommanFilter } from "../../components";
import { Form, Radio, Slider, Spin } from "antd";
import { BsSunrise } from "react-icons/bs";
import Flight from "../Packages/flight";
import { FlightReturn } from "..";
import { useLocation, useNavigate } from "react-router-dom";
import { Accordion } from "react-bootstrap";
import {
  checkValidData,
  dayAndDateTimeFormatter,
  decodeQueryData,
  enterOnlyNumericValue,
  formatToINR,
  logger,
  modalNotification,
  timeCountFormatter,
} from "../../utils";
import {
  addContactDetailsService,
  bookTicketService,
  createOrderService,
  getFireQuoteService,
  getFireRuleService,
  verifyOrderService,
} from "../../Services/index.services";
import { useSelector } from "react-redux";
import {
  getFlightBookingData,
  selectUserData,
} from "../../redux/AuthSlice/index.slice";
import TravellersDetails from "./travellersDetails";
import { Grid } from "react-loader-spinner";
import config from "../../config";

// TBO passenger types: 1 = adult, 2 = child, 3 = infant. The lead (index 0) is an adult.
const paxTypeOf = (traveller, index) => {
  if (index === 0) return 1;
  if (traveller?.travellerType === "child") return 2;
  if (traveller?.travellerType === "infants") return 3;
  return 1;
};

export default function Review() {
  const navigate = useNavigate();
  const userData = useSelector(selectUserData);
  const flightData = useSelector(getFlightBookingData);
  const location = useLocation();
  const params = location?.search ? decodeQueryData(location?.search) : "";
  const [tabName] = useState();
  const [fireRuleData, setFireRuleData] = useState({
    loading: false,
    data: "",
    fireData: [],
    quoteData: {},
    returnQuoteData: "",
  });
  const [selectFireTab, setSelectFireTab] = useState("depart");
  const [trip, setTrip] = useState(1);
  const [state, setState] = useState({
    contactDetails: false,
    travellers: false,
  });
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

  // One-way bookings keep the flight itself in onwardFlightData;
  // return bookings keep { flightFrom, flightTo }.
  const selectedFlights = () =>
    flightData?.bookingType === "return"
      ? [
          flightData?.onwardFlightData?.flightFrom,
          flightData?.onwardFlightData?.flightTo,
        ]
      : [flightData?.onwardFlightData];

  const totalFire = () => {
    const results = selectedFlights().reduce(
      (sum, flight) => sum + (Number(flight?.totalFare) || 0),
      0
    );
    return results > 0 ? formatToINR(results) : "";
  };

  // Base fare and taxes for all travellers, from the fare quote(s).
  const fareSummary = () => {
    const quotes = [fireRuleData?.quoteData, fireRuleData?.returnQuoteData].filter(
      (quote) => quote?.Fare
    );
    return quotes.reduce(
      (acc, quote) => ({
        base: acc.base + (Number(quote.Fare.BaseFare) || 0),
        tax: acc.tax + (Number(quote.Fare.Tax) || 0),
      }),
      { base: 0, tax: 0 }
    );
  };

  const addDetails = async () => {
    try {
      let payload = {
        ...contactDetails,
      };
      payload.bookingId = 1;
      const res = await addContactDetailsService(payload);
      console.log("res", res);
      if (res?.status === 200) {
        // modalNotification({
        //   type: "success",
        //   message: "Contact Details Change Successfully",
        // });
        setContactDetails({
          email: "",
          lastName: "",
          firstName: "",
          phoneNumber: "",
          gender: "",
        });
        setState({
          ...state,
          contactDetails: true,
        });
      }
    } catch (error) {
      modalNotification({
        type: "success",
        message: error?.response?.data?.message,
      });
      logger(error);
    }
  };

  const handleSubmit = async (e) => {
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
      let returnFlightPayload = {};
      if (flightData?.bookingType !== "return") {
        payload = {
          TraceId: flightData?.onwardFlightData?.traceId,
          ResultIndex: flightData?.onwardFlightData?.ResultIndex,
          PassengersInput: finalArr,
          FareBreakdown: fireRuleData?.quoteData?.FareBreakdown?.map((item) => {
            return {
              PassengerType: item?.PassengerType,
              PassengerCount: item?.PassengerCount,
              BaseFare: item?.BaseFare,
              Tax: item?.Tax,
            };
          }),
        };
      } else {
        payload = {
          TraceId: flightData?.onwardFlightData?.flightFrom?.traceId,
          ResultIndex: flightData?.onwardFlightData?.flightFrom?.ResultIndex,
          PassengersInput: finalArr,
          FareBreakdown: fireRuleData?.quoteData?.FareBreakdown?.map((item) => {
            return {
              PassengerType: item?.PassengerType,
              PassengerCount: item?.PassengerCount,
              BaseFare: item?.BaseFare,
              Tax: item?.Tax,
            };
          }),
        };
        returnFlightPayload = {
          TraceId: flightData?.onwardFlightData?.flightTo?.traceId,
          ResultIndex: flightData?.onwardFlightData?.flightTo?.ResultIndex,
          PassengersInput: finalArr,
          FareBreakdown: fireRuleData?.quoteData?.FareBreakdown?.map((item) => {
            return {
              PassengerType: item?.PassengerType,
              PassengerCount: item?.PassengerCount,
              BaseFare: item?.BaseFare,
              Tax: item?.Tax,
            };
          }),
        };
      }

      // console.log("payload", payload);
      // const response = await bookTicketService(payload);
      const onWayBookkingRes = await bookTicketService(payload);
      let returnBookingResponse;
      if (flightData?.bookingType === "return") {
        returnBookingResponse = await bookTicketService(
          (payload = returnFlightPayload)
        );
      }
      // console.log("response", response);
      let arr = [onWayBookkingRes];
      let arr1 = [onWayBookkingRes, returnBookingResponse];
      Promise.all(flightData?.bookingType === "return" ? arr1 : arr)
        .then((results) => {
          const tickets = results.map((result) => result?.data?.ticket);
          if (tickets.some((ticket) => !ticket?.success)) {
            modalNotification({
              type: "error",
              message:
                tickets.find((ticket) => ticket?.message)?.message ||
                "Flight booking failed. Please try again.",
            });
            return;
          }
          const pnrs = tickets
            .map((ticket) => ticket?.data?.pnr)
            .filter(Boolean)
            .join(", ");
          modalNotification({
            type: "success",
            message: `Flight booked successfully${pnrs ? `. PNR: ${pnrs}` : ""}`,
          });

          navigate("/");
          // if (fireRuleResponse?.status === 200) {
          //   const extractedData = parseFareDetails(
          //     fireRuleResponse?.data?.rule[0]?.FareRuleDetail
          //   );
          //   setFireRuleData({
          //     ...fireRuleData,
          //     data: fireRuleResponse?.data?.rule,
          //     fireData: extractedData,
          //     quoteData: fireQuoteResponse?.data?.quote?.Results,
          //     returnQuoteData:
          //       flightData?.bookingType === "return"
          //         ? returnQuoteResponse?.data?.quote?.Results
          //         : "",
          //   });
          // }
        })
        .catch((error) => {
          modalNotification({
            type: "error",
            message: error?.response?.data?.message || "Flight booking failed. Please try again.",
          });
          return error;
        });

      // if (response?.status === 200) {
      //   setState({
      //     ...state,
      //     travellers: true,
      //   });
      // }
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
            handleSubmit();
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

  // const onHandlePayment = () => {
  //   // addDetails();
  //   // handleSubmit();
  //   // if (state?.contactDetails && state?.travellers) {
  //   //   modalNotification({
  //   //     type: "success",
  //   //     message: "Contact And Travellers Details Successfully",
  //   //   });
  //   //   navigate(userRouteMap.PAYMENT.path);
  //   // }
  // };

  function extractFlexibilityDetails(htmlContent) {
    const regex =
      /Date Change fee starts at ₹\s*(\d+(?:,\d{3})*)[\s\S]*?Cancellation fee starts at ₹\s*(\d+(?:,\d{3})*)/i;
    const match = htmlContent.match(regex);

    if (match) {
      const dateChangeFee = match[1]; // Date Change fee
      const cancellationFee = match[2]; // Cancellation fee
      return {
        dateChangeFee,
        cancellationFee,
      };
    } else {
      return {
        dateChangeFee: "",
        cancellationFee: "",
      };
    }
  }

  const parseFareDetails = (htmlContent) => {
    const fareDetails = [];

    // Regex to identify fare types and sections
    const fareTypes = ["Regular"];

    fareTypes.forEach((fareType) => {
      const fareDetail = {
        fareType,
        baggageDetails: {},
        feeDetails: {},
        additionalServices: {},
        flexibility: extractFlexibilityDetails(htmlContent),
      };

      // Baggage info
      const baggageRegex = new RegExp(
        /Baggage Conditions\s+Check-in Baggage Allowance:([\s\S]*?)Hand Baggage Allowance:([\s\S]*?)\r\n/g
      );
      const baggageMatch = baggageRegex.exec(htmlContent);
      if (baggageMatch) {
        const baggageSection = baggageMatch[0];
        // Extract Check-in Baggage details
        const checkInBaggageMatch = baggageSection.match(
          /Check-in Baggage Allowance:[\s\S]*?(\d+ kg|No check-in baggage)/
        );
        if (checkInBaggageMatch) {
          fareDetail.baggageDetails.checkInBaggage = checkInBaggageMatch[1];
        } else {
          fareDetail.baggageDetails.checkInBaggage = "";
        }
        // Extract Hand Baggage details
        const handBaggageMatch = baggageSection.match(
          /Hand Baggage Allowance:\s*(\d+\s*Kg[\s\S]*?)(?=\s*\.)/
        );
        if (handBaggageMatch) {
          fareDetail.baggageDetails.handBaggage = handBaggageMatch[1].trim();
        } else {
          fareDetail.baggageDetails.handBaggage = "";
        }
      }

      // Additional services (Seats, Meals & More)
      const servicesRegex = new RegExp(
        `${fareType}[\\s\\S]*?Seats, Meals & More[\\s\\S]*?Baggage Conditions`,
        "g"
      );
      const servicesMatch = servicesRegex.exec(htmlContent);
      if (servicesMatch) {
        const servicesSection = servicesMatch[0];

        // Match for Seat Selection
        const seatSelectionMatch = servicesSection.match(
          /- Seat Selection:[\s\S]*?([^\n]*)/
        );
        if (seatSelectionMatch) {
          fareDetail.additionalServices.seatSelection =
            seatSelectionMatch[1].trim();
        } else {
          fareDetail.additionalServices.seatSelection = "No details available";
        }

        // Match for Chargeable Seats
        const chargeableSeatsMatch = servicesSection.match(
          /- Chargeable Seats:[\s\S]*?([^\n]*)/
        );
        if (chargeableSeatsMatch) {
          fareDetail.additionalServices.chargeableSeats =
            chargeableSeatsMatch[1].trim();
        } else {
          fareDetail.additionalServices.chargeableSeats =
            "No details available";
        }

        // Match for Meal Service
        const mealServiceMatch = servicesSection.match(
          /- Meal Service:[\s\S]*?([^\n]*)/
        );
        if (mealServiceMatch) {
          fareDetail.additionalServices.mealService =
            mealServiceMatch[1].trim();
        } else {
          fareDetail.additionalServices.mealService = "No details available";
        }

        // Match for extra services like priority boarding
        const extraServiceMatches = servicesSection.match(/- (.*?)\./g);
        if (extraServiceMatches) {
          fareDetail.additionalServices.extraServices = extraServiceMatches.map(
            (service) => service.replace("-", "").trim()
          );
        } else {
          fareDetail.additionalServices.extraServices = [
            "No extra services mentioned",
          ];
        }
      } else {
        fareDetail.additionalServices.chargeableSeats = "No Chargeable Seats";
        fareDetail.additionalServices.mealService = "No Chargeable Meals";
      }

      // Fee info
      const feeRegex = new RegExp(
        `${fareType}[\\s\\S]*?Change Fee[^]*?Cancel Fee[^]*?`,
        "g"
      );
      const feeMatch = feeRegex.exec(htmlContent);
      if (feeMatch) {
        const feeSection = feeMatch[0];

        // Domestic change fee
        const domesticChangeFeeMatch = feeSection.match(
          /Domestic[^]*?Change Fee[^]*?(\d+ INR)/
        );
        if (domesticChangeFeeMatch) {
          fareDetail.feeDetails.domesticChangeFee = domesticChangeFeeMatch[1];
        }

        // International change fee
        const internationalChangeFeeMatch = feeSection.match(
          /International[^]*?Change Fee[^]*?(\d+ INR)/
        );
        if (internationalChangeFeeMatch) {
          fareDetail.feeDetails.internationalChangeFee =
            internationalChangeFeeMatch[1];
        }

        // Domestic cancellation fee
        const domesticCancellationFeeMatch = feeSection.match(
          /Domestic[^]*?Cancellation Fee[^]*?(\d+ INR)/
        );
        if (domesticCancellationFeeMatch) {
          fareDetail.feeDetails.domesticCancellationFee =
            domesticCancellationFeeMatch[1];
        }

        // International cancellation fee
        const internationalCancellationFeeMatch = feeSection.match(
          /International[^]*?Cancellation Fee[^]*?(\d+ INR)/
        );
        if (internationalCancellationFeeMatch) {
          fareDetail.feeDetails.internationalCancellationFee =
            internationalCancellationFeeMatch[1];
        }
      }

      fareDetails.push(fareDetail);
    });

    return fareDetails;
  };

  const getFireRule = async () => {
    setFireRuleData({
      ...fireRuleData,
      loading: true,
    });
    try {
      let paylaod = {};
      let returnFlightPayload = {};
      if (flightData?.bookingType !== "return") {
        paylaod = {
          traceId: flightData?.onwardFlightData?.traceId,
          resultIndex: flightData?.onwardFlightData?.ResultIndex,
        };
      } else {
        paylaod = {
          traceId: flightData?.onwardFlightData?.flightFrom?.traceId,
          resultIndex: flightData?.onwardFlightData?.flightFrom?.ResultIndex,
        };
        returnFlightPayload = {
          traceId: flightData?.onwardFlightData?.flightTo?.traceId,
          resultIndex: flightData?.onwardFlightData?.flightTo?.ResultIndex,
        };
      }

      const fireRuleResponse = await getFireRuleService(paylaod);
      const fireQuoteResponse = await getFireQuoteService(paylaod);
      let returnQuoteResponse;
      if (flightData?.bookingType === "return") {
        returnQuoteResponse = await getFireQuoteService(
          (paylaod = returnFlightPayload)
        );
      }

      let arr = [fireRuleResponse, fireQuoteResponse];
      let arr1 = [fireRuleResponse, fireQuoteResponse, returnQuoteResponse];
      Promise.all(flightData?.bookingType === "return" ? arr1 : arr)
        .then((results) => {
          if (fireRuleResponse?.status === 200) {
            const extractedData = parseFareDetails(
              fireRuleResponse?.data?.rule[0]?.FareRuleDetail
            );
            setFireRuleData({
              ...fireRuleData,
              data: fireRuleResponse?.data?.rule,
              fireData: extractedData,
              quoteData: fireQuoteResponse?.data?.quote?.Results,
              returnQuoteData:
                flightData?.bookingType === "return"
                  ? returnQuoteResponse?.data?.quote?.Results
                  : "",
            });
          }
        })
        .catch((error) => {
          return error;
        });
    } catch (error) {
      logger(error);
    }
    setFireRuleData({
      ...fireRuleData,
      loading: false,
    });
  };

  const onTabChange = async (type) => {
    setFireRuleData({
      ...fireRuleData,
      fireRuleloading: true,
    });
    try {
      let paylaod = {};
      if (type === "depart") {
        paylaod = {
          traceId: flightData?.onwardFlightData?.flightFrom?.traceId,
          resultIndex: flightData?.onwardFlightData?.flightFrom?.ResultIndex,
        };
      } else {
        paylaod = {
          traceId: flightData?.onwardFlightData?.flightTo?.traceId,
          resultIndex: flightData?.onwardFlightData?.flightTo?.ResultIndex,
        };
      }

      const fireRuleResponse = await getFireRuleService(paylaod);

      let arr = [fireRuleResponse];

      Promise.all(arr)
        .then((results) => {
          if (fireRuleResponse?.status === 200) {
            const extractedData = parseFareDetails(
              fireRuleResponse?.data?.rule[0]?.FareRuleDetail
            );
            setFireRuleData({
              ...fireRuleData,
              data: fireRuleResponse?.data?.rule,
              fireData: extractedData,
            });
          }
        })
        .catch((error) => {
          return error;
        });
    } catch (error) {
      logger(error);
    }
    setFireRuleData({
      ...fireRuleData,
      fireRuleloading: false,
    });
  };

  useEffect(() => {
    if (flightData) {
      getFireRule();
    }
  }, [flightData]);

  return (
    <>
      {pageLoading && (
        // <div className="loader-container">
        //   <div className="loader" />
        // </div>
        <div className="loaderBox">
          {/* <Spin /> */}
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
      )}
      {/* {fireRuleData?.FareRuleDetail && parse(fireRuleData?.FareRuleDetail)} */}
      {/* <CommanHeader setTabKey={setTabName} /> */}
      {fireRuleData?.loading ? (
        <div className="loaderBox">
          {/* <Spin /> */}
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
                      {/* <h5 className="mainHeading">Review your Booking</h5> */}
                      <h5 className="mainHeading">
                        Review Your Flight Details
                      </h5>
                      <p className="headingContent">
                        {checkValidData(flightData?.flightFrom)} to{" "}
                        {checkValidData(flightData?.flightTo)} Flight Booking
                      </p>
                    </div>

                    <div className="row d-flex">
                      <div className="col-lg-9">
                        <div className="flight_dtl_header rounded-0">
                          <h6 className="subHeading">Flight Details</h6>

                          <div
                            className="chng_fligt"
                            style={{ cursor: "pointer" }}
                            onClick={() => navigate(flightData?.prevPagePath)}
                          >
                            <span>
                              <MdEdit />
                            </span>
                            <span className="subHeading"> Change Flight</span>
                          </div>
                        </div>
                        <div className="tab-content my-3 p-4">
                          {fireRuleData?.quoteData?.Segments?.length > 0 &&
                            fireRuleData?.quoteData?.Segments[0]?.map(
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
                                          item?.Destination?.Airport?.CityName
                                        )}{" "}
                                        ({timeCountFormatter(item?.Duration)})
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
                                              item?.Origin?.Airport?.CityName
                                            )}
                                          </small>
                                          <small className="fs-14 text-secondry d-block font400Class">
                                            {checkValidData(
                                              item?.Origin?.Airport?.AirportName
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
                                              Treminal:{" "}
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
                                    fireRuleData?.quoteData?.Segments[0]
                                      ?.length -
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
                                        Long layover 4h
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
                                Details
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
                                Details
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
                                Details
                              </small>
                            </div>
                          </div>
                        </div>

                        {flightData?.bookingType === "return" && (
                          <div className="tab-content my-3 p-4">
                            {fireRuleData?.returnQuoteData?.Segments?.length >
                              0 &&
                              fireRuleData?.returnQuoteData?.Segments[0]?.map(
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
                                            item?.Destination?.Airport?.CityName
                                          )}{" "}
                                          ({timeCountFormatter(item?.Duration)})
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
                                                item?.Origin?.Airport?.CityName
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
                                                Treminal:{" "}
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
                                      fireRuleData?.returnQuoteData?.Segments[0]
                                        ?.length -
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
                                          Long layover 4h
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
                                  Details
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
                                  Details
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
                                  Details
                                </small>
                              </div>
                            </div>
                          </div>
                        )}
                        <div className="flight_dtl_header">
                          <h6 className="subHeading">Select Your Fare</h6>
                        </div>
                        {/* ====================================================== */}

                        <>
                          <ul
                            className="nav nav-tabs my-2"
                            id="myTab"
                            role="tablist"
                          >
                            <li className="nav-item" role="presentation">
                              <button
                                className={
                                  selectFireTab !== "return"
                                    ? "nav-link active"
                                    : "nav-link "
                                }
                                id="one-tab"
                                data-bs-toggle="tab"
                                data-bs-target="#one-tab-pane"
                                type="button"
                                role="tab"
                                onClick={() => {
                                  onTabChange("depart");
                                  setSelectFireTab("depart");
                                }}
                                // aria-controls="one-tab-pane"
                                // aria-selected="false"
                              >
                                <span className="fireTab fs-14">
                                  {" "}
                                  Depart (
                                  {checkValidData(
                                    flightData?.flightFromCode
                                  )} -{" "}
                                  {checkValidData(flightData?.flightToCode)})
                                  {/* (HYD-TIR){" "} */}
                                </span>
                              </button>
                            </li>
                            {flightData?.bookingType !== "onward" && (
                              <li className="nav-item" role="presentation">
                                <button
                                  onClick={() => {
                                    onTabChange("return");
                                    setSelectFireTab("return");
                                  }}
                                  className={
                                    selectFireTab === "return"
                                      ? "nav-link active"
                                      : "nav-link "
                                  }
                                  id="two-tab"
                                  data-bs-toggle="tab"
                                  data-bs-target="#two-tab-pane"
                                  type="button"
                                  role="tab"
                                  // aria-controls="two-tab-pane"
                                  // aria-selected="true"
                                >
                                  <span className="fireTab fs-14">
                                    {" "}
                                    Return (
                                    {checkValidData(
                                      flightData?.flightToCode
                                    )} -{" "}
                                    {checkValidData(flightData?.flightFromCode)}
                                    ){/* (TIR-HYD) */}
                                  </span>
                                </button>
                              </li>
                            )}
                          </ul>

                          {fireRuleData?.fireRuleloading ? (
                            <Spin />
                          ) : (
                            <div className="" id="myTabContent">
                              <div
                                className={
                                  selectFireTab !== "return"
                                    ? "tab-pane fade show"
                                    : "tab-pane  fade d-none"
                                }
                                id="one-tab-pane"
                                // role="tabpanel"
                                // aria-labelledby="one-tab"
                                // tabindex="0"
                              >
                                <Radio.Group>
                                  <div className="row">
                                    {/* <div className="col-md-4">
                                <div className="box selected position-relative mt-3 mt-md-0">
                                  <div className="checkbx">
                                    <Radio value={1}></Radio>
                                  </div>
                                  <div>
                                    <div>
                                      <span className="fs-18 font600Class">
                                        ₹ 7,115
                                      </span>
                                      <small className="ms-2 fs-12 font400Class perAdult">
                                        per adult
                                      </small>
                                    </div>
                                    <span className="font400Class fs-12">
                                      SAVER
                                    </span>
                                  </div>

                                  <hr />

                                  <div className="mt-2">
                                    <div>
                                      <b>
                                        <small className="fs-18 font600Class">
                                          Baggage
                                        </small>
                                      </b>
                                    </div>

                                    <div className="d-flex">
                                      <span className="check_icn">
                                        <FaCheck />
                                      </span>
                                      <span className="font400Class fs-12">
                                        7 Kgs Cabin Baggage
                                      </span>
                                    </div>

                                    <div className="d-flex mt-2">
                                      <span className="check_icn">
                                        <FaCheck />
                                      </span>
                                      <span className="font400Class fs-12">
                                        15 Kgs Check-in Baggage
                                      </span>
                                    </div>
                                  </div>

                                  <div className="mt-2">
                                    <div>
                                      <b>
                                        <small className="fs-18 font600Class">
                                          Flexibility
                                        </small>
                                      </b>
                                    </div>

                                    <div className="d-flex">
                                      <span className="minus_icn">
                                        <FiMinus />
                                      </span>
                                      <span className="font400Class fs-12">
                                        Cancellation fee starts at ₹ 3,500 (up
                                        to 3 hours before departure)
                                      </span>
                                    </div>

                                    <div className="d-flex mt-2">
                                      <span className="minus_icn">
                                        <FiMinus />
                                      </span>
                                      <span className="font400Class fs-12">
                                        Date Change fee starts at ₹ 3,250 up to
                                        3 hrs before departure
                                      </span>
                                    </div>
                                  </div>

                                  <div className="mt-2">
                                    <div>
                                      <b>
                                        <span className="fs-18 font600Class">
                                          Seats, Meals & More
                                        </span>
                                      </b>
                                    </div>

                                    <div className="d-flex">
                                      <span className="minus_icn">
                                        <FiMinus />
                                      </span>
                                      <span className="font400Class fs-12">
                                        Chargeable Seats
                                      </span>
                                    </div>

                                    <div className="d-flex mt-2">
                                      <span className="minus_icn">
                                        <FiMinus />
                                      </span>
                                      <span className="font400Class fs-12">
                                        Chargeable Meals
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div> */}
                                    {fireRuleData?.fireData?.map(
                                      (item, ind) => (
                                        <div
                                          className="col-md-10"
                                          style={{ minWidth: "250px" }}
                                        >
                                          <div className="box  position-relative mt-3 mt-md-0">
                                            <div className="checkbx">
                                              {/* <Radio value={ind}></Radio> */}
                                            </div>
                                            <div>
                                              <div>
                                                <span className="fs-18 font600Class">
                                                  {/* {item?.paxTypePrices?.length >
                                                  0
                                                    ? formatToINR(
                                                        item?.paxTypePrices[0]
                                                          ?.amount
                                                      )
                                                    : formatToINR(0)} */}
                                                  {checkValidData(
                                                    item?.fareType
                                                  )}
                                                </span>
                                                {/* <small className="ms-2 fs-12 font400Class perAdult"> */}
                                                {/* per {item?.fareType} */}
                                                {/* </small> */}
                                              </div>
                                              {/* <span className="font400Class fs-12">
                                                SAVER
                                              </span> */}
                                            </div>

                                            <hr />

                                            <div className="mt-2">
                                              <div>
                                                <b>
                                                  <small className="fs-18 font600Class">
                                                    Baggage
                                                  </small>
                                                </b>
                                              </div>
                                              <div
                                                className={
                                                  // index > 0
                                                  // ? "d-flex mt-2"
                                                  // :
                                                  "d-flex"
                                                }
                                              >
                                                <span className="check_icn">
                                                  <FaCheck />
                                                </span>
                                                <span className="font400Class fs-12">
                                                  {checkValidData(
                                                    item?.baggageDetails
                                                      ?.checkInBaggage
                                                  )}
                                                </span>
                                              </div>
                                              <div
                                                className={
                                                  // index > 0
                                                  // ? "d-flex mt-2"
                                                  // :
                                                  "d-flex"
                                                }
                                              >
                                                <span className="check_icn">
                                                  <FaCheck />
                                                </span>
                                                <span className="font400Class fs-12">
                                                  {checkValidData(
                                                    item?.baggageDetails
                                                      ?.handBaggage
                                                  )}
                                                </span>
                                              </div>
                                            </div>

                                            <div className="mt-2">
                                              <div>
                                                <b>
                                                  <small className="fs-18 font600Class">
                                                    Flexibility
                                                  </small>
                                                </b>
                                              </div>

                                              <div className="d-flex">
                                                <span className="minus_icn">
                                                  <FiMinus />
                                                </span>
                                                <span className="font400Class fs-12">
                                                  {checkValidData(
                                                    item?.flexibility
                                                      ?.cancellationFee
                                                  )}
                                                </span>
                                              </div>

                                              <div className="d-flex mt-2">
                                                <span className="minus_icn">
                                                  <FiMinus />
                                                </span>
                                                <span className="font400Class fs-12">
                                                  {checkValidData(
                                                    item?.flexibility
                                                      ?.dateChangeFee
                                                  )}
                                                </span>
                                              </div>
                                            </div>

                                            <div className="mt-2">
                                              <div>
                                                <b>
                                                  <span className="fs-18 font600Class">
                                                    Seats, Meals & More
                                                  </span>
                                                </b>
                                              </div>

                                              <div className="d-flex">
                                                <span className="minus_icn">
                                                  <FiMinus />
                                                </span>
                                                <span className="font400Class fs-12">
                                                  {checkValidData(
                                                    item?.additionalServices
                                                      ?.chargeableSeats
                                                  )}
                                                </span>
                                              </div>

                                              <div className="d-flex mt-2">
                                                <span className="minus_icn">
                                                  <FiMinus />
                                                </span>
                                                <span className="font400Class fs-12">
                                                  {checkValidData(
                                                    item?.additionalServices
                                                      ?.mealService
                                                  )}
                                                </span>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      )
                                    )}
                                  </div>
                                </Radio.Group>
                              </div>
                              <div
                                className={
                                  selectFireTab !== "return"
                                    ? "tab-pane fade d-none"
                                    : "tab-pane fade show"
                                }
                                id="two-tab-pane"
                                // role="tabpanel"
                                // aria-labelledby="two-tab"
                                // tabindex="1"
                              >
                                <Radio.Group>
                                  <div className="row">
                                    {fireRuleData?.fireData?.map(
                                      (item, ind) => (
                                        <div className="col-md-10">
                                          <div className="box  position-relative mt-3 mt-md-0">
                                            <div className="checkbx">
                                              <Radio value={ind}></Radio>
                                            </div>
                                            <div>
                                              <div>
                                                <span className="fs-18 font600Class">
                                                  {/* {item?.paxTypePrices?.length >
                                                  0
                                                    ? formatToINR(
                                                        item?.paxTypePrices[0]
                                                          ?.amount
                                                      )
                                                    : formatToINR(0)} */}
                                                  {checkValidData(
                                                    item?.fareType
                                                  )}
                                                </span>
                                                {/* <small className="ms-2 fs-12 font400Class perAdult"> */}
                                                {/* per {item?.fareType} */}
                                                {/* </small> */}
                                              </div>
                                              {/* <span className="font400Class fs-12">
                                                SAVER
                                              </span> */}
                                            </div>

                                            <hr />

                                            <div className="mt-2">
                                              <div>
                                                <b>
                                                  <small className="fs-18 font600Class">
                                                    Baggage
                                                  </small>
                                                </b>
                                              </div>
                                              <div
                                                className={
                                                  // index > 0
                                                  // ? "d-flex mt-2"
                                                  // :
                                                  "d-flex"
                                                }
                                              >
                                                <span className="check_icn">
                                                  <FaCheck />
                                                </span>
                                                <span className="font400Class fs-12">
                                                  {checkValidData(
                                                    item?.baggageDetails
                                                      ?.checkInBaggage
                                                  )}
                                                </span>
                                              </div>
                                              <div
                                                className={
                                                  // index > 0
                                                  // ? "d-flex mt-2"
                                                  // :
                                                  "d-flex"
                                                }
                                              >
                                                <span className="check_icn">
                                                  <FaCheck />
                                                </span>
                                                <span className="font400Class fs-12">
                                                  {checkValidData(
                                                    item?.baggageDetails
                                                      ?.handBaggage
                                                  )}
                                                </span>
                                              </div>
                                            </div>

                                            <div className="mt-2">
                                              <div>
                                                <b>
                                                  <small className="fs-18 font600Class">
                                                    Flexibility
                                                  </small>
                                                </b>
                                              </div>

                                              <div className="d-flex">
                                                <span className="minus_icn">
                                                  <FiMinus />
                                                </span>
                                                <span className="font400Class fs-12">
                                                  {checkValidData(
                                                    item?.flexibility
                                                      ?.cancellationFee
                                                  )}
                                                </span>
                                              </div>

                                              <div className="d-flex mt-2">
                                                <span className="minus_icn">
                                                  <FiMinus />
                                                </span>
                                                <span className="font400Class fs-12">
                                                  {checkValidData(
                                                    item?.flexibility
                                                      ?.dateChangeFee
                                                  )}
                                                </span>
                                              </div>
                                            </div>

                                            <div className="mt-2">
                                              <div>
                                                <b>
                                                  <span className="fs-18 font600Class">
                                                    Seats, Meals & More
                                                  </span>
                                                </b>
                                              </div>

                                              <div className="d-flex">
                                                <span className="minus_icn">
                                                  <FiMinus />
                                                </span>
                                                <span className="font400Class fs-12">
                                                  {checkValidData(
                                                    item?.additionalServices
                                                      ?.chargeableSeats
                                                  )}
                                                </span>
                                              </div>

                                              <div className="d-flex mt-2">
                                                <span className="minus_icn">
                                                  <FiMinus />
                                                </span>
                                                <span className="font400Class fs-12">
                                                  {checkValidData(
                                                    item?.additionalServices
                                                      ?.mealService
                                                  )}
                                                </span>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      )
                                    )}
                                  </div>
                                </Radio.Group>
                              </div>
                            </div>
                          )}
                        </>

                        {/* ====================================================== */}
                        {/* <div className="flight_dtl_header">
                        <h6 className="subHeading">Cab & Hotel Details</h6>
                      </div> */}
                        {/* <div className="container">
                        <div className="row">
                          <div className="hotel_cab">
                            <div className="row d-flex">
                              {bookingData?.hotel?.map((item) => (
                                <div className="col-md-6 mt-3 mt-md-0  mt-1">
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
                                        <p className="w-100">
                                          {item?.data?.name}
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
                                        {firstLetterCaps(item?.data?.roomType)}
                                      </p>
                                      <div className="d-flex align-items-center justify-content-between">
                                        <div className="d-flex align-items-center gap-2">
                                          <div className="exceptional">
                                            Exceptional
                                          </div>
                                          <p className="m-0 subContent">
                                            {item?.rating} reviews
                                          </p>
                                        </div>

                                        <div>
                                          <h6 className="priceHotel fs-22">
                                            {formatToINR(item?.data?.price)}
                                            /-
                                          </h6>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                              <div className="col-md-6 mt-3 mt-md-0  mt-1">
                                <div className="hc_card">
                                

                                  <img
                                    className="img-fluid"
                                    src={
                                      checkURL(bookingData?.cab?.images)
                                        ? bookingData?.cab?.images
                                        : ""
                                    }
                                    alt="car"
                                  />
                                  <div className="content  py-3 p-2 mt-1">
                                    <div className="d-flex align-items-center justify-content-between">
                                      <div className="d-flex">
                                        <span className=" cabSubContent">
                                          Hatchback
                                        </span>{" "}
                                        <span class="dot   mt-2"></span>
                                        <span className="cabSubContent m-0 mx-2 ms-3">
                                          AC
                                        </span>
                                        <span class="dot   m-0 mx-2 mt-2"></span>
                                        <span className="m-0 cabSubContent">
                                          {bookingData?.cab?.seats} Seats
                                        </span>
                                      </div>

                                      <div>
                                        <h6 className="priceHotel fs-22">
                                          {formatToINR(bookingData?.cab?.price)}
                                          /-
                                        </h6>
                                      </div>
                                    </div>
                                    <div className="d-flex align-items-baseline mt-2">
                                      <h6 className="m-0 fs-18">
                                        {firstLetterCaps(
                                          bookingData?.cab?.name
                                        )}
                                      </h6>
                                      <p className="mx-2"></p>
                                    </div>
                                    <div className="d-flex align-items-center fs-small">
                                      <div className="fs-14">
                                        <span>
                                          <CgProfile />
                                        </span>
                                        <span className="ms-2 fs-14">
                                          {bookingData?.cab?.seats}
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
                                          <b>₹18.2/km after 148 kms</b>
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div> */}
                        <div>
                          <div className="flight_dtl_header my-3">
                            <h6 className="subHeading">Contact Details</h6>
                          </div>

                          <div className="contact_dtl">
                            <Form>
                              <div className="row">
                                <div className="col-md-2 mt-3 mt-md-0 ">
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
                                  <input
                                    type="text"
                                    placeholder="Enter Phone Number"
                                    value={contactDetails?.phoneNumber}
                                    onKeyPress={(e) => enterOnlyNumericValue(e)}
                                    onChange={(event) =>
                                      setContactDetails({
                                        ...contactDetails,
                                        phoneNumber: event?.target?.value,
                                      })
                                    }
                                  />
                                </div>
                                <div className="col-12 mt-3 fs-14">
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
                          <div className="flight_dtl_header my-3">
                            <h6 className="subHeading">Travellers Details</h6>
                          </div>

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
                            <li>Carry a valid government photo ID (Aadhaar, passport or driving licence) for every traveller.</li>
                            <li>Web check-in opens 48 hours before departure; reach the airport at least 2 hours early.</li>
                            <li>Check-in baggage is 15 kg and cabin baggage 7 kg per traveller unless stated otherwise.</li>
                            <li>Names must match the ID exactly; name changes after booking are not allowed by airlines.</li>
                          </ul>
                        </div>
                      </div>

                      <div className="col-lg-3">
                        <div className="rv_box">
                          <div className="d-flex justify-content-between">
                            <div>
                              <h6 className="fs-16 font400Class">
                                Total price
                              </h6>
                              {/* <span>
                                <small className="fs-14 text-secondry d-block font400Class">
                                  1 adult, 3 child , 2 infronts
                                </small>
                              </span> */}
                            </div>
                            <h5 className="fs-20 font600Class">
                              {/* {formatToINR(bookingData?.total)}z*/}
                              {totalFire()}
                            </h5>
                          </div>

                          <hr />

                          <div className=" d-flex justify-content-between pt-2">
                            <small className="fs-14">Base fare (all travellers)</small>
                            <span className="fs-16 font400Class">
                              {formatToINR(fareSummary().base)}
                            </span>
                          </div>
                          <div className=" d-flex justify-content-between pt-2">
                            <small className="fs-14">Taxes &amp; fees</small>
                            <span className="fs-16 font400Class">
                              {formatToINR(fareSummary().tax)}
                            </span>
                          </div>

                          {/* <div className="d-flex justify-content-between pt-2">
                            <small className="fs-14 font400Class">
                              Base fare (1 traveller)
                            </small>
                            <span className="fs-16 font400Class">₹8,533</span>
                          </div> */}

                          {/* <div className="d-flex justify-content-between pt-2">
                            <small className="fs-14 ">
                              Medi-cancel benefit
                            </small>
                            <span>
                              <del className="pe-2">₹199</del>
                              Free
                            </span>
                          </div> */}
                        </div>

                        {/* <div className="rv_box mt-3 ">
                        <h5 className="fs-20 font600Class">
                          Apply coupon or gift card
                        </h5>

                        <div className="banner_field">                       
                          <Input placeholder="Coupon/Gift card" />
                          <button
                            className="btn position-absolute fw-bold text-secondary"
                            style={{
                              top: "3px",
                              right: "2px",
                              background: "#FFFFFF",
                              border: "none",
                            }}
                          >
                            Apply
                          </button>
                        </div>

                        <div className="d-flex my-3">
                          <div className="btn_h alloffer">All offers</div>
                          <div className="btn_h bankOffer">Bank offers</div>
                        </div>

                        <div
                          className="pb-2 mt-2"
                          style={{ borderBottom: "1px dashed #d8d8d8" }}
                        >
                          <div className="d-flex justify-content-between align-items-center">
                            <div>
                              <img
                                src="assets/images/itm/Item.png"
                                alt=""
                                width={100}
                              />
                            </div>

                            <div className="text-primary">
                              <small>
                                <b>Apply</b>
                              </small>
                            </div>
                          </div>

                          <div className="mt-2 ms-1">
                            <span className="text-success fs-14 font400Class">
                              Flat 15% off
                            </span>
                          </div>

                          <div className="d-flex justify-content-between">
                            <span className="text-secondary">
                              <small className="fs-12 font400Class">
                                Applicable on AU Credit Cards
                              </small>
                            </span>
                            <small>
                              <b className="fs-12 font600Class">Know more</b>
                            </small>
                          </div>
                        </div>

                        <div
                          className="pb-2 mt-2"
                          style={{ borderBottom: "1px dashed #d8d8d8" }}
                        >
                          <div className="d-flex justify-content-between align-items-center">
                            <div>
                              <img
                                src="assets/images/itm/Item.png"
                                alt=""
                                width={100}
                              />
                            </div>

                            <div className="text-primary">
                              <small>
                                <b>Apply</b>
                              </small>
                            </div>
                          </div>

                          <div className="mt-2 ms-1">
                            <span className="text-success fs-14 font400Class">
                              Flat 15% off
                            </span>
                          </div>

                          <div className="d-flex justify-content-between">
                            <span className="text-secondary">
                              <small className="fs-12 font400Class">
                                Applicable on AU Credit Cards
                              </small>
                            </span>
                            <small>
                              <b className="fs-12 font600Class">Know more</b>
                            </small>
                          </div>
                        </div>

                        <div
                          className="pb-2 mt-2"
                          style={{ borderBottom: "1px dashed #d8d8d8" }}
                        >
                          <div className="d-flex justify-content-between align-items-center">
                            <div>
                              <img
                                src="assets/images/itm/Item.png"
                                alt=""
                                width={100}
                              />
                            </div>

                            <div className="text-primary">
                              <small>
                                <b>Apply</b>
                              </small>
                            </div>
                          </div>

                          <div className="mt-2 ms-1">
                            <span className="text-success fs-14 font400Class">
                              Flat 15% off
                            </span>
                          </div>

                          <div className="d-flex justify-content-between">
                            <span className="text-secondary">
                              <small className="fs-12 font400Class">
                                Applicable on AU Credit Cards
                              </small>
                            </span>
                            <small>
                              <b className="fs-12 font600Class">Know more</b>
                            </small>
                          </div>
                        </div>

                        <div
                          className="pb-2 mt-2"
                          style={{ borderBottom: "1px dashed #d8d8d8" }}
                        >
                          <div className="d-flex justify-content-between align-items-center">
                            <div>
                              <img
                                src="assets/images/itm/Item.png"
                                alt=""
                                width={100}
                              />
                            </div>

                            <div className="text-primary">
                              <small>
                                <b>Apply</b>
                              </small>
                            </div>
                          </div>

                          <div className="mt-2 ms-1">
                            <span className="text-success fs-14 font400Class">
                              Flat 15% off
                            </span>
                          </div>

                          <div className="d-flex justify-content-between">
                            <span className="text-secondary">
                              <small className="fs-12 font400Class">
                                Applicable on AU Credit Cards
                              </small>
                            </span>
                            <small>
                              <b className="fs-12 font600Class">Know more</b>
                            </small>
                          </div>
                        </div>

                        <div className="mt-2">
                          <h6 className="text-primary text-end">View all →</h6>
                        </div>
                      </div> */}
                      </div>
                    </div>
                    <div className="text-center my-3">
                      <button
                        type="submit"
                        className="btn btn_uni2 btnText "
                        // onClick={onHandlePayment}
                        onClick={paymentGetWay}
                      >
                        Continue to Payment
                      </button>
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
      )}
    </>
  );
}
