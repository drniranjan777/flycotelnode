import React, { useEffect, useState } from "react";
import Flight from "../Packages/flight";
import { BsSunrise } from "react-icons/bs";
import Checkbox from "antd/es/checkbox/Checkbox";
import { CommanFilter, CommanHeader } from "../../components";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import userRouteMap from "../../routeControl/userRouteMap";
import { FlightReturn, HotelAndCabs } from "..";
import { Slider, Spin } from "antd";
import Footer from "../HomePage/Footer";
import { GiCheckMark } from "react-icons/gi";
import { Accordion, Row } from "react-bootstrap";
import { packageDetailsBasePriceService } from "../../Services/index.services";
import {
  checkURL,
  dateFormatter,
  dateFormatterForPackages,
  formatToINR,
  logger,
  modalNotification,
  navigateWithParam,
} from "../../utils";
import {
  calculateCabPriceService,
  calculateHotelPriceService,
} from "../../Services/index.services";
import { useDispatch, useSelector } from "react-redux";
import {
  flightBookingDispatch,
  selectUserData,
} from "../../redux/AuthSlice/index.slice";
import { flightData } from "./flightData";
import { de } from "date-fns/locale";

export default function PackageSelectionOption({
  PackageCategoryData,
  tabName,
  hotelIDS,
  params,
  flightsData,
  flightListLoading,
}) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const [selecthotelsArr, setSelectHotelsArr] = useState([]);
  const [priceUpdated, setPriceUpdated] = useState(false);
  const userData = useSelector(selectUserData);
  const [trip, setTrip] = useState(1);
  const [cabData, setCabData] = useState([]);
  const [hotelLoader, setHotelLoader] = useState(false);
  const [hotelData, setHotelData] = useState([]);
  const [hotelCount, setHotelCount] = useState(0);
  const [initialHotels,setInitialHotels] = useState([])
  const [packageData,setPackageData] = useState()
  const [initialbasePrice,setBasePrice] = useState(0)

  const [returenFlightsData, setReturnFlightsData] = useState([]);
  const [selectCabs, setSelectCabs] = useState({
    id: "",
    data: "",
  });
  const [totalPrice, setTotalPrice] = useState(0);
  const [selectFlight, setSelectFlight] = useState({
    flightFromType: "",
    flightReturnType: "",
    flightFrom: "",
    flightTo: "",
  });


  // useEffect(() => {
  //   console.log(initialbasePrice,'price')
  // },[initialbasePrice])

