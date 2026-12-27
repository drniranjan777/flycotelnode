import React from "react";

export default function AboutUs() {
  return (
    <>
      <div className="container">
        <div className="row g-0 about_us_card">
          <div className="col-md-5">
            <img
              src="assets/images/home-about.png"
              alt="Tirumala temple"
              className="about_us_photo"
            />
          </div>
          <div className="col-md-7 d-flex align-items-center">
            <div className="about_usTxt">
              <p className="about_us_tag">Our Story</p>
              <h4 className="mb-0">About Us</h4>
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
