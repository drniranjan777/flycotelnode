import React from "react";
import Header from "./Header";
import Footer from "../HomePage/Footer";
import { BsSunrise } from "react-icons/bs";
import { Checkbox } from "../../components";
import FlightTable from "./FlightTable";
import { Accordion } from "react-bootstrap";
import { Slider } from "antd";

export default function FlightListing() {
  return (
    <>
      <Header />
      <div className="container">
        <div className="row mt-4">
          <div className="col-lg-3">
          <Accordion className="accordion-second" defaultActiveKey="0">
                  <Accordion.Item eventKey="0">
                    <Accordion.Header>Filters</Accordion.Header>
                  </Accordion.Item>

                  <Accordion.Item eventKey="1" className="price_filter">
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

                  <Accordion.Item eventKey="2" className="duration_filter">
                    <Accordion.Header>Duration</Accordion.Header>
                    <Accordion.Body>
                      <div className="d-flex justify-content-between">
                        <span>1 Hr</span> <span>60 Hr</span>
                      </div>
                      <Slider
                        range
                        defaultValue={[0, 100]}
                        className="rangeSlider"
                      />
                    </Accordion.Body>
                  </Accordion.Item>

                  <Accordion.Item eventKey="3" className="stop_filter">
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

                    <Accordion.Item eventKey="4" className="departure_fillter">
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
                <a class="showMoreBtn text-decoration-none d-block mt-3" href="#top">Show more results</a>
          </Accordion>
          </div>
          {/* <div className="col-lg-9 mt-4 mt-md-0">
            <FlightTable />
            <div className="text-center my-3">
              <a href="#" style={{ color: "rgb(247 204 66)" }}>
                Show more results
              </a>
            </div>
          </div> */}
        </div>
      </div>
    </>
  );
}