// get base price from package details
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const query = new URLSearchParams({
      limit: 10,
      page: 1,
      byCity: searchParams.get("flyingToID") || "", // or another source for city
      // packageType: searchParams.get("packageType") || 1,
      packageId:searchParams.get("id"),
      adult: searchParams.get("adult") || 1,
      child: searchParams.get("child") || 0,
      infant: searchParams.get("infants") || 0,
      flightIncluded: 1,
      startDate: searchParams.get("startDate") || "",
      endDate: searchParams.get("endDate") || "",
    }).toString();

    // console.log('api call',query)
    // Now pass it to your service function
    packageDetailsBasePriceService(`/package?${query}`)
      .then((res) => {
        console.log("Package List Response:",res?.data);
        // setTotalPrice(res?.data?.package?.rows[0]?.basePrice)
        setPackageData(res?.data)
        // basePrice already includes the cheapest hotel in each city; choosing
        // another hotel adds only its upgrade cost (see getTotalPrice).
        setBasePrice(Number(res?.data?.package?.rows[0]?.basePrice) || 0)
      })
      .catch((err) => {
        console.error("Package List Error:", err);
      });
  }, []);


  useEffect(() => {
    console.log(selectFlight,'select flight')
  },[selectFlight])


  //create booking function

  const createBooking = async () => {
    if (params?.flightType !== "3" && selectFlight?.flightFromType === "") {
      modalNotification({
        type: "error",
        message: "Plesae select onword flight",
      });
      return;
    }
    if (params?.flightType !== "3" && selectFlight?.flightReturnType === "") {
      modalNotification({
        type: "error",
        message: "Plesae select return flight",
      });
      return;
    }
    if (userData?.user?.id) {
      let payload = {
        flyingFrom: params?.flyingFrom,
        flyingTo: params?.flyingTo,
        packageId: PackageCategoryData?.id,
        hotel: selecthotelsArr,
        cab: selectCabs?.data,
        adult: params?.adult,
        child: params?.child,
        infant: params?.infants,
        total: totalPrice,
        prevPagePath: location?.pathname + location?.search,
        startDate: params?.startDate,
        endDate: params?.endDate,
        selectFlight,
      };

      dispatch(flightBookingDispatch(payload));

      navigateWithParam(
        {
          adult: params?.adult,
          child: parseFloat(params?.child) > 0 ? params?.child : 0,
          infants: parseFloat(params?.infants) > 0 ? params?.infants : 0,
          flightType: params?.flightType,
        },
        navigate,
        userRouteMap.PACKAGE_BOOKING_REVIEW.path
      );
      //   // navigate(userRouteMap.BOOKING_REVIEW.path);
      // }
    } else {
      modalNotification({
        type: "error",
        message: "Please Login",
      });
    }
  };

  // const selectHotel = (cityID, hotelID, data) => {

  //   let arr = selecthotelsArr;
  //   if (!selecthotelsArr?.length > 0) {
  //     arr.push({
  //       cityID: cityID,
  //       hotelID: hotelID,
  //       data: data,
  //     });
  //   } else {
  //     let res = selecthotelsArr?.find((item) => item?.cityID === cityID);
  //     if (res) {
  //       let res = selecthotelsArr?.map((item) => {
  //         if (item?.cityID === cityID) {
  //           return {
  //             cityID: cityID,
  //             hotelID: hotelID,
  //             data: data,
  //           };
  //         } else {
  //           return item;
  //         }
  //       });
  //       return res;
  //     } else {
  //       arr.push({
  //         cityID: cityID,
  //         hotelID: hotelID,
  //         data: data,
  //       });
  //     }
  //   }

  //   setSelectHotelsArr(arr);
  //   setHotelCount(arr?.length);
  //   // getTotalPrice();
  // };

  const selectHotel = (cityID, hotelID, data,allocations) =>  {

    //check here package hotel include or not
    const checkPackageHotel = initialHotels.some(item => item.hotelId === hotelID)

    // console.log(checkPackageHotel,hotelID,initialHotels,'check hotel')

    //if package hotel includes filter all city hotels
    if(checkPackageHotel === true){
      const updatedArr = selecthotelsArr.filter(item => item.cityID !== cityID)
      setSelectHotelsArr(updatedArr)
      setHotelCount(updatedArr.length);
      return
    }

    let updatedArr = [...selecthotelsArr]; // copy so React sees the change

    // console.log(hotelData,'test hotel')

    const index = updatedArr.findIndex(item => item.cityID === cityID);

    if (index !== -1) {
      // City already exists, update the hotel and data
      updatedArr[index] = {
        cityID,
        hotelID,
        data,
        allocations
      };
    } else {
      // City doesn't exist, add new entry
      updatedArr.push({
        cityID,
        hotelID,
        data,
        allocations
      });
    }

    setSelectHotelsArr(updatedArr);
    setHotelCount(updatedArr.length);
    setPriceUpdated(true);
    // getTotalPrice(); // Uncomment if needed
  };


  // const getIncludes = async () => {
  //   try {
  //     let query = `includesIds=${getCommasValue(
  //       PackageCategoryData?.included
  //     )}`;
  //     const res = await includedsService(query);
  //     console.log("res", res);
  //   } catch (error) {
  //     logger(error);
  //   }
  // };

  const getHotels = async (value) => {
    setHotelLoader(true);
    try {
      let query = `packageId=${PackageCategoryData?.id}&person=${params?.adult}`;

      const res = await calculateHotelPriceService(query);
      if (res?.status === 200) {
        // console.log(res?.data?.package?.hotels,'eee')
        setHotelData(res?.data?.package?.hotels);
      }
    } catch (error) {
      logger(error);
    }
    setHotelLoader(false);
  };

  const getCabs = async () => {
    // console.log(PackageCategoryData.id,'package test')
    try {
      let query = `packageId=${PackageCategoryData?.id}&person=${params?.adult}`;
      const res = await calculateCabPriceService(query);
      if (res?.status === 200) {
        console.log(res.data,'package test')
        setCabData(res?.data?.package?.cabs);
        setSelectCabs({
          ...selectCabs,
          id: res?.data?.package?.cabs[0]?.id,
          data: res?.data?.package?.cabs[0],
        });
      }
    } catch (error) {
      logger(error);
    }
  };

