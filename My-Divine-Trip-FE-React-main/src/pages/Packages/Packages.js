import React, { useEffect, useState } from "react";
import { CommanFilter } from "../../components";
import { FaStar } from "react-icons/fa6";
import Footer from "../HomePage/Footer";
import { CiSearch } from "react-icons/ci";
import { BiSortAlt2 } from "react-icons/bi";
import { BsSunrise } from "react-icons/bs";
import Flight from "./flight";
import { useLocation, useNavigate } from "react-router-dom";
import { Input as TextInput } from "../../components";
import { Checkbox, Empty, Radio, Slider, Spin } from "antd";
import CommanHeader from "../../components/Common/Header";
import { FlightReturn } from "..";

import {
  Accordion,
  Button,
  Col,
  Container,
  Row,
  Offcanvas,
} from "react-bootstrap";
import "./packages.css";
import CommonMobileFilter from "../../components/Common/CommonMobileFilter";
import { checkURL, decodeQueryData, navigateWithParam } from "../../utils";
import userRouteMap from "../../routeControl/userRouteMap";
import FlightIndex from "./flightIndex";
import { useSelector } from "react-redux";
import { getCityData } from "../../redux/AuthSlice/index.slice";

export default function Packages({
  PackageCategoryData,
  hotelData,
  placeLoader,
  placeData,
  setSearchCity,
  categoryLoader,
  themesData,
  setSearchCategory,
  getFilterValue,
  loading,
  hotelArr,
  filtersValue,
  setFiltersValue,
  setFlightType,
  flightType,
  setState,
  state,
  onSubmit,
  setPAXValue,
  paxValue,
  themesValue,
  priceArr,
  setCallFlightApi,
  callFlightApi,
  flightFilterValues,
  setFlightFilterValues,
  setFlightArr,
  flightArr,
  setTabName,
  tabName,
  onCallPackageApi,
}) {
  const location = useLocation();
  const searchParams = location?.search
    ? decodeQueryData(location?.search)
    : "";
  const [showFirst, setShowFirst] = useState(false);
  const [showSecond, setShowSecond] = useState(false);
  const navigate = useNavigate();

  const [trip, setTrip] = useState(searchParams?.trip || "1");
  const [airlineData, setAirLineData] = useState([]);
  const handleFirstClose = () => setShowFirst(false);
  const handleFirstShow = () => setShowFirst(true);

  const handleSecondClose = () => setShowSecond(false);
  const handleSecondShow = () => setShowSecond(true);
  const [apiBtnLoading, setApiBtnLoading] = useState(false);

  const cityData = useSelector(getCityData);

  const stopsArr = [
    {
      id: "nonstop",
      value: "Nonstop",
    },
    {
      id: "1stop",
      value: "1 Stop",
    },
    {
      id: "2stop",
      value: "2 Stop",
    },
  ];
  const departureTimeArr = [
    {
      id: 1,
      departureTimeStart: "00:00:00",
      departureTimeEnd: "00:00:00",
      value: "All Time",
    },
    {
      id: 2,
      departureTimeStart: "08:00:00",
      departureTimeEnd: "14:00:00",
      value: "Morning 8AM",
    },
    {
      id: 3,
      departureTimeStart: "14:00:00",
      departureTimeEnd: "20:00:00",
      value: "Afternoon 2PM",
    },
    {
      id: 4,
      departureTimeStart: "20:00:00",
      departureTimeEnd: "02:00:00",
      value: "Evening 8PM",
    },
  ];

  function formatToINR(price) {
    const roundedPrice = Math.round(price);
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(roundedPrice);
  }

  

  const onNavigate = (item) => {
    let obj = {
      tabName: "package",
      id: item?.id,
      name: item?.name,
      overview: item?.overview,
      adult: paxValue?.adult,
      child: paxValue.children,
      infants: paxValue?.infants,
      startDate: searchParams?.fromDate || "",
      endDate: searchParams?.toDate || "",
      flyingFrom: searchParams?.flyingFrom,
      flyingTo: searchParams?.flyingTo,
      flightType: searchParams?.flightType,
      flyingToID: searchParams?.flyingToID,
      flyingFromID: searchParams?.flyingFromID,
    };

    if (item?.flightIncluded) {
      console.log(cityData);
      obj.flightType = "2";
      // obj.flyingFrom = item?.cities[0]?.cityId?.name;
      // obj.flyingTo = item?.cities[item?.cities?.length - 1]?.cityId?.name;

      obj.flyingFrom = cityData?.rows?.find(c => c.id == obj?.flyingFromID)?.name;
      obj.flyingTo = cityData?.rows?.find(c => c.id == obj?.flyingToID)?.name;

      obj.flightStops = item?.flightStops;
      if (item?.departureFlightTime) {
        obj.preferredDepartureTimeMorning = item?.departureFlightTime;
      }
      if (item?.arrivalFlightTime) {
        obj.preferredArrivalTimeAfternoon = item?.arrivalFlightTime;
      }
    } else {
      obj.flightType = "3";
    }
    navigateWithParam(obj, navigate, userRouteMap.PACKAGESELECTIONOPTION.path);
  };

  useEffect(() => {
    if (searchParams?.tabName) {
      setTabName(searchParams?.tabName);
    }
  }, []);

  return (
    <>
      <div className="">
        <CommanHeader setTabKey={setTabName} />
      </div>

      <div className="container" id="top">
        <div className="tab_content p-0">
          <Offcanvas show={showFirst}>
            <Offcanvas.Header>
              <Offcanvas.Title>
                {state?.tabName === "package"
                  ? "Package Filter"
                  : "Flight Filter"}
              </Offcanvas.Title>
              <Button
                variant="close"
                onClick={handleFirstClose}
                aria-label="Close"
              ></Button>
            </Offcanvas.Header>
            <Offcanvas.Body className="pt-0">
              <div className="row">
                <div className="col-lg-3">
                  {tabName === "package" ? (
                    <Accordion defaultActiveKey="0">
                      <Accordion.Item eventKey="0" className="px-2">
                        <Accordion.Header>Duration</Accordion.Header>
                        <Accordion.Body>
                          <Slider
                            range
                            defaultValue={[1, 11]}
                            min={1}
                            max={11}
                            className="rangeSlider"
                            onChange={(e) =>
                              setFiltersValue({
                                ...filtersValue,
                                nightFrom: e[0] > 0 ? e[0] : "",
                                nightTo: e[1] > 0 ? e[1] : "",
                              })
                            }
                          />
                          <div className="d-flex justify-content-between">
                            <span>1N</span> <span>11N</span>
                          </div>
                        </Accordion.Body>
                      </Accordion.Item>
                      <Accordion.Item eventKey="1" className="px-2">
                        <Accordion.Header alwaysOpen>
                          Hotel Category
                        </Accordion.Header>
                        <Accordion.Body>
                          <div className="row g-2 mt-2 w-25 pe-auto">
                            {hotelData?.length > 0 &&
                              hotelData?.map((item, index) => (
                                <div
                                  className="col mt-3 mt-md-0"
                                  onClick={() =>
                                    getFilterValue("hotel", item?.starts)
                                  }
                                  key={index}
                                >
                                  <div
                                    className="time text-center"
                                    style={{
                                      backgroundColor: hotelArr.includes(
                                        item?.id
                                      )
                                        ? "#e6b821"
                                        : "",
                                    }}
                                  >
                                    <div>{item?.starts}</div>
                                    <div>
                                      <FaStar />
                                    </div>
                                    <div>({item?.number})</div>
                                  </div>
                                </div>
                              ))}
                          </div>
                          {!hotelData?.length > 0 && (
                            <div className="d-flex"> No Hotel Found</div>
                          )}
                        </Accordion.Body>
                      </Accordion.Item>
                      <Accordion.Item eventKey="2" className="px-2">
                        <Accordion.Header>Budget</Accordion.Header>
                        <Accordion.Body>
                          <Slider
                            range
                            value={[
                              filtersValue?.pricefrom,
                              filtersValue?.priceTo,
                            ]}
                            min={15000}
                            max={135000}
                            onChange={(e) =>
                              setFiltersValue({
                                ...filtersValue,
                                pricefrom: e[0] > 0 ? e[0] : "",
                                priceTo: e[1] > 0 ? e[1] : "",
                              })
                            }
                            className="rangeSlider"
                          />
                          <div className="d-flex justify-content-between mb-3">
                            <span>{formatToINR(filtersValue?.pricefrom)}</span>{" "}
                            <span>{formatToINR(filtersValue?.priceTo)}</span>
                          </div>
                          {priceArr?.map((item, index) => (
                            <div className="d-flex justify-content-between align-items-center my-2">
                              <div className="d-flex align-items-center">
                                <Checkbox
                                  value={item?.id}
                                  checked={
                                    item?.priceTo === filtersValue?.priceTo
                                  }
                                  onChange={(e) => getFilterValue("budget", e)}
                                />
                                <span className="ms-2">
                                  {`${
                                    index === 0
                                      ? ""
                                      : formatToINR(item?.priceTo)
                                  }${
                                    index === priceArr.length - 1
                                      ? ""
                                      : ` ${
                                          index === 0 ? "" : "-"
                                        } ${formatToINR(item?.pricefrom)}`
                                  }`}
                                </span>
                              </div>
                              <span>({item?.count})</span>
                            </div>
                          ))}
                        </Accordion.Body>
                      </Accordion.Item>

                      <Accordion.Item eventKey="3" className="px-2">
                        <Accordion.Header>Places</Accordion.Header>
                        <Accordion.Body>
                          <div className="position-relative">
                            <TextInput
                              placeHolder="Search Places"
                              name="place"
                              type="text"
                              className="mb-2"
                              onChange={(e) =>
                                e.target.value.length >= 3
                                  ? setSearchCity(e.target.value)
                                  : setSearchCity("")
                              }
                            />
                            <span
                              style={{
                                right: "0px",
                                top: "10px",
                                paddingRight: "7px",
                              }}
                              className="position-absolute"
                            >
                              <CiSearch
                                style={{ width: "30px", height: "25px" }}
                              />
                            </span>
                          </div>

                          {placeLoader ? (
                            <Spin />
                          ) : (
                            placeData?.map((item) => (
                              <div className="d-flex justify-content-between align-items-center my-1 gap2">
                                <div className="d-flex align-items-center">
                                  <Checkbox
                                    value={item?.id}
                                    checked={item?.id === filtersValue?.byCity}
                                    onChange={(e) =>
                                      getFilterValue("places", e)
                                    }
                                  />
                                  <span className="ms-2">{item?.name}</span>
                                </div>
                                <span>({item?.packageCount})</span>
                              </div>
                            ))
                          )}
                        </Accordion.Body>
                      </Accordion.Item>
                      <Accordion.Item eventKey="4" className="px-2">
                        <Accordion.Header>Themes</Accordion.Header>
                        <Accordion.Body>
                          <div className="position-relative">
                            <TextInput
                              placeHolder="Search Themes"
                              onChange={(e) =>
                                e.target.value.length >= 3
                                  ? setSearchCategory(e.target.value)
                                  : setSearchCategory("")
                              }
                              name="user"
                              type="text"
                              className="mb-2"
                            />
                            <span
                              style={{
                                right: "0px",
                                top: "10px",
                                paddingRight: "7px",
                              }}
                              className="position-absolute"
                            >
                              <CiSearch
                                style={{ width: "30px", height: "25px" }}
                              />
                            </span>
                          </div>

                          {categoryLoader ? (
                            <Spin />
                          ) : (
                            themesData?.map((item) => (
                              <div className="d-flex justify-content-between align-items-center my-1 gap-0">
                                <div className="d-flex align-items-center">
                                  <Checkbox
                                    value={item?.id}
                                    checked={
                                      item?.id === filtersValue?.categoryId
                                    }
                                    onChange={(e) =>
                                      getFilterValue("themes", e)
                                    }
                                  />
                                  <span className="ms-2">{item?.name}</span>
                                </div>
                                <span>({item?.packageCount})</span>
                              </div>
                            ))
                          )}
                        </Accordion.Body>
                      </Accordion.Item>
                    </Accordion>
                  ) : (
                    <>
                      <Accordion
                        className="accordion-second"
                        defaultActiveKey="0"
                      >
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
                              defaultValue={[
                                parseFloat(flightFilterValues?.minPrice),
                                parseFloat(flightFilterValues?.maxPrice),
                              ]}
                              range
                              min={200}
                              max={7000}
                              className="rangeSlider"
                              onChange={(e) =>
                                setFlightFilterValues({
                                  ...flightFilterValues,
                                  minPrice: e[0] > 0 ? e[0] : "",
                                  maxPrice: e[1] > 0 ? e[1] : "",
                                })
                              }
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
                              defaultValue={[
                                parseFloat(flightFilterValues?.startDuration),
                                parseFloat(flightFilterValues?.endDuration),
                              ]}
                              range
                              min={1}
                              max={60}
                              className="rangeSlider"
                              onChange={(e) =>
                                setFlightFilterValues({
                                  ...flightFilterValues,
                                  startDuration: e[0] > 0 ? e[0] : "",
                                  endDuration: e[1] > 0 ? e[1] : "",
                                })
                              }
                            />
                          </Accordion.Body>
                        </Accordion.Item>

                        <Accordion.Item
                          eventKey="3"
                          className="stop_filter px-2"
                        >
                          <Accordion.Header>Stops</Accordion.Header>
                          <Accordion.Body>
                            {stopsArr?.map((item) => (
                              <div className="d-flex justify-content-between align-items-center my-1">
                                <div className="d-flex align-items-center">
                                  <Checkbox
                                    type="Checkbox"
                                    value={item?.id}
                                    checked={
                                      item?.id === flightFilterValues?.stops
                                    }
                                    onChange={(e) => {
                                      if (e?.target?.checked) {
                                        setFlightFilterValues({
                                          ...flightFilterValues,
                                          stops: e.target.value,
                                        });
                                      }
                                    }}
                                  />
                                  <span className="ms-2">{item?.value}</span>
                                </div>
                                {/* <span>₹3200</span> */}
                              </div>
                            ))}
                          </Accordion.Body>
                        </Accordion.Item>

                        <Accordion.Item
                          eventKey="4"
                          className="departure_fillter px-2"
                        >
                          <Accordion.Header>Departure Time</Accordion.Header>
                          <Accordion.Body>
                            <div className="row">
                              {departureTimeArr?.map((item) => (
                                <div className="col-6">
                                  <div
                                    className="time"
                                    style={{
                                      backgroundColor:
                                        item.id === flightFilterValues?.id
                                          ? "#e6b821"
                                          : "",
                                      cursor: "pointer",
                                    }}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      setFlightFilterValues({
                                        ...flightFilterValues,
                                        id: item?.id,
                                        departureTimeStart:
                                          item?.departureTimeStart,
                                        departureTimeEnd:
                                          item?.departureTimeEnd,
                                      });
                                    }}
                                  >
                                    <div className="text-center">
                                      <BsSunrise />
                                    </div>
                                    <div className="text-center">
                                      {item?.value}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </Accordion.Body>
                        </Accordion.Item>
                        <Accordion.Item
                          eventKey="5"
                          className="stop_filter px-2"
                        >
                          <Accordion.Header>Airlines</Accordion.Header>
                          <Accordion.Body>
                            {airlineData?.filters?.length > 0 ? (
                              airlineData?.filters?.map((item) => (
                                <div className="d-flex justify-content-between align-items-center my-1">
                                  <div className="d-flex align-items-center">
                                    <Checkbox
                                      type="Checkbox"
                                      onClick={() =>
                                        getFilterValue(
                                          "flight",
                                          item?.airlineCode
                                        )
                                      }
                                      value={item?.airlineCode}
                                      checked={flightArr.includes(
                                        item?.airlineCode
                                      )}
                                    />
                                    <span className="ms-2">
                                      {item?.airlineName}
                                    </span>
                                  </div>
                                  <span>{formatToINR(item?.priceStarts)}</span>
                                </div>
                              ))
                            ) : (
                              <div className="d-flex align-items-center">
                                No Data
                              </div>
                            )}
                          </Accordion.Body>
                        </Accordion.Item>
                        {/* <a
                      className="showMoreBtn text-decoration-none d-block mt-3"
                      href="#top"
                    >
                      Show more results
                    </a> */}
                      </Accordion>
                    </>
                  )}
                </div>
              </div>
            </Offcanvas.Body>
          </Offcanvas>

          <div
            className="tab-content d-none d-md-block"
            id="myTabContent"
            style={{ position: "sticky", top: "15px", zIndex: "99" }}
          >
            <div className="packageFilter">
              <CommanFilter
                onSubmit={onSubmit}
                setTrip={setTrip}
                search
                trip={trip}
                packageFilter={tabName === "package"}
                setPAXValue={setPAXValue}
                paxValue={paxValue}
                handleFirstClose={handleFirstClose}
                setFlightType={setFlightType}
                flightType={flightType || "2"}
                setState={setState}
                state={state}
                btnLoading={apiBtnLoading}
              />
            </div>
          </div>
          {/* ==For Mobile== */}

          <Offcanvas
            show={showSecond}
            placement="bottom"
            className="rounded-top"
          >
            <Offcanvas.Header>
              <Offcanvas.Title>Packages</Offcanvas.Title>
              <Button
                variant="close"
                onClick={handleSecondClose}
                aria-label="Close"
              ></Button>
            </Offcanvas.Header>
            <Offcanvas.Body>
              <div className="mobilePackageFilter">
                <CommonMobileFilter
                  onCallPackageApi={onCallPackageApi}
                  type="package"
                  setTrip={setTrip}
                  handleClose={handleSecondClose}
                  search
                  setState={setState}
                  state={state}
                  trip={trip}
                  packageFilter={tabName === "package"}
                  setPAXValue={setPAXValue}
                  paxValue={paxValue}
                  setFlightType={setFlightType}
                  flightType={flightType}
                  setCallFlightApi={setCallFlightApi}
                  callFlightApi={callFlightApi}
                />
              </div>
            </Offcanvas.Body>
          </Offcanvas>

          <div className="row ">
            <div className="col-lg-3 d-none d-md-block mt-3">
              {tabName === "package" ? (
                <Accordion defaultActiveKey="0">
                  <Accordion.Item eventKey="0" className="px-2">
                    <Accordion.Header>Duration</Accordion.Header>
                    <Accordion.Body>
                      <Slider
                        range
                        defaultValue={[1, 11]}
                        min={1}
                        max={11}
                        className="rangeSlider"
                        onChange={(e) =>
                          setFiltersValue({
                            ...filtersValue,
                            nightFrom: e[0] > 0 ? e[0] : "",
                            nightTo: e[1] > 0 ? e[1] : "",
                          })
                        }
                      />
                      <div className="d-flex justify-content-between">
                        <span>1N</span> <span>11N</span>
                      </div>
                    </Accordion.Body>
                  </Accordion.Item>
                  <Accordion.Item eventKey="1" className="px-2">
                    <Accordion.Header alwaysOpen>
                      Hotel Category
                    </Accordion.Header>
                    <Accordion.Body>
                      <div
                        className="row g-2 mt-2  pe-auto"
                        style={{ width: "fit-content" }}
                      >
                        {hotelData?.length > 0 &&
                          hotelData?.map((item, index) => (
                            <div
                              className="col  mt-3 mt-md-0"
                              onClick={() =>
                                getFilterValue("hotel", item?.starts)
                              }
                              key={index}
                            >
                              <div
                                className="time text-center px-2"
                                style={{
                                  backgroundColor: hotelArr.includes(
                                    item?.starts
                                  )
                                    ? "#e6b821"
                                    : "",
                                }}
                              >
                                <div>{item?.starts}</div>
                                <div>
                                  <FaStar />
                                </div>
                                <div>({item?.number})</div>
                              </div>
                            </div>
                          ))}
                      </div>
                      {!hotelData?.length > 0 && (
                        <div className="d-flex"> No Hotel Found</div>
                      )}
                    </Accordion.Body>
                  </Accordion.Item>
                  <Accordion.Item eventKey="2" className="px-2">
                    <Accordion.Header>Budget</Accordion.Header>
                    <Accordion.Body>
                      <Slider
                        range
                        defaultValue={[15000, 135000]}
                        // value={[filtersValue?.pricefrom, filtersValue?.priceTo]}
                        min={15000}
                        max={135000}
                        onChange={(e) =>
                          setFiltersValue({
                            ...filtersValue,
                            pricefrom: e[0] > 0 ? e[0] : "",
                            priceTo: e[1] > 0 ? e[1] : "",
                          })
                        }
                        className="rangeSlider"
                      />
                      <div className="d-flex justify-content-between mb-3">
                        <span>
                          {filtersValue?.pricefrom
                            ? formatToINR(filtersValue?.pricefrom)
                            : formatToINR(15000)}
                        </span>{" "}
                        <span>
                          {filtersValue?.priceTo
                            ? formatToINR(filtersValue?.priceTo)
                            : formatToINR(135000)}
                        </span>
                      </div>
                      {priceArr?.map((item, index) => (
                        <div className="d-flex justify-content-between align-items-center my-2">
                          <div className="d-flex align-items-center">
                            <Checkbox
                              value={item?.id}
                              checked={item?.priceTo === filtersValue?.priceTo}
                              onChange={(e) => getFilterValue("budget", e)}
                            />
                            <span className="ms-2">
                              {`${
                                index === 0 ? "" : formatToINR(item?.priceTo)
                              }${
                                index === priceArr.length - 1
                                  ? ""
                                  : ` ${index === 0 ? "" : "-"} ${formatToINR(
                                      item?.pricefrom
                                    )}`
                              }`}
                            </span>
                          </div>
                          <span>({item?.count})</span>
                        </div>
                      ))}

                      {/* <div className="d-flex justify-content-between align-items-center my-2">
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
                      </div> */}
                    </Accordion.Body>
                  </Accordion.Item>

                  <Accordion.Item eventKey="3" className="px-2">
                    <Accordion.Header>Places</Accordion.Header>
                    <Accordion.Body>
                      <div className="position-relative">
                        <TextInput
                          placeHolder="Search Places"
                          name="place"
                          type="text"
                          className="mb-2"
                          onChange={(e) =>
                            e.target.value.length >= 3
                              ? setSearchCity(e.target.value)
                              : setSearchCity("")
                          }
                        />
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

                      {/* <Radio.Group
                        className="flex-column w-100"
                        onChange={(e) => getFilterValue("places", e)}
                        value={parseFloat(searchParams?.flyingToID)}
                      > */}
                      {placeLoader ? (
                        <Spin />
                      ) : (
                        placeData?.map((item) => (
                          <div className="d-flex justify-content-between align-items-center my-1 gap2">
                            <div className="d-flex align-items-center">
                              <Checkbox
                                value={item?.id}
                                checked={item?.id === filtersValue?.byCity}
                                onChange={(e) => getFilterValue("places", e)}
                              />
                              <span className="ms-2">{item?.name}</span>
                            </div>
                            <span>({item?.packageCount})</span>

                            {/* <div className="d-flex justify-content-between ">
                              <Radio value={item?.id}>
                                <div className="d-flex">
                                  <span className="">{item?.name}</span>
                                  <span>({item?.packageCount})</span>
                                </div>
                              </Radio>
                            </div> */}
                          </div>
                        ))
                      )}
                      {/* </Radio.Group> */}
                    </Accordion.Body>
                  </Accordion.Item>
                  <Accordion.Item eventKey="4" className="px-2">
                    <Accordion.Header>Themes</Accordion.Header>
                    <Accordion.Body>
                      <div className="position-relative">
                        <TextInput
                          placeHolder="Search Themes"
                          onChange={(e) =>
                            e.target.value.length >= 3
                              ? setSearchCategory(e.target.value)
                              : setSearchCategory("")
                          }
                          name="user"
                          type="text"
                          className="mb-2"
                        />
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
                      {/* <Checkbox.Group
                        className="flex-column w-100"
                        // onChange={(e) => getFilterValue("themes", e)}

                        onChange={(e) => console.log("e", e)}
                      > */}
                      {categoryLoader ? (
                        <Spin />
                      ) : (
                        themesData?.map((item) => (
                          <div className="d-flex justify-content-between align-items-center my-1 gap-0">
                            <div className="d-flex align-items-center">
                              <Checkbox
                                value={item?.id}
                                checked={item?.id === filtersValue?.categoryId}
                                onChange={(e) => getFilterValue("themes", e)}
                              />
                              <span className="ms-2">{item?.name}</span>
                            </div>
                            <span>({item?.packageCount})</span>
                          </div>
                        ))
                      )}
                      {/* </Checkbox.Group> */}
                    </Accordion.Body>
                  </Accordion.Item>
                  {/* <a
                    class="showMoreBtn text-decoration-none d-block mt-3"
                    href="#top"
                  >
                    Show more results
                  </a> */}
                </Accordion>
              ) : (
                <>
                  <p className="price_filter px-3">Filters</p>
                  <Accordion className="accordion-second" defaultActiveKey="0">
                    <Accordion.Item eventKey="1" className="price_filter px-2">
                      <Accordion.Header>Price</Accordion.Header>
                      <Accordion.Body>
                        <div>
                          <span>₹200</span> - <span>₹7000</span>
                        </div>
                        <Slider
                          range
                          min={200}
                          max={7000}
                          // defaultValue={[200, 1400]}
                          className="rangeSlider"
                          onChange={(e) =>
                            setFlightFilterValues({
                              ...flightFilterValues,
                              minPrice: e[0] > 0 ? e[0] : "",
                              maxPrice: e[1] > 0 ? e[1] : "",
                            })
                          }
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
                          min={1}
                          max={60}
                          className="rangeSlider"
                          onChange={(e) =>
                            setFlightFilterValues({
                              ...flightFilterValues,
                              startDuration: e[0] > 0 ? e[0] : "",
                              endDuration: e[1] > 0 ? e[1] : "",
                            })
                          }
                        />
                      </Accordion.Body>
                    </Accordion.Item>

                    <Accordion.Item eventKey="3" className="stop_filter px-2">
                      <Accordion.Header>Stops</Accordion.Header>
                      <Accordion.Body>
                        {stopsArr?.map((item) => (
                          <div className="d-flex justify-content-between align-items-center my-1">
                            <div className="d-flex align-items-center">
                              <Checkbox
                                type="Checkbox"
                                value={item?.id}
                                checked={item?.id === flightFilterValues?.stops}
                                onChange={(e) => {
                                  if (e?.target?.checked) {
                                    setFlightFilterValues({
                                      ...flightFilterValues,
                                      stops: e.target.value,
                                    });
                                  }
                                }}
                              />
                              <span className="ms-2">{item?.value}</span>
                            </div>
                            {/* <span>₹3200</span> */}
                          </div>
                        ))}
                      </Accordion.Body>
                    </Accordion.Item>

                    <Accordion.Item
                      eventKey="4"
                      className="departure_fillter px-2"
                    >
                      <Accordion.Header>Departure Time</Accordion.Header>
                      <Accordion.Body>
                        <div className="row">
                          {departureTimeArr?.map((item) => (
                            <div className="col-6">
                              <div
                                className="time"
                                style={{
                                  backgroundColor:
                                    item.id === flightFilterValues?.id
                                      ? "#e6b821"
                                      : "",
                                  cursor: "pointer",
                                }}
                                onClick={(e) => {
                                  e.preventDefault();
                                  setFlightFilterValues({
                                    ...flightFilterValues,
                                    id: item?.id,
                                    departureTimeStart:
                                      item?.departureTimeStart,
                                    departureTimeEnd: item?.departureTimeEnd,
                                  });
                                }}
                              >
                                <div className="text-center">
                                  <BsSunrise />
                                </div>
                                <div className="text-center">{item?.value}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </Accordion.Body>
                    </Accordion.Item>
                    <Accordion.Item eventKey="5" className="stop_filter px-2">
                      <Accordion.Header>Airlines</Accordion.Header>
                      <Accordion.Body>
                        {airlineData?.filters?.length > 0 ? (
                          airlineData?.filters?.map((item) => (
                            <div className="d-flex justify-content-between align-items-center my-1">
                              <div className="d-flex align-items-center">
                                <Checkbox
                                  type="Checkbox"
                                  onClick={() =>
                                    getFilterValue("flight", item?.airlineCode)
                                  }
                                  value={item?.airlineCode}
                                  checked={flightArr.includes(
                                    item?.airlineCode
                                  )}
                                  // onChange={(e) => {
                                  //   if (e?.target?.checked) {
                                  //     let arr = [];
                                  //     arr.push(e.target.value);
                                  //     setFlightArr(arr);
                                  //     // setFlightFilterValues({
                                  //     //   ...flightFilterValues,
                                  //     //   airlineCode: e.target.value,
                                  //     // });
                                  //   }
                                  // }}
                                />
                                <span className="ms-2">
                                  {item?.airlineName}
                                </span>
                              </div>
                              <span>{formatToINR(item?.priceStarts)}</span>
                            </div>
                          ))
                        ) : (
                          <div className="d-flex align-items-center">
                            No Data
                          </div>
                        )}

                        {/* <div className="d-flex justify-content-between align-items-center my-1">
                          <div className="d-flex align-items-center">
                            <Checkbox type="Checkbox" />
                            <span className="ms-2">1 Stop</span>
                          </div>
                          <span>₹2500</span>
                        </div> */}

                        {/* <div className="d-flex justify-content-between align-items-center my-1">
                          <div className="d-flex align-items-center">
                            <Checkbox type="Checkbox" />
                            <span className="ms-2">2+ Stops</span>
                          </div>
                          <span>₹1800</span>
                        </div> */}
                      </Accordion.Body>
                    </Accordion.Item>
                    {/* <a
                      className="showMoreBtn text-decoration-none d-block mt-3"
                      href="#top"
                    >
                      Show more results
                    </a> */}
                  </Accordion>
                </>
              )}
            </div>

            <div className="col-lg-9">
              {tabName === "package" ? (
                <>
                  {/* ==For Mobile== */}
                  <div className=" d-block d-md-none">
                    <Container
                      className="header-flt-bkg rounded"
                      style={{
                        background: "#F2F2F2",
                        border: "1px solid #D8D8D8",
                      }}
                    >
                      <Row className="align-items-center py-2">
                        <Col xs={2}>
                          <img src="assets\images\icn\back-btn.png" alt="" />
                        </Col>

                        <Col xs={8}>
                          <div className="">
                            <p className="mb-0 fw-semibold">
                              {state?.flyingFrom && (
                                <>
                                  {" "}
                                  <span> {state?.flyingFrom}</span> to
                                </>
                              )}
                              <span>{state?.flyingTo}</span>
                            </p>
                            <p className="mb-0">
                              {state?.fromDate
                                ? `${state?.fromDate}-${state?.toDate}|`
                                : ""}
                              {state?.package && `${state?.package}|`}
                              {`${
                                parseFloat(state?.adult) > 0
                                  ? `${state?.adult} Adults`
                                  : ""
                              }|${
                                parseFloat(state?.children || state?.child) > 0
                                  ? `${state?.children || state?.child} Child`
                                  : ""
                              }|${
                                parseFloat(state?.infants) > 0
                                  ? `${state?.infants} Infants`
                                  : ""
                              } `}
                            </p>
                          </div>
                        </Col>
                        <Col xs={2} className="text-end">
                          <Button
                            className="bg-transparent border-0 px-0"
                            onClick={handleSecondShow}
                          >
                            <img
                              src="assets\images\icn\filter-iconv2.png"
                              alt=""
                            />
                          </Button>
                        </Col>
                      </Row>
                    </Container>
                  </div>
                  {loading ? (
                    <div className="d-flex justify-content-center mt-5">
                      <Spin />
                    </div>
                  ) : (
                    <div className="packages">
                      <div className="row my-3">
                        <div className="col-6">
                          <span className="fs-18">
                            <span className="bold_light">
                              {PackageCategoryData?.rows?.length} Places Found
                            </span>{" "}
                            in India
                          </span>
                        </div>
                        <div className="col-6 text-end d-md-none d-block">
                          <span className="srt_btn">
                            <span className="d-flex align-items-center fs-5">
                              <BiSortAlt2 />
                            </span>
                            <span onClick={handleFirstShow}>Filter</span>
                          </span>
                        </div>
                      </div>
                      <hr />
                      {PackageCategoryData?.rows?.length > 0 ? (
                        <div className="row">
                          {PackageCategoryData?.rows?.map((item) => (
                            <div
                              className="col-lg-4 mt-3"
                              onClick={() => onNavigate(item)}
                            >
                              <div className="vacation_card border rounded">
                                <div className="vcimg_wrapper">
                                  <img
                                    src={
                                      checkURL(item?.images)
                                        ? item?.images
                                        : "assets/images/noProducts.jpg"
                                    }
                                    className="img-fluid crd-img"
                                    alt=""
                                  />
                                </div>
                                {/* <div className="tags">
                                  <span className="offr">BEST SELLER</span>
                                  <span className="hrt">
                                    <CiHeart />
                                  </span>
                                </div> */}
                                <div className="head p-3">
                                  <div className="text-secondary d-flex">
                                    {item?.cities?.map((item, index) => {
                                      return (
                                        <p
                                          className={`fs-14 mb-0 ${
                                            index !== 0 && "ms-3"
                                          }`}
                                        >
                                          {item?.night}N/{item?.day}D{" "}
                                          {item?.cityId?.name}
                                        </p>
                                      );
                                    })}
                                  </div>
                                  <h6 className="my-2 bold_light">
                                    <span className="hover_line text-truncate d-block">
                                      {item?.name}
                                    </span>
                                  </h6>
                                  {item?.itenarary?.length > 0 && (
                                    <div className="d-flex mt-2 gap-3">
                                      <ul>
                                        {item?.itenarary?.map((items) => (
                                          <li>
                                            {items?.itineraries?.length > 0
                                              ? items?.itineraries[0]
                                              : "-"}
                                          </li>
                                        ))}
                                        {/* <li>3 Star Hotel</li>
                                      <li>Airport Transfers</li> */}
                                      </ul>

                                      {/* <ul>
                                      <li>Airport Pickup & Drop</li>
                                      <li>1 Activity</li>
                                      <li>Selected Meals</li>
                                    </ul> */}
                                    </div>
                                  )}
                                  <h6 className="d-flex justify-content-between align-items-center mb-0">
                                    <span className="btn_crd">
                                      {item?.night}N/{item?.day}D
                                    </span>
                                    {item?.basePrice ? (
                                      <span>
                                        <small className="text-secondary me-2">
                                          From
                                        </small>
                                        {`₹${item?.basePrice}`}
                                      </span>
                                    ) : (
                                      <span>
                                        <small className="text-secondary me-2">
                                          From
                                        </small>
                                        {`₹ 0`}
                                      </span>
                                    )}
                                  </h6>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <Empty />
                      )}
                    </div>
                  )}
                  {/* <a
                    class="showMoreBtn text-center text-decoration-none d-block mt-5"
                    href="#top"
                  >
                    Show more results
                  </a> */}
                </>
              ) : (
                <>
                  <>
                    {/* ==For Mobile== */}
                    <div className=" d-block d-md-none">
                      <Container
                        className="header-flt-bkg rounded"
                        style={{
                          background: "#F2F2F2",
                          border: "1px solid #D8D8D8",
                        }}
                      >
                        <Row className="align-items-center py-2">
                          <Col xs={2}>
                            <img src="assets\images\icn\back-btn.png" alt="" />
                          </Col>

                          <Col xs={8}>
                            <div className="">
                              <p className="mb-0 fw-semibold">
                                {state?.flyingFrom && (
                                  <>
                                    {" "}
                                    <span> {state?.flyingFrom}</span> to
                                  </>
                                )}{" "}
                                <span>{state?.flyingTo}</span>
                              </p>
                              <p className="mb-0">
                                {state?.fromDate
                                  ? `${state?.fromDate} - ${state?.toDate} | `
                                  : ""}{" "}
                                {`${
                                  parseFloat(state?.adult) > 0
                                    ? `${state?.adult} Adults`
                                    : ""
                                }${
                                  parseFloat(state?.children || state?.child) >
                                  0
                                    ? ` | ${
                                        state?.children || state?.child
                                      } Child`
                                    : ""
                                }${
                                  parseFloat(state?.infants) > 0
                                    ? `| ${state?.infants} Infants`
                                    : ""
                                } `}
                              </p>
                            </div>
                          </Col>
                          <Col xs={2} className="text-end">
                            <Button
                              className="bg-transparent border-0 px-0"
                              onClick={handleSecondShow}
                            >
                              <img
                                src="assets\images\icn\filter-iconv2.png"
                                alt=""
                              />
                            </Button>
                          </Col>
                        </Row>
                      </Container>
                    </div>
                    {loading ? (
                      <div className="d-flex justify-content-center mt-5">
                        <Spin />
                      </div>
                    ) : (
                      <div className="packages">
                        <div className="d-flex justify-content-end d-md-none d-block">
                          <span className="srt_btn">
                            <span className="d-flex align-items-center fs-5">
                              <BiSortAlt2 />
                            </span>
                            <span onClick={handleFirstShow}>Filter</span>
                          </span>
                        </div>
                      </div>
                    )}
                    {/* <a
                    class="showMoreBtn text-center text-decoration-none d-block mt-5"
                    href="#top"
                  >
                    Show more results
                  </a> */}
                  </>

                  <FlightIndex
                    setApiBtnLoading={setApiBtnLoading}
                    setState={setState}
                    setTrip={setTrip}
                    trip={trip}
                    setPAXValue={setPAXValue}
                    paxValue={paxValue}
                    handleFirstClose={handleFirstClose}
                    tabName={tabName}
                    setCallFlightApi={setCallFlightApi}
                    callFlightApi={callFlightApi}
                    state={state}
                    filtersValue={filtersValue}
                    flightFilterValues={flightFilterValues}
                    setAirLineData={setAirLineData}
                    flightArr={flightArr}
                    setFlightType={setFlightType}
                    flightType={flightType}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}
