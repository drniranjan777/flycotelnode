import React from "react";

export default function AboutUs() {
  return (
    <>
      <div className="container">
        <div className="row">
          {/* <Zoom> */}
          <div className="col-md-4 p-0 position-relative d-none d-md-block">
            <div className="about_usImg">
              <img className="img-fluid me-4" src="abtusimg.png" alt="" />
              <img className="img-fluid" src="abtusimg.png" alt="" />
            </div>
          </div>
          {/* </Zoom> */}
          <div className="col-md-8 p-0">
            {/* <Slide> */}
            <div className="about_usTxt">
              <p className="fs-20 fw-semibold  d-none d-md-block">Our Story</p>
              <h4 className="mb-0">About Us</h4>
              <img
                src="assets/images/home-about.png"
                alt=""
                className="img-fluid pt31 pb-1 d-block d-md-none"
              />
              <p className="fw-normal para fs-18 mb-0">
                My Divine Trip is authorized by AP Tourism to conduct flight
                packages to Tirupati from Hyderabad, Mumbai, Delhi, Bangalore,
                Visakhapatnam, and other cities. My Divine Trip offers
                customized and private Tirupati darshan packages, all our
                Tirupati Darshan packages include flight tickets, assured Balaji
                darshan, sightseeing of local temples, star hotel stay, meal as
                per the package, and transportation by private AC cab.
              </p>
            </div>
            {/* </Slide> */}
          </div>
        </div>
      </div>
    </>
  );
}
