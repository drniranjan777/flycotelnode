import React from "react";
import AntdSelect from "../../components/Antd/Select/Select";
import { Radio } from "antd";

export default function NetBanking() {
  const options = [
    {
      value: "1",
      label: "Delhi",
    },
    {
      value: "2",
      label: "Bhopal",
    },
    {
      value: "3",
      label: "Noida",
    },
    {
      value: "4",
      label: "Indore",
    },
    {
      value: "5",
      label: "Tirupati",
    },
    {
      value: "6",
      label: "Mumbai",
    },
  ];

  return (
    <>
      <section className="net_banking">
        <h6 className="fs-16 font600Class">Select a bank</h6>
        <Radio.Group>
          <div className="row">
            <div className="col-md-4 mt-2">
              <div className="slct_bnk">
                <div>
                  {/* <input type="radio" className="m-1" /> */}
                  <Radio value={1}></Radio>
                </div>
                <div>
                  <div>
                    <img
                      src="assets/images/bnklogo/bn1.png"
                      className="img-fluid ms-1"
                      alt=""
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-4 mt-2">
              <div className="slct_bnk">
                <div>
                  {/* <input type="radio" className="m-1" /> */}
                  <Radio value={2}></Radio>
                </div>
                <div>
                  <div>
                    <img
                      src="assets/images/bnklogo/bnk2.png"
                      className="img-fluid ms-1"
                      alt=""
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-4 mt-2">
              <div className="slct_bnk">
                <div>
                  {/* <input type="radio" className="m-1" /> */}
                  <Radio value={3}></Radio>
                </div>
                <div>
                  <div>
                    <img
                      src="assets/images/bnklogo/bnk3.png"
                      className="img-fluid ms-1"
                      alt=""
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-4 mt-2">
              <div className="slct_bnk">
                <div>
                  {/* <input type="radio" className="m-1" /> */}
                  <Radio value={4}></Radio>
                </div>
                <div>
                  <div>
                    <img
                      src="assets/images/bnklogo/bnk4.png"
                      className="img-fluid ms-1"
                      alt=""
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-4 mt-2">
              <div className="slct_bnk">
                <div>
                  {/* <input type="radio" className="m-1" /> */}
                  <Radio value={5}></Radio>
                </div>
                <div>
                  <div>
                    <img
                      src="assets/images/bnklogo/bnk5.png"
                      className="img-fluid ms-1"
                      alt=""
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-4 mt-2">
              <div className="slct_bnk">
                <div>
                  {/* <input type="radio" className="m-1" /> */}
                  <Radio value={6}></Radio>
                </div>
                <div>
                  <div>
                    <img
                      src="assets/images/bnklogo/bnk6.png"
                      className="img-fluid ms-1"
                      alt=""
                    />
                  </div>
                </div>
              </div>
            </div>

            <div style={{ height: "35px" }} className="w-25 mb-5">
              <AntdSelect labelName="All other banks" options={options} />
            </div>
          </div>
        </Radio.Group>
      </section>
    </>
  );
}
