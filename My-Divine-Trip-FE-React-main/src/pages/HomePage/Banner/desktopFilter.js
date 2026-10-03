import React from "react";
import { FaHotel } from "react-icons/fa6";
import { IoAirplane } from "react-icons/io5";
import { CommanFilter } from "../../../components";
import { Radio } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { IoIosSend } from "react-icons/io";
import { modalNotification, navigateWithParam } from "../../../utils";

function DesktopFilter({
  setState,
  state,
  setTabName,
  setPAXValue,
  paxValue,
  setTrip,
  trip,
  flightType,
  setFlightType,
  setFareType,
  fareType,
  cityData,
}) {
  const navigate = useNavigate();

  const onSubmit = (val) => {
    let data = {};

    if (state?.flyingFrom !== "" && state?.flyingTo !== "") {
      if (val === "package" && !state?.package) {
        modalNotification({
          type: "error",
          message: "Please select Package",
        });
        return;
      }

      if (val === "package") {
        data = {
          ...state,
          ...paxValue,
          flightType: flightType === 1 ? "2" : flightType,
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
          fromDate: state?.fromDate,
          toDate: state?.toDate,
          tabName: val,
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
  return (
    <div className="banner_form ">
      <div className="banner_form_inner shadow1">
        <ul class="nav nav-tabs px-2" id="myTab" role="tablist">
          <li class="nav-item" role="presentation">
            <button
              class="nav-link active"
              id="home-tab"
              data-bs-toggle="tab"
              data-bs-target="#home-tab-pane"
              type="button"
              role="tab"
              aria-controls="home-tab-pane"
              aria-selected="true"
              onClick={() => setTabName("package")}
            >
              <div className="tab_btn">
                <span className="tab_icn">
                  <FaHotel />{" "}
                </span>
                <span className="tab_text">Packages</span>
              </div>
            </button>
          </li>
          <li
            class="nav-item"
            role="presentation"
            style={{ borderLeft: "1px solid #c5c5c5" }}
          >
            <button
              onClick={() => setTabName("flight")}
              class="nav-link"
              id="profile-tab"
              data-bs-toggle="tab"
              data-bs-target="#profile-tab-pane"
              type="button"
              role="tab"
              aria-controls="profile-tab-pane"
              aria-selected="false"
            >
              <div className="tab_btn">
                <span className="tab_icn">
                  <IoAirplane />{" "}
                </span>
                <span className="tab_text">Flights</span>
              </div>
            </button>
          </li>
        </ul>
        <div class="tab-content" id="myTabContent">
          <div
            class="tab-pane fade show active"
            id="home-tab-pane"
            role="tabpanel"
            aria-labelledby="home-tab"
            tabindex="0"
          >
            <div className="mt-3">
              <form>
                <CommanFilter
                  cityData={cityData}
                  setPAXValue={setPAXValue}
                  paxValue={paxValue}
                  setTrip={setTrip}
                  state={state}
                  setState={setState}
                />

                <div className="d-flex align-items-center justify-content-end">
                  <div className="btns h-100">
                    <div className="d-flex h-100 justify-content-end align-items-center">
                      <Radio.Group
                        defaultValue={2}
                        onChange={(e) => setFlightType(e?.target?.value)}
                      >
                        <Radio value={2}>With Flight</Radio>
                        <Radio value={3}>Without Flight</Radio>
                      </Radio.Group>
                    </div>
                  </div>
                  <div className="ms-3">
                    <div className="d-flex justify-content-end">
                      <Link
                        to="#"
                        className="text-decoration-none"
                        onClick={(e) => {
                          e.preventDefault();
                          onSubmit("package");
                        }}
                      >
                        <button className="btn show_btn text-nowrap">
                          <span
                            className="icn me-1 d-flex"
                            style={{ fontSize: "15px" }}
                          >
                            <IoIosSend />
                          </span>
                          <span>Show Packages</span>
                        </button>
                      </Link>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
          <div
            class="tab-pane fade"
            id="profile-tab-pane"
            role="tabpanel"
            aria-labelledby="profile-tab"
            tabindex="0"
          >
            <CommanFilter
              setFareType={setFareType}
              fareType={fareType}
              setPAXValue={setPAXValue}
              paxValue={paxValue}
              state={state}
              setState={setState}
              packageFilter={false}
              onSubmit={onSubmit}
              setTrip={setTrip}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default DesktopFilter;
