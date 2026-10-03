import { Select } from "antd";
import React from "react";
import { RiVisaLine } from "react-icons/ri";
import { RiMastercardLine } from "react-icons/ri";

export default function DCCard() {
  return (
    <>
      <section className="dc_card">
        <div className="row">
          <div className="col-md-6">
            <b className="text-dark fs-16 font600Class">Enter card details</b>
          </div>
          <div className="col-md-6">
            <div className="text-end">
              <img
                src="assets/images/payment/card1.png"
                className="img-fluid"
                alt=""
              />
              <img
                src="assets/images/payment/card3.png"
                className="img-fluid mx-2"
                alt=""
              />
              <img
                src="assets/images/payment/card2.png"
                className="img-fluid"
                alt=""
              />
            </div>
          </div>
        </div>

        <form>
          <div>
            <div className="position-relative">
              <label className="fs-14 ">Card Number</label>
              <input type="text" placeholder="Enter card number" />

              <div className="d_cards position-absolute">
                <span className="visa">
                  <RiVisaLine />
                </span>
                <span className="master mx-2">
                  <RiMastercardLine />
                </span>
                <span className="maestro">
                  <RiMastercardLine />
                </span>
              </div>
            </div>

            <div>
              <label className="fs-14 ">Expiry date</label>
              <div className="row">
                <div className="col-md-6">
                  {/* <select className="from-control">
                    <option value="">Month</option>
                    <option value="01/02"></option>
                    <option value="01/02"></option>
                    <option value="01/02"></option>
                  </select> */}
                  <Select
                    showSearch
                    // style={{ width: 200 }}
                    style={{ height: "50px" }}
                    placeholder="Month"
                    options={[
                      {
                        label: "1",
                        value: "1",
                      },
                      {
                        label: "2",
                        value: "2",
                      },
                      {
                        label: "3",
                        value: "3",
                      },
                      {
                        label: "4",
                        value: "4",
                      },
                    ]}
                  />
                </div>

                <div className="col-md-6 ">
                  {/* <select className="from-control">
                    <option value="">Month</option>
                    <option value="01/02"></option>
                    <option value="01/02"></option>
                    <option value="01/02"></option>
                  </select> */}
                  <Select
                    showSearch
                    // style={{ width: 200 }}
                    style={{ height: "50px" }}
                    placeholder="Year"
                    options={[
                      {
                        label: "2022",
                        value: "2022",
                      },
                      {
                        label: "2023",
                        value: "2023",
                      },
                      {
                        label: "2024",
                        value: "2024",
                      },
                    ]}
                  />
                </div>
              </div>
            </div>

            <label className="fs-14 ">Card holder name</label>
            <input type="text" placeholder="Name as on card" />

            <label className="fs-14 ">CVV</label>
            <input type="text" placeholder="CVV" />
          </div>
        </form>
      </section>
    </>
  );
}
