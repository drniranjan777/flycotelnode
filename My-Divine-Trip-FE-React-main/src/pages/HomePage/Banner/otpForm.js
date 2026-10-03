import React from "react";
import { Offcanvas } from "react-bootstrap";

function OtpForm({show, handleClose}) {
  return (
    <>
      <Offcanvas show={show} onHide={handleClose} placement="bottom" className="d-none d-lg-block">
      <Offcanvas.Header closeButton>
        <Offcanvas.Title>OTP</Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body>
        <div className="modal-header">
          <div className="text-center w-100">
            <h1
              className="modal-title text-center w-100 fs-5"
              id="exampleModalLabel"
            >
              Let's go!
            </h1>
            <div>
              <img src="assets/images/mobile.png" alt="" />
            </div>
          </div>
        </div>
        <div className="text-center">
          <h5 className="text-warning">OTP Sent to Your Mobile Number</h5>
          <p className="mb-0">
            <small>Please enter the code we sent you.</small>
          </p>
          <div>
            <small className="text-dark">+91 889-898-8874</small>
          </div>
          <div>
            <small className="text-dark">Confirmation code</small>
          </div>
        </div>
    
        <form className="p-4">
          <div class="otp">
            <div id="inputs" class="inputs">
              <input
                class="input"
                type="text"
                inputmode="numeric"
                maxlength="1"
              />
              <input
                class="input"
                type="text"
                inputmode="numeric"
                maxlength="1"
              />
              <input
                class="input"
                type="text"
                inputmode="numeric"
                maxlength="1"
              />
              <input
                class="input"
                type="text"
                inputmode="numeric"
                maxlength="1"
              />
            </div>
          </div>
          <div className="mt-4">
            <button className="btn btn-uni w-100">Verify</button>
          </div>
    
          <div className="text-center mt-3">
            <a href="" className="text-warning">
              <small>Resend code or Call</small>
            </a>
          </div>
        </form>
      </Offcanvas.Body>
      </Offcanvas>
      <div className="desktop-otp">
      <div className="modal-header border-bottom-0">
          <div className="text-center w-100">
            <h1
              className="modal-title text-center w-100 fs-5"
              id="exampleModalLabel"
            >
              Let's go!
            </h1>
            <div>
              <img src="assets/images/mobile.png" alt="" />
            </div>
          </div>
        </div>
        <div className="text-center">
          <h5 className="text-warning">OTP Sent to Your Mobile Number</h5>
          <p className="mb-0">
            <small>Please enter the code we sent you.</small>
          </p>
          <div>
            <small className="text-dark">+91 889-898-8874</small>
          </div>
          <div>
            <small className="text-dark">Confirmation code</small>
          </div>
        </div>
    
        <form className="p-4">
          <div class="otp">
            <div id="inputs" class="inputs">
              <input
                class="input"
                type="text"
                inputmode="numeric"
                maxlength="1"
              />
              <input
                class="input"
                type="text"
                inputmode="numeric"
                maxlength="1"
              />
              <input
                class="input"
                type="text"
                inputmode="numeric"
                maxlength="1"
              />
              <input
                class="input"
                type="text"
                inputmode="numeric"
                maxlength="1"
              />
            </div>
          </div>
          <div className="mt-4">
            <button className="btn btn-uni w-100">Verify</button>
          </div>
    
          <div className="text-center mt-3">
            <a href="" className="text-warning">
              <small>Resend code or Call</small>
            </a>
          </div>
        </form>
      </div>
    </>
  );
}

export default OtpForm;
