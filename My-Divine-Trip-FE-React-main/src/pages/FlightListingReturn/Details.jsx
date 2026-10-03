import React from "react";
import { CiStopwatch } from "react-icons/ci";
import {
  checkValidData,
  dateFormatter,
  timeCountFormatter,
  timeFormatter,
} from "../../utils";
import moment from "moment";

export default function Details({ data }) {
  const convertDate = (date) => {
    return moment(date).format("DD-MM-YYYY");
  };

  return (
    <>
      <section className="details m-0">
        {/* <Zoom> */}
        {data?.map((item) => (
          <div>
            <div className="head_dtl text-center mb-2">
              {/* <span>Bangalore → Tirupati</span> */}
              <span>
                {checkValidData(item?.Origin?.Airport?.CityName)} →{" "}
                {checkValidData(item?.Destination?.Airport?.CityName)}{" "}
              </span>
              <small className="text-secondry ms-2">
                {convertDate(item?.Origin?.DepTime)}
              </small>
            </div>

            <div className="row m-0 gap-1">
              <div className="col-md-4 p-0 ">
                <div className="text-md-start text-center">
                  <div className="d-flex justify-content-md-start justify-content-center">
                    <div className="me-1">
                      <img
                        src={`assets/AirlineLogo/${[
                          item?.Airline?.AirlineCode,
                        ]}.gif`}
                        alt=""
                        className="img-fluid"
                        width={20}
                      />
                    </div>
                    <small>
                      {checkValidData(item?.Airline?.AirlineName)} (
                      {checkValidData(item?.Airline?.AirlineCode)}-
                      {checkValidData(item?.Airline?.FlightNumber)})
                    </small>
                  </div>
                  <small style={{ fontSize: "18px" }}>
                    {checkValidData(item?.Origin?.Airport?.AirportCode)}
                    <b className="text-dark">
                      {" "}
                      {timeFormatter(item?.Origin?.DepTime, "HH:mm")}
                    </b>
                  </small>

                  <small className="d-block">
                    {dateFormatter(item?.Origin?.DepTime, "DD MMM YY")}
                  </small>

                  <div>
                    <small className="text-secondry">
                      {checkValidData(
                        `${item?.Origin?.Airport?.AirportName},${item?.Origin?.Airport?.Terminal}`
                      )}
                    </small>
                  </div>
                </div>
              </div>
              <div className="col-md-3 p-0">
                <div className="text-md-start text-center">
                  <span className="fs-4">
                    <CiStopwatch />
                  </span>
                  <div>
                    {" "}
                    {/* {calculateDuration(
                      data?.Origin?.DepTime,
                      data?.Destination?.ArrTime
                    )} */}
                    {timeCountFormatter(item?.Duration)}
                  </div>
                </div>
              </div>
              <div className="col-md-4 p-0">
                <div className="text-md-start text-center">
                  <div className="d-flex justify-content-md-start justify-content-center">
                    <div className="me-1">
                      <img
                        src={`assets/AirlineLogo/${[
                          item?.Airline?.AirlineCode,
                        ]}.gif`}
                        alt=""
                        className="img-fluid"
                        width={20}
                      />
                    </div>
                    {/* <small>Air India (AI-568)</small> */}

                    <small>
                      {checkValidData(item?.Airline?.AirlineName)} (
                      {checkValidData(item?.Airline?.AirlineCode)}-
                      {checkValidData(item?.Airline?.FlightNumber)})
                    </small>
                  </div>
                  <small style={{ fontSize: "18px" }}>
                    {checkValidData(item?.Destination?.Airport?.AirportCode)}
                    <b className="text-dark">
                      {" "}
                      {timeFormatter(item?.Destination?.ArrTime, "HH:mm")}
                    </b>
                  </small>

                  <small className="d-block">
                    {" "}
                    {dateFormatter(item?.Destination?.ArrTime, "DD MMM YY")}
                  </small>

                  <div>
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
        ))}

        {/* <div className="divider my-2">
          <div className="long_layover">
            <span>
              <MdOutlineAirlineSeatReclineExtra />
            </span>
            <span className="ms-1">
              <small>Long layover 4h</small>
            </span>
          </div>
        </div> */}

        {/* <div className='row m-0 gap-1'>
                                    <div className="col-md-4 p-0 ">
                                        <div className='text-md-start text-center'>
                                            <div className='d-flex justify-content-md-start justify-content-center'>
                                                <div className='me-1'>
                                                    <img src="assets/images/AI.svg.png" alt="" className='img-fluid' width={20} />
                                                </div>
                                                <small>Air India (AI-568)</small>
                                            </div>
                                            <small style={{fontSize:'18px'}}>BLR <b className='text-dark'>07:25</b></small>

                                            <small className='d-block'>Wed, 6 Mar 2024</small>

                                            <div>
                                                <small className='text-secondry'>Bangalore</small>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-3 p-0">
                                        <div className='text-md-start text-center'>
                                            <span className='fs-4'><CiStopwatch /></span>
                                            <div>1h 20m</div>
                                        </div>
                                    </div>
                                    <div className="col-md-4 p-0">
                                        <div className='text-md-start text-center'>
                                            <div className='d-flex justify-content-md-start justify-content-center'>
                                                <div className='me-1'>
                                                    <img src="assets/images/AI.svg.png" alt="" className='img-fluid' width={20} />
                                                </div>
                                                <small>Air India (AI-568)</small>
                                            </div>
                                            <small style={{fontSize:'18px'}}>HYD<b className='text-dark ms-1'>08:45</b></small>

                                            <small className='d-block'>Wed, 6 Mar 2024</small>

                                            <div>
                                                <small className='text-secondry'>Hyderabad</small>
                                            </div>
                                        </div>
                                    </div>
                        </div> */}

        {/* </Zoom> */}
      </section>
    </>
  );
}
