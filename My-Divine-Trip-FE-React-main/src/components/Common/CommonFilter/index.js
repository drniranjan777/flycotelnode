import React, { useEffect, useState } from "react";
import { DatePicker, Dropdown, Menu, Radio } from "antd";
import { CiLocationOn } from "react-icons/ci";
import {
  CommonButton,
  CustomSelect,
  DateRange,
  Input as TextInput,
} from "../../../components";
import { FaMinus, FaPlus } from "react-icons/fa6";
import { IoSearch } from "react-icons/io5";
import { Link, useLocation } from "react-router-dom";
import { IoIosSend } from "react-icons/io";
import { useSelector } from "react-redux";
import { getCityData } from "../../../redux/AuthSlice/index.slice";
import { decodeData, decodeQueryData } from "../../../utils";
import dayjs from "dayjs";
import moment from "moment";

export default function CommanFilter({
  setTrip = false,
  packageFilter = true,
  search = false,
  setPAXValue = false,
  paxValue,
  handleFirstClose = false,
  setState,
  state,
  onSubmit = false,
  setFareType,
  fareType,
  setFlightType,
  flightType,
  btnLoading = false,
}) {
  const cityData = useSelector(getCityData);
  const [radioValue, setRadioValue] = useState("1");
  const [tripState, setTripState] = useState("1");
  const [arrayOfData, setArrayOffData] = useState([]);
  const [flyingFromData, setFlyingFormData] = useState([]);
  const [flyingToData, setFlyingToData] = useState([]);
  const location = useLocation();
  const searchParams = location?.search
    ? decodeQueryData(location?.search)
    : "";
  const fromDate = searchParams?.fromDate
    ? decodeData(searchParams?.fromDate)
    : undefined;
  const toDate = searchParams?.toDate
    ? decodeData(searchParams?.toDate)
    : undefined;
  const [defaultValue, setDefaultValues] = useState({
    flyingTo: "",
    flyingFrom: "",
    package: "",
    fromDate: fromDate || moment().format("DD-MM-YYYY"),
    toDate: toDate || moment().add(1, "days").format("DD-MM-YYYY"),
    adult: "",
    children: "",
    infants: "",
    flightType: "",
  });

  const packageOptions = [
    {
      label: "Deluxe",
      value: "1",
    },
    {
      label: "Super Deluxe",
      value: "2",
    },
    {
      label: "Premium",
      value: "3",
    },
  ];

  const onAppyly = async () => {
    let elm = document.querySelector(".ant-dropdown");
    if (elm !== null) {
      elm.classList.add("ant-dropdown-hidden");
    }
  };

  const menu = (
    <Menu>
      {" "}
      <div className="mainDiv lastEle p-3" style={{ width: "400px" }}>
        <div className="paxCol w-100 d-flex justify-content-between align-items-center">
          <div class="paxCol_left w-50">
            <span className="header_name">Adults</span>
          </div>

          <div className="paxCol_right w-50 d-flex justify-content-around align-items-center">
            <button
              class="plus_btn"
              onClick={() => {
                setPAXValue({
                  ...paxValue,
                  adult: paxValue?.adult === 0 ? 0 : paxValue?.adult - 1,
                });
              }}
            >
              <FaMinus />
            </button>
            <div>
              <span class="Counter">{paxValue?.adult}</span>
            </div>
            <button
              class="minus_btn"
              onClick={() => {
                setPAXValue({
                  ...paxValue,
                  adult: paxValue?.adult + 1,
                });
              }}
            >
              <FaPlus />
            </button>
          </div>
        </div>

        <hr />

        <div className="paxCol w-100 d-flex justify-content-between align-items-center">
          <div class="paxCol_left w-50">
            <span className="header_name d-block">Children</span>
            <small>Ages 0 - 17</small>
          </div>

          <div className="paxCol_right w-50 d-flex justify-content-around align-items-center">
            <button
              class="plus_btn"
              onClick={() => {
                setPAXValue({
                  ...paxValue,
                  children:
                    paxValue?.children === 0 ? 0 : paxValue?.children - 1,
                });
              }}
            >
              <FaMinus />
            </button>
            <div>
              <span class="Counter">{paxValue?.children}</span>
            </div>
            <button
              class="minus_btn"
              onClick={() => {
                setPAXValue({
                  ...paxValue,
                  children: paxValue?.children + 1,
                });
              }}
            >
              <FaPlus />
            </button>
          </div>
        </div>

        <hr />

        <div className="paxCol w-100 d-flex justify-content-between align-items-center">
          <div class="paxCol_left w-50">
            <span className="header_name">Infants</span>
          </div>

          <div className="paxCol_right w-50 d-flex justify-content-around align-items-center">
            <button
              class="plus_btn"
              onClick={() => {
                setPAXValue({
                  ...paxValue,
                  infants: paxValue?.infants === 0 ? 0 : paxValue?.infants - 1,
                });
              }}
            >
              <FaMinus />
            </button>
            <div>
              <span class="Counter">{paxValue?.infants}</span>
            </div>
            <button
              class="minus_btn"
              onClick={() => {
                setPAXValue({
                  ...paxValue,
                  infants: paxValue?.infants + 1,
                });
              }}
            >
              <FaPlus />
            </button>
          </div>
        </div>
        <button
          className="btn show_btn me-3 ms-auto mt-3"
          onClick={() => onAppyly()}
        >
          Apply
        </button>
      </div>
    </Menu>
  );

  useEffect(() => {
    if (cityData?.rows?.length > 0) {
      let arr = cityData?.rows?.map((item) => {
        return {
          value: item?.id,
          name: item?.name,
          label: (
            <p className="mb-0">
              <span className="loc-icon">
                <CiLocationOn
                  style={{
                    width: "40px",
                    height: "30px",
                  }}
                />
              </span>{" "}
              {item?.name}
              <small className="ps-5 d-block">{item?.code}</small>
            </p>
          ),
        };
      });
      setArrayOffData(arr);
    }
  }, [cityData]);

  useEffect(() => {
    if (
      searchParams?.adult ||
      searchParams?.children ||
      searchParams?.infants
    ) {
      if (setPAXValue) {
        setPAXValue({
          ...paxValue,
          adult: parseFloat(searchParams?.adult),
          children: parseFloat(searchParams?.children),
          infants: parseFloat(searchParams?.infants),
        });
      }
    }
  }, []);

  useEffect(() => {
    if (searchParams?.flyingTo) {
      setDefaultValues({
        ...defaultValue,
        flyingTo: searchParams?.flyingTo || "",
        flyingFrom: searchParams?.flyingFrom || "",
        package: searchParams?.package?.replace(/\+/g, " ") || "",
        fromDate: fromDate || "",
        toDate: toDate || "",
        flightType: searchParams?.flightType || "",
      });
      setFlightType(searchParams?.flightType);
      setPAXValue({
        ...paxValue,
        adult: parseFloat(searchParams?.adult),
        children: parseFloat(searchParams?.children),
        infants: parseFloat(searchParams?.infants),
      });

      if (searchParams?.tabName === "flight") {
        setRadioValue(searchParams?.trip);
      }
    }
  }, [searchParams?.flyingTo]);

  useEffect(() => {
    let result = arrayOfData?.filter(
      (item) => item?.value !== state?.flyingFromID
    );
    let result1 = arrayOfData?.filter(
      (item) => item?.value !== state?.flyingToID
    );
    setFlyingFormData(result1);
    setFlyingToData(result);
  }, [state]);

  return (
    <>
      {packageFilter && location.pathname !== "/" && (
        <div className="banner_form_flight d-flex align-items-center">
          <Radio.Group
            defaultValue={
              parseFloat(flightType) || parseFloat(defaultValue?.flightType)
            }
            onChange={(e) => setFlightType(e?.target?.value)}
          >
            <Radio value={2}>With Flight</Radio>
            <Radio value={3}>Without Flight</Radio>
          </Radio.Group>
        </div>
      )}
      <div
        className={`${packageFilter ? "py-md-4 p-2 pb-3 py-md-0" : "p-0"} ${
          search && ""
        }`}
      >
        <div className="row">
          {packageFilter ? (
            <>
              <div className="col-2 mt-3 mt-lg-0">
                <div className="banner_field">
                  <label className="form-label">Flying From</label>
                  <CustomSelect
                    placeholder="City or Airport"
                    arrayOfData={
                      flyingFromData?.length ? flyingFromData : arrayOfData
                    }
                    initalvalue={defaultValue?.flyingFrom || undefined}
                    selectedName={(name) =>
                      setState({
                        ...state,
                        flyingFrom: name,
                      })
                    }
                    onSelect={(e) =>
                      setState({
                        ...state,
                        flyingFromID: e,
                      })
                    }
                  />
                </div>
              </div>
              <div className="col-2 mt-3 mt-lg-0">
                <div className="banner_field">
                  <label className="form-label">Flying To</label>
                  <CustomSelect
                    placeholder="City or Airport"
                    initalvalue={defaultValue?.flyingTo || undefined}
                    arrayOfData={
                      flyingToData?.length ? flyingToData : arrayOfData
                    }
                    selectedName={(name) =>
                      setState({
                        ...state,
                        flyingTo: name,
                      })
                    }
                    onSelect={(e) =>
                      setState({
                        ...state,
                        flyingToID: e,
                      })
                    }
                  />
                </div>
              </div>

              <div className="col-2 mt-3 mt-lg-0">
                <div className="banner_field">
                  <label className="form-label">Package</label>
                  <CustomSelect
                    name="pacakgeType"
                    placeholder="Select Package"
                    initalvalue={defaultValue?.package || undefined}
                    arrayOfData={packageOptions}
                    selectedName={(name) =>
                      setState({
                        ...state,
                        package: name,
                      })
                    }
                    onSelect={(e) =>
                      setState({
                        ...state,
                        packageType: e,
                      })
                    }
                  />
                </div>
              </div>
              <div className="col-3 mt-3 mt-lg-0">
                <div className="banner_field">
                  <DateRange
                    labelName="Date"
                    defaultValue={
                      defaultValue?.fromDate
                        ? [
                            dayjs(defaultValue?.fromDate, "DD-MM-YYYY"),
                            defaultValue?.toDate &&
                              dayjs(defaultValue?.toDate, "DD-MM-YYYY"),
                          ]
                        : []
                    }
                    format={"DD-MM-YYYY"}
                    onChange={(dates, dateStrings) => {
                      setState({
                        ...state,
                        fromDate: dateStrings[0] || "",
                        toDate: dateStrings[1] || "",
                      });
                    }}
                  />
                </div>
              </div>
              <div className="col-2 mt-3 mt-lg-0">
                <div className="banner_field">
                  <Dropdown trigger={["click"]} overlay={menu}>
                    <TextInput
                      label_name="PAX"
                      placeholder="1 Adult, 1 Child & 1 Infants"
                      disabled={true}
                      value={
                        paxValue?.adult > 0 &&
                        paxValue?.children > 0 &&
                        !paxValue?.infants > 0
                          ? `${paxValue?.adult} Adult, ${paxValue?.children} Child `
                          : !paxValue?.adult > 0 &&
                            paxValue?.children > 0 &&
                            paxValue?.infants > 0
                          ? `${paxValue?.children} Child, ${paxValue?.infants} Infants `
                          : paxValue?.adult > 0 &&
                            paxValue?.children > 0 &&
                            paxValue?.infants > 0
                          ? `${paxValue?.adult} Adult, ${paxValue?.children} Child,${paxValue?.infants} Infants `
                          : paxValue?.adult > 0 &&
                            !paxValue?.children > 0 &&
                            !paxValue?.infants > 0
                          ? `${paxValue?.adult} Adult`
                          : !paxValue?.adult > 0 &&
                            paxValue?.children > 0 &&
                            !paxValue?.infants > 0
                          ? `${paxValue?.children} Child`
                          : !paxValue?.adult > 0 &&
                            !paxValue?.children > 0 &&
                            paxValue?.infants > 0
                          ? `${paxValue?.infants} Infants`
                          : ""
                      }
                      name="user"
                      type="data"
                    />
                  </Dropdown>
                </div>
              </div>
              {search && (
                <div className="banner_field col-lg-1">
                  <button
                    className="btn show_btn px-3 mt-2 mt-lg-0"
                    onClick={() => onSubmit()}
                  >
                    <IoSearch />
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="banner_form_flight d-flex align-items-center">
                <Radio.Group
                  defaultValue={searchParams?.trip || radioValue}
                  onChange={(e) => {
                    setRadioValue(e.target.value);
                    setTripState(e.target.value);
                    if (setTrip) {
                      setTrip(e.target.value);
                    }
                  }}
                >
                  <Radio value="1">One Way</Radio>
                  <Radio value="2">Round Trip</Radio>
                </Radio.Group>
              </div>

              <div className="banner_form_field">
                <form>
                  <div className="py-3">
                    <div className="row">
                      <div className="col-md-4 col-lg-3 mt-3 mt-lg-0">
                        <div className="banner_field">
                          <label className="form-label">Flying From</label>
                          <CustomSelect
                            placeholder="City or Airport"
                            arrayOfData={
                              flyingFromData?.length
                                ? flyingFromData
                                : arrayOfData
                            }
                            initalvalue={defaultValue?.flyingFrom || undefined}
                            selectedName={(name) =>
                              setState({
                                ...state,
                                flyingFrom: name,
                              })
                            }
                            onSelect={(e) =>
                              setState({
                                ...state,
                                flyingFromID: e,
                              })
                            }
                          />
                        </div>
                      </div>
                      <div className="col-md-4 col-lg-3 mt-3 mt-lg-0">
                        <div className="banner_field">
                          <label className="form-label">Flying To</label>
                          <CustomSelect
                            placeholder="City or Airport"
                            arrayOfData={
                              flyingToData?.length ? flyingToData : arrayOfData
                            }
                            initalvalue={defaultValue?.flyingTo || undefined}
                            selectedName={(name) =>
                              setState({
                                ...state,
                                flyingTo: name,
                              })
                            }
                            onSelect={(e) =>
                              setState({
                                ...state,
                                flyingToID: e,
                              })
                            }
                          />
                        </div>
                      </div>
                      <div className="col-md-4 col-lg-3 mt-3 mt-lg-0">
                        <div className="banner_field">
                          {/* <label className="form-label">
                            {search ? "Starting Date" : "Return"}
                          </label> */}
                          {/* <TextInput
                            label_name={search ? "Starting Date" : "Return"}
                            placeholder="Tap to select return date"
                            name="user"
                            type="date"
                          /> */}

                          {radioValue === "1" ? (
                            <>
                              <label className="form-label">Date</label>
                              <div className="position-relative h-100">
                                <DatePicker
                                  labelName="Date"
                                  className="from-control input h-100"
                                  defaultValue={dayjs(
                                    moment(
                                      searchParams?.fromDate
                                        ? searchParams?.fromDate
                                        : defaultValue?.fromDate,
                                      "DD-MM-YYYY"
                                    ).format("YYYY-MM-DD"),
                                    "YYYY-MM-DD"
                                  )}
                                  format={"DD-MM-YYYY"}
                                  onChange={(dates, dateStrings) => {
                                    setState({
                                      ...state,
                                      fromDate: dateStrings || "",
                                    });
                                  }}
                                />
                              </div>
                            </>
                          ) : (
                            <DateRange
                              labelName="Date"
                              defaultValue={
                                defaultValue?.fromDate
                                  ? [
                                      dayjs(
                                        defaultValue?.fromDate,
                                        "DD-MM-YYYY"
                                      ),
                                      defaultValue?.toDate &&
                                        dayjs(
                                          defaultValue?.toDate,
                                          "DD-MM-YYYY"
                                        ),
                                    ]
                                  : []
                              }
                              format={"DD-MM-YYYY"}
                              onChange={(dates, dateStrings) => {
                                setState({
                                  ...state,
                                  fromDate: dateStrings[0] || "",
                                  toDate: dateStrings[1] || "",
                                });
                              }}
                            />
                          )}
                        </div>
                      </div>
                      <div className="col-md-4 col-lg-2 mt-3 mt-lg-0">
                        <div className="banner_field">
                          <Dropdown
                            trigger={["click"]}
                            overlay={menu}
                            className="passenger"
                          >
                            <TextInput
                              label_name="Passenger's"
                              placeholder="1 Adult, 1 Child & 1 Infant"
                              value={
                                paxValue?.adult > 0 &&
                                paxValue?.children > 0 &&
                                !paxValue?.infants > 0
                                  ? `${paxValue?.adult} Adult, ${paxValue?.children} Child `
                                  : !paxValue?.adult > 0 &&
                                    paxValue?.children > 0 &&
                                    paxValue?.infants > 0
                                  ? `${paxValue?.children} Child, ${paxValue?.infants} Infants `
                                  : paxValue?.adult > 0 &&
                                    paxValue?.children > 0 &&
                                    paxValue?.infants > 0
                                  ? `${paxValue?.adult} Adult, ${paxValue?.children} Child,${paxValue?.infants} Infants `
                                  : paxValue?.adult > 0 &&
                                    !paxValue?.children > 0 &&
                                    !paxValue?.infants > 0
                                  ? `${paxValue?.adult} Adult`
                                  : !paxValue?.adult > 0 &&
                                    paxValue?.children > 0 &&
                                    !paxValue?.infants > 0
                                  ? `${paxValue?.children} Child`
                                  : !paxValue?.adult > 0 &&
                                    !paxValue?.children > 0 &&
                                    paxValue?.infants > 0
                                  ? `${paxValue?.infants} Infants`
                                  : ""
                              }
                              disabled={true}
                              name="user"
                              type="data"
                            />
                          </Dropdown>
                        </div>
                      </div>
                      {search && (
                        <div className="col-12 col-md mt-3 mt-md-0">
                          <div className="banner_field">
                            <CommonButton
                              disabled={btnLoading}
                              className="btn show_btn px-3 h-100"
                              onClick={() => {
                                if (setTrip) {
                                  setTrip(tripState);
                                }
                                if (handleFirstClose) {
                                  handleFirstClose();
                                }
                                if (onSubmit) {
                                  onSubmit();
                                }
                              }}
                            >
                              <IoSearch />
                            </CommonButton>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  {!search && (
                    <Radio.Group
                      value={fareType}
                      onChange={(e) => setFareType(e.target.value)}
                      className="w-100"
                    >
                      <div className="row align-items-center justify-content-between mt-3">
                        <div className="col-lg-7">
                          <div className="btns h-100">
                            <div className="d-block d-md-flex h-100 align-items-center">
                              <div className="bdr_h">Select A Fare Type:</div>
                              <div className="bdr">
                                <Radio value="1">Regular Fares</Radio>
                              </div>

                              <div className="bdr">
                                <Radio value="2">Armed Forces Fares</Radio>
                              </div>
                              <div className="bdr">
                                <Radio value="3">Student Fares</Radio>
                              </div>
                              <div className="bdr">
                                <Radio value="4">Senior Citizen Fares</Radio>
                              </div>
                              <div className="bdr">
                                <Radio value="5">Doctors & Nurses Fares</Radio>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="col-lg-2 mt-3 mt-lg-0">
                          <div className="d-flex justify-content-end w-100">
                            <Link
                              to={
                                radioValue === "1 "
                                  ? "/Package"
                                  : "/flight-return"
                              }
                              className="text-decoration-none"
                              onClick={(e) => {
                                e?.preventDefault();
                                onSubmit("flight");
                              }}
                            >
                              <button className="btn show_btn">
                                <span
                                  className="icn me-1 d-flex"
                                  style={{ fontSize: "15px" }}
                                >
                                  <IoIosSend />
                                </span>
                                <span>Show Flights</span>
                              </button>
                            </Link>
                          </div>
                        </div>
                      </div>
                    </Radio.Group>
                  )}
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
