import React from "react";

export default function UPI() {
  return (
    <>
      <section className="upi m-0">
        <div className="row">
          <div className="col-md-6">
            <label>
              <b className="text-dark fs-16 font600Class">Enter UPI ID</b>
            </label>
            <div>
              <input type="text" placeholder="Enter your UPI ID" />
            </div>
            <span>
              <small
                className="text-secondry mt-2 fs-12"
                style={{ color: "#999999" }}
              >
                Payment request will be sent to the phone no. linked to your UPI
                ID
              </small>
            </span>
          </div>
          <div className="col-md-6">
            <label>
              <b className="text-dark fs-16 font600Class">SCAN QR CODE</b>
            </label>

            <div className="scanner position-absolute">
              <img
                src="assets/images/QRCode.png "
                width={150}
                height={150}
                alt=""
              />
              <button className="qr_btn QRbtn">Show QR Code</button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
