import React, { useEffect, useState } from "react";
import { CustomSelect, DateRange } from "../../../components";
import { Tab, Col, Row, Nav, Button } from "react-bootstrap/";
import { FaHotel, FaMinus, FaPlus } from "react-icons/fa6";
import { Select, Dropdown, Menu } from "antd";
import DatePicker from "../../../components/Antd/Calendar/index.ant";
import { CiLocationOn } from "react-icons/ci";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getCityData } from "../../../redux/AuthSlice/index.slice";
import dayjs from "dayjs";
import {
  decodeData,
  decodeQueryData,
  modalNotification,
  navigateWithParam,
} from "../../../utils";
import moment from "moment";
const handleChange = (value) => {
  console.log(`selected ${value}`);
};

function MobileFilter({
  flightType,
  setFlightType,
  setPAXValue,
  paxValue,
  setState,
  state,
  fareType,
  setTrip,
  trip,
  setFareType,
}) {
  const navigate = useNavigate();
  const cityData = useSelector(getCityData);

  const [arrayOfData, setArrayOffData] = useState([]);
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
  const [tab, setTab] = useState(1);
  const onAppyly = async () => {
    let elm = document.querySelector(".ant-dropdown");
    if (elm !== null) {
      elm.classList.add("ant-dropdown-hidden");
    }
  };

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

  const disabledDate = (current) => {
    return current && current.isBefore(dayjs(), "day");
  };

  const onSubmit = (val) => {
    let data = {};

    if (state?.flyingFrom !== "" && state?.flyingTo !== "") {
      if (val === "package") {
        data = {
          ...state,
          ...paxValue,
          flightType: parseFloat(flightType) === 3 ? "3" : "2",
          tabName: val,
          byCity: state?.flyingToID,
        };
      } else {
        data = {
          flyingFrom: state?.flyingFrom,
          flyingFromID: state?.flyingFromID,
          flyingTo: state?.flyingTo,
          flyingToID: state?.flyingToID,
          fareType: fareType,
          trip: trip,
          tabName: val,
          ...state,
          ...paxValue,
        };
      }
      Object.keys(data).forEach((key) => {
        if (data[key] === "" || data[key] === undefined) {
          delete data[key];
        }
      });
      navigateWithParam(data, navigate, "/package");
    } else {
      modalNotification({
        type: "error",
        message: "Please select Flying details",
      });
    }
  };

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
    if (searchParams?.tabName === "flight") {
      setTab(2);
    } else {
      setTab(1);
    }
  }, [searchParams]);

  return (
    <>
      <div className="header_fl shadow-none">
        <Tab.Container id="left-tabs-example" defaultActiveKey={tab}>
          <Row>
            <Col xs={12}>
              <Nav
                variant="pills"
                className="flex-row justify-content-center gap-3 pb-3"
              >
                <Nav.Item
                  onClick={() => {
                    setTab(1);
                    setFlightType(1);
                  }}
                >
                  <Nav.Link eventKey={1} className="text-center">
                    <div className="tab_btn">
                      <span className="tab_icn">
                        <FaHotel />{" "}
                      </span>
                      <span className="tab_text"> Packages</span>
                    </div>
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item
                  onClick={() => {
                    setTab(2);
                    setFlightType(1);
                  }}
                >
                  <Nav.Link eventKey={2} className="text-center">
                    <div className="tab_btn gap-2">
                      <span className="tab_icn">
                        <img
                          src="/assets/images/icn/airplane-right.svg"
                          alt="airplane-right"
                        />{" "}
                      </span>
                      <span className="tab_text">Flights</span>
                    </div>
                  </Nav.Link>
                </Nav.Item>
              </Nav>
            </Col>

            <Col xs={12} className="mob-pkg-flt-component">
              <Tab.Content className="border rounded shadow inner_tab p-4">
                <Tab.Pane eventKey={1}>
                  <Tab.Container activeKey={parseFloat(flightType) === 3 ? 3 : 2}>
                    <Row>
                      <Col xs={12}>
                        <Nav variant="pills" className="d-flex flex-row">
                          <Nav.Item className="w-50 rounded-start">
                            <Nav.Link
                              eventKey={2}
                              className="text-center"
                              onClick={() => setFlightType(2)}
                            >
                              <span className="tab_text fw-normal">
                                {" "}
                                With Flight
                              </span>
                            </Nav.Link>
                          </Nav.Item>
                          <Nav.Item className="w-50 rounded-end">
                            <Nav.Link
                              eventKey={3}
                              className="text-center"
                              onClick={() => setFlightType(3)}
                            >
                              <span className="tab_text fw-normal">
                                Without Flight
                              </span>
                            </Nav.Link>
                          </Nav.Item>
                        </Nav>
                      </Col>
                      <Col xs={12} className="pt-3">
                        <Tab.Content>
                          <Tab.Pane eventKey={parseFloat(flightType) === 3 ? 3 : 2}>
                            <div className="row flt-name d-flex justify-content-between align-items-center">
                              <div className="col-5 from-flt">
                                <p className="mb-0">
                                  <span className="d-block">
                                    From
                                  </span>
                                  <CustomSelect
                                    placeholder="Select city"
                                    arrayOfData={arrayOfData}
                                    defaultValue={
                                      searchParams?.flyingFrom || undefined
                                    }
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
                                </p>
                              </div>
                              <div className="col-2 icon text-center">
                                <img
                                  src="/assets/images/icn/fligt-reverse-icon.png"
                                  alt="airplane-icon"
                                />
                              </div>
                              <div className="col-5 to-flt text-end">
                                <p className="mb-0">
                                  <span className="d-block">
                                    To
                                  </span>
                                  <CustomSelect
                                    placeholder="Select city"
                                    arrayOfData={arrayOfData}
                                    defaultValue={
                                      searchParams?.flyingTo || undefined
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
                                </p>
                              </div>
                            </div>
                            <hr />
                            <div className="row flt-name d-flex justify-content-between">
                              <div className="col-6 flt-dep">
                                <p className="mb-0">
                                  <span className="d-block">Departure</span>
                                  <DatePicker
                                    value={
                                      state?.fromDate
                                        ? dayjs(state?.fromDate, "DD-MM-YYYY")
                                        : null
                                    }
                                    disabledDate={disabledDate}
                                    className="mobile-date_picker"
                                    placement="topLeft"
                                    format={"DD-MM-YYYY"}
                                    onChange={(dates, dateStrings) => {
                                      setState({
                                        ...state,
                                        fromDate: dateStrings || "",
                                      });
                                    }}
                                  />
                                </p>
                              </div>
                              {/* {(trip === "2" || flightType === 2) && ( */}
                              <div className="col-6 flt-dep text-end">
                                <p className="mb-0">
                                  <span className="d-block">Return</span>
                                  <DatePicker
                                    value={
                                      state?.toDate
                                        ? dayjs(state?.toDate, "DD-MM-YYYY")
                                        : null
                                    }
                                    disabledDate={disabledDate}
                                    className="mobile-date_picker-end text-end"
                                    placement="topLeft"
                                    format={"DD-MM-YYYY"}
                                    onChange={(dates, dateStrings) => {
                                      setState({
                                        ...state,
                                        toDate: dateStrings || "",
                                      });
                                    }}
                                  />
                                </p>
                              </div>
                              {/* )} */}
                              <>
                                <hr className="mt-2" />
                                <div className={`col-6 flt-pkg-typ`}>
                                  <p className="mb-0">
                                    <span className="d-block">
                                      Package Type
                                    </span>
                                    <CustomSelect
                                      // placeholder="Select Package"
                                      // defaultValue={
                                      //   searchParams?.package || undefined
                                      // }
                                      // arrayOfData={packageOptions}
                                      // selectedName={(name) =>
                                      //   setState({
                                      //     ...state,
                                      //     package: name,
                                      //   })
                                      // }
                                      // onSelect={(e) =>
                                      //   setState({
                                      //     ...state,
                                      //     packageID: e,
                                      //   })
                                      // }
                                      name="pacakgeType"
                                      placeholder="Select Package"
                                      initalvalue={
                                        searchParams?.package || undefined
                                      }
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
                                  </p>
                                </div>
                              </>
                            </div>

                            <hr />
                            <div className="row flt-name d-flex justify-content-between">
                              <div className="col-12 flt-pax">
                                {/* <p className="mb-0">
                                  <span className="d-block">Pax</span>1 Adult, 1
                                  Child, 1 Infants
                                </p> */}
                                <Dropdown
                                  trigger={["click"]}
                                  overlay={menu}
                                  className="passenger"
                                >
                                  {/* <TextInput
                                    label_name="Passenger's"
                                    placeholder="1 Adult, 1 Child & 1 Infant"
                                    disabled={true}
                                    name="user"
                                    type="data"
                                  /> */}
                                  <p className="mb-0">
                                    <span className="d-block">Pax</span>
                                    {paxValue?.adult > 0 &&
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
                                      : ""}
                                  </p>
                                </Dropdown>
                              </div>
                            </div>
                          </Tab.Pane>
                          <Tab.Pane eventKey="second-second">
                            without flight
                          </Tab.Pane>
                        </Tab.Content>
                      </Col>
                    </Row>
                    <Button
                      className="w-100 fs-16 text-white mt-3"
                      style={{ background: "#FFB800", borderColor: "#FFB800" }}
                      onClick={() => {
                        onSubmit("package");
                      }}
                    >
                      Search Packages
                    </Button>{" "}
                  </Tab.Container>
                </Tab.Pane>

                <Tab.Pane eventKey={2}>
                  <Tab.Container activeKey={String(trip) === "2" ? 2 : 1}>
                    <Row>
                      <Col xs={12}>
                        <Nav variant="pills" className="d-flex flex-row">
                          <Nav.Item className="w-50 rounded-start">
                            <Nav.Link
                              eventKey={1}
                              className="text-center"
                              onClick={() => {
                                setFlightType(1);
                                setTrip("1");
                              }}
                            >
                              <span className="tab_text fw-normal">
                                {" "}
                                One Way
                              </span>
                            </Nav.Link>
                          </Nav.Item>
                          <Nav.Item className="w-50 rounded-end">
                            <Nav.Link
                              eventKey={2}
                              className="text-center"
                              onClick={() => {
                                setFlightType(2);
                                setTrip("2");
                              }}
                            >
                              <span className="tab_text fw-normal">
                                Round Trip
                              </span>
                            </Nav.Link>
                          </Nav.Item>
                        </Nav>
                      </Col>
                      <Col xs={12} className="pt-3">
                        <Tab.Content>
                          <Tab.Pane eventKey={String(trip) === "2" ? 2 : 1}>
                            <div className="row flt-name d-flex justify-content-between align-items-center">
                              <div className="col-5 from-flt">
                                <p className="mb-0">
                                  <span className="d-block">
                                    From
                                  </span>
                                  <CustomSelect
                                    placeholder="Select city"
                                    arrayOfData={arrayOfData}
                                    defaultValue={
                                      searchParams?.flyingFrom || undefined
                                    }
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
                                </p>
                              </div>
                              <div className="col-2 icon text-center">
                                <img
                                  src="/assets/images/icn/fligt-reverse-icon.png"
                                  alt="airplane-icon"
                                />
                              </div>
                              <div className="col-5 to-flt text-end">
                                <p className="mb-0">
                                  <span className="d-block">
                                    To
                                  </span>
                                  <CustomSelect
                                    placeholder="Select city"
                                    arrayOfData={arrayOfData}
                                    defaultValue={
                                      searchParams?.flyingFrom || undefined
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
                                </p>
                              </div>
                            </div>
                            <hr />
                            <div className="row flt-name d-flex justify-content-between">
                              <div
                                className={`${
                                  String(trip) === "2"
                                    ? "col-6"
                                    : "col-12"
                                } flt-dep`}
                              >
                                <p className="mb-0">
                                  <span className="d-block">Departure</span>
                                  <DatePicker
                                    value={
                                      state?.fromDate
                                        ? dayjs(state?.fromDate, "DD-MM-YYYY")
                                        : null
                                    }
                                    className="mobile-date_picker"
                                    placement="topLeft"
                                    // defaultValue={dayjs(
                                    //   moment(
                                    //     searchParams?.fromDate
                                    //       ? searchParams?.fromDate
                                    //       : ,
                                    //     "DD-MM-YYYY"
                                    //   ).format("YYYY-MM-DD"),
                                    //   "YYYY-MM-DD"
                                    // )}
                                    format={"DD-MM-YYYY"}
                                    onChange={(dates, dateStrings) => {
                                      setState({
                                        ...state,
                                        fromDate: dateStrings || "",
                                      });
                                    }}
                                  />
                                </p>
                              </div>
                              {(String(trip) === "2") && (
                                <div className="col-6 flt-dep text-end">
                                  <p className="mb-0">
                                    <span className="d-block">Return</span>
                                    <DatePicker
                                      value={
                                        state?.toDate
                                          ? dayjs(state?.toDate, "DD-MM-YYYY")
                                          : null
                                      }
                                      className="mobile-date_picker date-pck-end"
                                      placement="topLeft"
                                      // defaultValue={dayjs(
                                      //   moment(
                                      //     searchParams?.toDate
                                      //       ? searchParams?.toDate
                                      //       : // : defaultValue?.fromDate,
                                      //         "",
                                      //     "DD-MM-YYYY"
                                      //   ).format("YYYY-MM-DD"),
                                      //   "YYYY-MM-DD"
                                      // )}
                                      format={"DD-MM-YYYY"}
                                      onChange={(dates, dateStrings) => {
                                        setState({
                                          ...state,
                                          toDate: dateStrings || "",
                                        });
                                      }}
                                    />
                                  </p>
                                </div>
                              )}
                            </div>
                            <hr />
                            <div className="row flt-name d-flex justify-content-between">
                              <div className="col-12 flt-pax">
                                <Dropdown
                                  trigger={["click"]}
                                  overlay={menu}
                                  className="passenger"
                                >
                                  {/* <TextInput
                                    label_name="Passenger's"
                                    placeholder="1 Adult, 1 Child & 1 Infant"
                                    disabled={true}
                                    name="user"
                                    type="data"
                                  /> */}
                                  <p className="mb-0">
                                    <span className="d-block">Passengers</span>
                                    {paxValue?.adult} Adult,
                                    {paxValue?.children} Child,{" "}
                                    {paxValue?.rooms} Rooms
                                  </p>
                                </Dropdown>
                              </div>
                            </div>

                            <hr />
                            <div className="row flt-name d-flex justify-content-between">
                              <div className="col-12 fare-typ">
                                <span className="d-block">Fare Type</span>
                                <p className="mb-0 overflow-auto hide-scrollbar">
                                  <div className="d-flex gap-2 overflow-y-auto w-max">
                                    <Button
                                      className="btn rounded-pill"
                                      onClick={() => setFareType("1")}
                                    >
                                      Regular fare
                                    </Button>
                                    <Button
                                      className="btn rounded-pill"
                                      onClick={() => setFareType("2")}
                                    >
                                      Armed Forces Fares
                                    </Button>
                                    <Button
                                      className="btn rounded-pill"
                                      onClick={() => setFareType("3")}
                                    >
                                      Student Fares
                                    </Button>
                                    <Button
                                      className="btn rounded-pill"
                                      onClick={() => setFareType("4")}
                                    >
                                      Senior Citizen Fares
                                    </Button>
                                    <Button
                                      className="btn rounded-pill"
                                      onClick={() => setFareType("5")}
                                    >
                                      Doctors & Nurses Fares
                                    </Button>
                                  </div>
                                </p>
                              </div>
                            </div>
                          </Tab.Pane>
                          <Tab.Pane eventKey="fourth-fourth">
                            Roundtrip flight
                          </Tab.Pane>
                        </Tab.Content>
                      </Col>
                    </Row>
                    <Button
                      className="w-100 fs-16 text-white mt-3"
                      style={{ background: "#FFB800", borderColor: "#FFB800" }}
                      // onClick={() =>
                      //   navigate(tab === 1 ? "/Package" : "/flight-return")
                      // }
                      onClick={() => {
                        onSubmit("flight");
                      }}
                    >
                      Search Flights
                    </Button>{" "}
                  </Tab.Container>
                </Tab.Pane>
              </Tab.Content>
            </Col>
          </Row>
        </Tab.Container>
      </div>
    </>
  );
}

export default MobileFilter;
