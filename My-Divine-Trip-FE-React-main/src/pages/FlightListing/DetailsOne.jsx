import React from "react";
import { CiStopwatch } from "react-icons/ci";
import { MdOutlineAirlineSeatReclineExtra } from "react-icons/md";
import {
  checkValidData,
  dateFormatter,
  timeCountFormatter,
  timeFormatter,
} from "../../utils";
import moment from "moment";

export default function DetailsOne({ data }) {
  const convertDate = (date) => {
    return moment(date).format("DD-MM-YYYY");
  };

  return (
    <>
      <section className="m-0 p-2">
        {data?.map((item, index) => (
          <>
            <div>
              <div className="head_dtl">
                <span>
                  {" "}
                  {checkValidData(item?.Origin?.Airport?.CityName)} →{" "}
                  {checkValidData(item?.Destination?.Airport?.CityName)}{" "}
                </span>
                <small className="text-secondry ms-2">
                  {convertDate(item?.Origin?.DepTime)}
                  {/* Wed, 6 Mar */}
                </small>
              </div>

              <div className="row">
                <div className="col-lg-2">
                  <div>
                    <img
                      // src="assets/images/airindiaX.svg.png"
                      src={`assets/AirlineLogo/${[
                        item?.Airline?.AirlineCode,
                      ]}.gif`}
                      alt=""
                    />
                  </div>
                  <small className="d-block">
                    {checkValidData(item?.Airline?.AirlineName)}
                  </small>
                  <small className="text-secondry">
                    {" "}
                    {checkValidData(item?.Airline?.AirlineCode)}-
                    {checkValidData(item?.Airline?.FlightNumber)}
                    {/* AI-516 Economy */}
                  </small>
                </div>
                <div className="col-lg-7 mt-3 mt-lg-0">
                  <div className="row">
                    <div className="col-5 p-0 text-start">
                      <div>
                        <small className="fs-5 responsive_font">
                          {checkValidData(item?.Origin?.Airport?.AirportCode)}{" "}
                          <b className="fs-5 responsive_font text-dark">
                            {timeFormatter(item?.Origin?.DepTime, "HH:mm")}
                          </b>
                        </small>

                        <small className="d-block responsive_font">
                          {/* Wed, 6 Mar 2024 */}
                          {dateFormatter(item?.Origin?.DepTime, "DD MMM YY")}
                        </small>

                        <div className="flightListing_div">
                          <small className="text-secondry">
                            {checkValidData(
                              `${item?.Origin?.Airport?.AirportName},${item?.Origin?.Airport?.Terminal}`
                            )}
                          </small>
                        </div>
                      </div>
                    </div>
                    <div className="col-2 p-0">
                      <div className="text-center">
                        <span className="fs-5">
                          <CiStopwatch />
                        </span>
                        <div className="font-14">
                          {timeCountFormatter(item?.Duration)}
                        </div>
                      </div>
                    </div>
                    <div className="col-5 p-0 text-start">
                      <div className="text-end">
                        <small className="responsive_font fs-5">
                          {checkValidData(
                            item?.Destination?.Airport?.AirportCode
                          )}
                          <b className="responsive_font fs-5 text-dark ms-1">
                            {timeFormatter(item?.Destination?.ArrTime, "HH:mm")}
                          </b>
                        </small>

                        <small className="d-block responsive_font">
                          {dateFormatter(
                            item?.Destination?.ArrTime,
                            "DD MMM YY"
                          )}
                        </small>

                        <div className="flightListing_div">
                          <small className="text-secondry">
                            {checkValidData(
                              `${item?.Destination?.Airport?.AirportName}${
                                item?.Destination?.Airport?.Terminal
                                  ? `,${item?.Destination?.Airport?.Terminal}`
                                  : ""
                              }`
                            )}
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-lg-3 mt-3 mt-lg-0">
                  <div className="d-flex justify-content-between">
                    <span className="text-secondry font-14">
                      Check-in baggage
                    </span>
                    <span className="font-14">
                      {checkValidData(item?.Baggage)}
                    </span>
                  </div>

                  <div className="d-flex justify-content-between mt-2">
                    <span className="text-secondry font-14">Cabin baggage</span>
                    <span className="font-14">{item?.CabinBaggage}</span>
                  </div>
                </div>
              </div>
            </div>

            {index !== data.length - 1 && (
              <div className="divider my-2">
                <div className="long_layover px-5">
                  <span>
                    <MdOutlineAirlineSeatReclineExtra />
                  </span>
                  <span className="ms-1">
                    <small>Long layover 4h</small>
                  </span>
                </div>
              </div>
            )}
          </>
        ))}

        {/* <div>
          <div className="row">
            <div className="col-lg-2">
              <div>
                <img src="assets/images/airindiaX.svg.png" alt="" />
              </div>
              <small className="d-block">Air India</small>
              <small className="text-secondry">AI-516 Economy</small>
            </div>
            <div className="col-lg-7 mt-3 mt-lg-0">
              <div className="row">
                <div className="col-5 p-0 text-center">
                  <div>
                    <small className="responsive_font fs-5">
                      BLR{" "}
                      <b className="fs-5 responsive_font text-dark">07:25</b>
                    </small>

                    <small className="d-block responsive_font">
                      Wed, 6 Mar 2024
                    </small>

                    <div className="flightListing_div">
                      <small className="text-secondry">
                        Kempegowda International Airport,Terminal2
                      </small>
                    </div>
                  </div>
                </div>
                <div className="col-2 p-0">
                  <div className="text-center">
                    <span className="fs-5">
                      <CiStopwatch />
                    </span>
                    <div className="font-14">1h 20m</div>
                  </div>
                </div>
                <div className="col-5 p-0 text-center">
                  <div className="text-end">
                    <small className="responsive_font fs-5">
                      HYD
                      <b className="responsive_font fs-5 text-dark ms-1">
                        08:45
                      </b>
                    </small>

                    <small className="d-block responsive_font">
                      Wed, 6 Mar 2024
                    </small>

                    <div className="flightListing_div">
                      <small className="text-secondry">
                        Kempegowda International Airport,Terminal2
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-3 mt-3 mt-lg-0">
              <div className="d-flex justify-content-between">
                <span className="text-secondry font-14">Check-in baggage</span>
                <span className="font-14">20kg / adult</span>
              </div>

              <div className="d-flex justify-content-between mt-2">
                <span className="text-secondry font-14">Cabin baggage</span>
                <span className="font-14">7kg / adult</span>
              </div>
            </div>
          </div>
        </div> */}
      </section>
    </>
  );
}