// const totalNights = PackageCategoryData?.cities?.reduce((acc, item) => {
//   return acc +  Number(item?.night || 0);
// }, 0);



  // useEffect(() => {
  //   console.log(PackageCategoryData,"pkg")
  // },[PackageCategoryData])


  // get final price function
  const getTotalPrice = () => {
    const basePrice = initialbasePrice
    // const basePrice = packageData?.package?.rows[0]?.basePrice
    // console.log(selecthotelsArr,'arrayprice')
    const hotelPrice = selecthotelsArr.reduce((sum, item) => {
      return sum + (Number(item?.allocations?.upgradeCost) || 0);
    }, 0);
 
    // console.log(hotelPrice,'hotel price')
  
    // const cabPrice = parseFloat(selectCabs?.data?.price);

    // The cheapest cab is included; a bigger cab adds its extra daily rate.
    const includedCabPrice = Number(cabData?.[0]?.price) || 0;
    const selectedCabPrice = Number(selectCabs?.data?.price) || includedCabPrice;
    const cabUpgrade =
      Math.max(0, selectedCabPrice - includedCabPrice) *
      (Number(PackageCategoryData?.day) || 1);

    const flightFrom = typeof selectFlight?.flightFrom?.totalFare === "number" ? selectFlight?.flightFrom?.totalFare : 0
    const flightTo = typeof selectFlight?.flightTo?.totalFare === "number" ? selectFlight?.flightTo?.totalFare : 0
  
    const overAllPrice = basePrice + hotelPrice + cabUpgrade + flightFrom + flightTo
    setTotalPrice(overAllPrice);
    setPriceUpdated(false);
  };


  
  useEffect(() => {
    // if (selecthotelsArr != null && selecthotelsArr) {
    getTotalPrice();
    // }
  }, [hotelCount,selecthotelsArr,initialbasePrice,selectFlight,selectCabs]);

  

  useEffect(() => {
    if (PackageCategoryData?.cab?.length > 0) {
      getCabs();
    }
    // getFlightData();
  }, [PackageCategoryData]);

  useEffect(() => {
    if (hotelIDS) {
      getHotels(hotelIDS);
    }
  }, [hotelIDS]);

  useEffect(() => {
    const oddIndexFlights = [];
    const evenIndexFlights = [];
    flightData.forEach((flight, index) => {
      if (index % 2 === 0) {
        evenIndexFlights.push(flight);
      } else {
        oddIndexFlights.push(flight);
      }
    });
    // setFlightsData(evenIndexFlights);
    setReturnFlightsData(oddIndexFlights);
  }, []);

  const onNavigate = (e) => {
    let obj = { ...params };
    if (params?.tabName === "package") {
      if (e === "flight") {
        searchParams.set("tabName", "flight");
        // navigate(-1);
        obj.tabName = "flight";
        obj.children = params?.child;
        obj.fromDate = params?.startDate;
        obj.toDate = params?.endDate;
        obj.trip = "1";
        navigateWithParam(obj, navigate, userRouteMap.PACKAGE.path);
      }
    } else {
      obj.tabName = "package";
      navigateWithParam(obj, navigate, userRouteMap.PACKAGE.path);
    }
  };

 

  // useEffect(() => {
  //   console.log(params,"params")
  // },[params])

  return (
    <>
      <CommanHeader
        // pageName="details"
        setTabKey={(e) => {
          onNavigate(e);
        }}
      />
      <div className="packageDetails">
        <div className="container pt-4">
          <Row>
            <div
              className="tab-content d-none d-md-block"
              id="myTabContent"
              style={{ position: "sticky", top: "15px", zIndex: "999" }}
            >
              {tabName === "flight" && (
                <div className="packageFilter">
                  <CommanFilter
                    setTrip={setTrip}
                    search
                    packageFilter={tabName === "package"}
                  />
                </div>
              )}
            </div>

            <div>
              <div className="row">
                {tabName === "flight" && (
                  <div className="col-lg-3 d-none d-md-block mt-3">
                    <Accordion
                      className="accordion-second"
                      defaultActiveKey="0"
                    >
                      <Accordion.Item eventKey="0" className="px-2">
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
                  // </div>
                )}
                {/* className={`${tabName === "package" ? "col-12" : "col-md-9"}`} */}
                <div
                  className={`${tabName === "package" ? "col-12" : "col-md-9"}`}
                >
                  {tabName === "package" ? (
                    <>
                      <div>
                        <h5 style={{ fontSize: "30px", fontWeight: "600" }}>
                          {PackageCategoryData?.name}
                          {PackageCategoryData?.day > 0 ||
                            PackageCategoryData?.night > 0
                            ? `(${PackageCategoryData?.night > 0
                              ? `${PackageCategoryData?.night}N`
                              : ""
                            }${PackageCategoryData?.night > 0 ? "/" : ""}${PackageCategoryData?.day > 0
                              ? `${PackageCategoryData?.day}D`
                              : ""
                            })`
                            : ""}
                        </h5>

                        {/* <div className="d-flex">
                          {PackageCategoryData?.cities?.map((item) => (
                            <span className="me-3">
                              <small className="text-secondary">
                                {item?.day > 0 || item?.night > 0
                                  ? `${item?.night > 0 ? `${item?.night}N` : ""
                                  }${item?.night > 0 ? "/" : ""}${item?.day > 0 ? `${item?.day}D` : ""
                                  }`
                                  : ""}{" "}
                                {item?.cityId?.name}
                              </small>
                            </span>
                          ))}
                        </div> */}

                        <section className="package_selection">
                          <div className="d-flex gap-1">
                            <div className="col-md-0">
                              <div className="position-relative">
                                <img
                                  // src={PackageCategoryData?.images}
                                  src={
                                    checkURL(PackageCategoryData?.images)
                                      ? PackageCategoryData?.images
                                      : "assets/images/noProducts.jpg"
                                  }
                                  className="img-fluid"
                                  alt="img"
                                />
                              </div>
                            </div>

                            {PackageCategoryData?.included?.length > 0 && (
                              <div className="col-md-4">
                                <div className="package_include">
                                  <h6
                                    style={{ borderBottom: "2px solid white" }}
                                    className="text-start p-3"
                                  >
                                    This Package Includes
                                  </h6>
                                  <div>
                                    {PackageCategoryData?.included?.map(
                                      (item) => (
                                        <p className="my-4 ms-3">
                                          <span className="me-3 icn">
                                            <GiCheckMark />
                                          </span>
                                          {item?.name}
                                        </p>
                                      )
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                            {/* <h6 className="mt-2">Tour snapshot</h6> */}
                          </div>

                          {PackageCategoryData?.overview && (
                            <div className="my-4">
                              <h5 className="fs-22">Overview</h5>
                              <p className="fs-15">
                                {PackageCategoryData?.overview}
                              </p>

                              {/* <a href="#">Show More</a> */}
                            </div>
                          )}
                          {params?.flightType !== "3" && (
                            <>
                              <h3 className="mt-3 font-sb packageDetails_title">
                                {params?.flyingFrom} -{params?.flyingTo}
                              </h3>
                              {flightListLoading ? (
                                <div className="container return-flt p-0 flight-section ">
                                  <div className="flight-loader-container">
                                    <div class="flight-loader">
                                      <div className="row mt-3">
                                        <Spin />
                                      </div>
                                      <br />
                                      Loading to flights
                                    </div>
                                  </div>
                                </div>
                              ) : flightsData?.data ? (
                                <FlightReturn
                                  footer={false}
                                  flightsData={flightsData}
                                  returenFlightsData={returenFlightsData}
                                  setSelectFlight={setSelectFlight}
                                  selectFlight={selectFlight}
                                />
                              ) : (
                                <div className="container return-flt p-0 flight-section d-flex justify-content-center ">
                                  <h6 className="mt-2">
                                    {" "}
                                    No flights available
                                  </h6>
                                </div>
                              )}
                            </>
                          )}
                        </section>

                        <section className="hotel_suggestion">
                          <HotelAndCabs
                            footer={false}
                            detialsPage
                            cabData={cabData}
                            hotelLoader={hotelLoader}
                            hotelData={hotelData}
                            setHotalArr={selectHotel}
                            selecthotelsArr={selecthotelsArr}
                            setSelectCabs={setSelectCabs}
                            selectCabs={selectCabs}
                            PackageCategoryData = {PackageCategoryData}
                            initialHotels = {initialHotels}
                            setInitialHotels = {setInitialHotels}
                          />
                        </section>
                      </div>

                      {PackageCategoryData?.itenarary?.length > 0 && (
                        <div className="itnry px-3">
                          <h5>ITINERARY</h5>
                          <div className="row">
                            <div className="col-md-1 d-none d-lg-block">
                              <div className="lining_day">
                                {PackageCategoryData?.itenarary?.map((item) => (
                                  <div
                                    className={`day_circle ${item?.day !== 1 ? "circle1" : ""
                                      }`}
                                  >
                                    Day {item?.day}
                                  </div>
                                ))}
                                {/* <div className="day_circle">Day 1</div>
                                <div className="day_circle circle1">Day 2</div>
                                <div className="day_circle circle2">Day 3</div> */}
                              </div>
                            </div>
                            <div className="col-md-10">
                              {PackageCategoryData?.itenarary?.map(
                                (item, index) => (
                                  <div className="d-flex justify-content-between">
                                    <div>
                                      {item?.itineraries?.map((elm) => (
                                        <div
                                          className={`row ${index !== 0 ? "mt-4" : ""
                                            }`}
                                        >
                                          <div className="col-lg-7">
                                            <ul className="list-unstyled m-0 p-0 itineraryList">
                                              <li className="position-relative mt-4">
                                                {elm}
                                              </li>
                                            </ul>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                    <div className="mt-4">
                                      {
                                        <div className="col-lg-5">
                                          <img
                                            src={item?.image}
                                            className="trupati"
                                            alt=""
                                            width={250}
                                          />
                                        </div>
                                      }
                                    </div>
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                      <div className="ttk">
                        <div className="row mt-4">
                          <h5 className="mb-4 fs-22">Things to Know</h5>
                          <div className="col-md-6">
                            <h6 className="fs-16 font-md">
                              Dress Code to Temple
                            </h6>
                            <p className="fs-16 lh-2">
                              Gents: Kurta, Pyjama/ Dhoti with Shirt or Pancha
                              with Shirt. Ladies: Half Saree/ Chudidhar with
                              Dupatta/ Saree. Western outfit not allowed like
                              Jeans, Night pant, Track Suit etc
                            </p>
                          </div>
                          <div className="col-md-6">
                            <h6 className="fs-16 font-md">
                              Dress Code to Temple
                            </h6>
                            <p className="fs-16 lh-2">
                              Pilgrims who book for Darshan should bring the
                              printed copy of their receipt. All devotees
                              required to carry original Photo ID proof at the
                              time of reporting Not to carry Electronic gadgets
                              like Mobile, Laptop etc. Darshan tickets are
                              non-transferrable.
                            </p>
                          </div>
                        </div>

                        <div className="row mt-4">
                          <h5 className="mb-4 fs-16 font-md">
                            Age Limit for Darshan
                          </h5>
                          <div className="col-md-12">
                            {/* className="fs-16 font-md" <h6>Dress Code to Temple</h6> */}
                            <p className="fs-16 lh-2">
                              Ticket required for 12+ years. Below 12 years of
                              age, darshan is free, should be accompanied by
                              parents. The child required to carry age proof to
                              avail free entry.
                            </p>
                          </div>
                        </div>

                        <div className="row mt-4">
                          <h5 className="mb-4 fs-16 font-md">Important Note</h5>
                          <div className="col-md-12">
                            {/* className="fs-16 font-md" <h6>Dress Code to Temple</h6> */}
                            <p className="fs-16 lh-2">
                              As a tour facilitator, My Divine Trip has no
                              control or authority over the logistics of the
                              airlines and therefore we are neither responsible
                              nor liable for any loss, that a user may incur due
                              to change, rescheduling, or cancellation of
                              flights. The cost of any additional service which
                              is not only limited to airfare difference but also
                              to accommodation, transportation, and others
                              arising due to the delay, rescheduling, or
                              cancellation of flights will be borne by the
                              guest, however, we shall extend our fullest
                              support and cooperation in arranging the
                              inventory.
                            </p>
                          </div>
                        </div>

                        <div className="row mt-4">
                          <h5 className="mb-4 fs-16">Terms & Conditions</h5>
                          <div className="col-md-6">
                            <h6>Inclusions</h6>
                            <p className="lh-2">
                              Accommodation in well appointed room Meals as per
                              hotel plan All transfers & sightseeing as per
                              itinerary in an air -conditioned vehicle All toll
                              taxes , parking fees & drivers allowance
                            </p>

                            <h6>Exclusions</h6>
                            <p className="lh-2">
                              Any Kind of Personal Expenses or Optional Tours /
                              Extra Meals Ordered Monument & Museum Entrance
                              Fees for the sights mentioned in the Itinerary.
                              Anything not specifically mentioned under the head
                              “Prices included”. The Services of Vehicle
                              included tour as per the Soft or Hard drinks,
                              Starters.
                            </p>
                          </div>
                          <div className="col-md-6">
                            <h6>Cancellation Policy</h6>
                            <p className="lh-2">
                              All flight packages are a combination of three
                              components, 1. Flight Tickets, 2. Balaji Darshan
                              Pass & 3. Hotel, Cab & Others, cancellation
                              charges are different for each of these and it is
                              as per below stated for each.
                              <br /> Flight Ticket: Cancellation policy is as
                              per the airlines on your ticket. <br />
                              Balaji Darshan Pass: If a darshan pass is taken,
                              100% of the darshan pass cost is non-refundable
                              <br />
                              (The price of the darshan pass is under the sole
                              discretion of AP Tourism)
                              <br />
                              Hotel, Cab & Others: Cancellation charges will be
                              on the cost excluding flight ticket & darshan pass
                              price.
                              <br />
                              Cancellation charges per person Before 30 Days of
                              departure: 10% <br />
                              30 Days to 15 Days before departure: 20%
                              <br /> 14 Days to 7 Days before departure: 30% 6
                              Days to 2 Days before departure: 50% <br />2 Days
                              before departure: 100%
                            </p>
                          </div>
                        </div>
                      </div>
                      <div
                        class="bottomDetails position-fixed"
                        style={{ width: "100%" }}
                      >
                        <div class="flr_ftr">
                          <div class="row align-items-center">
                            <div class="position-relative d-flex align-items-center justify-content-between">
                              <div class="position-relative  d-none d-md-flex">
                                <div class="">
                                  <span class="stickyPlan me-3">
                                    {" "}
                                    {/* {PackageCategoryData?.day} DAY PLAN{" "} */}
                                    {PackageCategoryData?.night > 0
                                      ? `${PackageCategoryData?.night > 0
                                        ? `${PackageCategoryData?.night}N`
                                        : ""
                                      }${PackageCategoryData?.night > 0
                                        ? "/"
                                        : ""
                                      }${PackageCategoryData?.day > 0
                                        ? `${PackageCategoryData?.day}D`
                                        : ""
                                      } PLAN`
                                      : ""}
                                  </span>
                                </div>

                                <ul class="bottomDetails_list d-flex align-items-center list-unstyled p-0 m-0 ">
                                  <li class="position-relative">
                                    {PackageCategoryData?.flightIncluded
                                      ? "WITH FLIGHTS"
                                      : "WITHOUT FLIGHTS"}
                                  </li>
                                  {hotelCount > 0 && (
                                    <li class="position-relative">
                                      {hotelCount} HOTEL
                                    </li>
                                  )}
                                  <li class="position-relative">
                                    {PackageCategoryData?.itenarary?.length > 0
                                      ? `${PackageCategoryData?.itenarary?.length} ACTIVITY`
                                      : ""}{" "}
                                  </li>

                                  {(params?.startDate || params?.fromDate) && (
                                    <li class="position-relative">
                                      FROM{" "}
                                      {`${dateFormatterForPackages(
                                        params?.startDate || params?.fromDate,
                                        "DD MMM YY"
                                      )} 
                                      -   ${dateFormatterForPackages(
                                        params?.endDate || params?.toDate,
                                        "DD MMM YY"
                                      )}`}
                                    </li>
                                  )}
                                </ul>
                              </div>
                              <div class="priceTag ms-0 ms-md-3">
                                <div class="discountPrice d-flex align-items-center ms-0 ms-md-3 ">
                                  <div>
                                    <span class="fixPrice">
                                      {/* <span>₹ </span> */}

                                      {/* {formatToINR(
                                        totalPrice +
                                          selectFlight?.flightFrom !==
                                          "" && selectFlight?.flightTo !== ""
                                          ? parseFloat(
                                            selectFlight?.flightFrom
                                              ?.totalFare
                                          ) +
                                          parseFloat(
                                            selectFlight?.flightTo
                                              ?.totalFare
                                          )
                                          : totalPrice
                                      )} */}

                                      {
                                        formatToINR(totalPrice)
                                      }
                                      
                                    </span>
                                    {/* <span
                                      class="ms-2"
                                      style={{ color: "rgb(255, 255, 255)" }}
                                    >
                                      Per Person
                                    </span> */}
                                    {/* <span
                                      class="d-block"
                                      style={{
                                        color: "red",
                                        textDecoration: "line-through",
                                      }}
                                    >
                                      <span
                                        style={{ color: "rgb(210, 207, 207)" }}
                                      >
                                        ₹ 26,935
                                      </span>
                                    </span> */}
                                  </div>
                                  <button
                                    class="fs-16 bookNowBtn"
                                    onClick={() => createBooking()}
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
                  ) : trip === 1 ? (
                    <Flight />
                  ) : (
                    <FlightReturn />
                  )}
                  {/* className={`${tabName === "package" ? "col-12" : "col-md-9"}`} */}
                  <div
                    className={`${tabName === "package" ? "col-12" : "col-md-9"
                      }`}
                  ></div>
                </div>
              </div>
            </div>
          </Row>
        </div>
      </div>
      <Footer />
    </>
  );
}
