import React from "react";
import { FaStar } from "react-icons/fa6";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Slide, Zoom } from "react-awesome-reveal";

export default function Testimonials() {
  const settings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 7,
    slidesToScroll: 1,
    // autoplay: true,
    autoplaySpeed: 2000,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true,
          dots: true,
        },
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          initialSlide: 2,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };
  return (
    <>
      <div className="container">
        <div className="testimonials">
          {/* <Slide> */}
            <div>
              <div class="head text-center">
                <h5>Testimonials</h5>
                <h1 className="mt-4">Don't take our word for it</h1>
                <p className="mt-md-5 mt-3">
                  "I had the most incredible vacation experience thanks to the
                  amazing team at XYZ Travel Agency! From the moment I contacted
                  them, their friendly and knowledgeable staff helped me plan the
                  perfect itinerary. They took care of every detail, from booking
                  flights and accommodations to arranging local tours and
                  activities.”
                </p>
              </div>
            </div>
          {/* </Slide> */}


          <div className=" text-center mt-4">
            <span className="star rated">
              <FaStar />
            </span>
            <span className="star rated">
              <FaStar />
            </span>
            <span className="star rated">
              <FaStar />
            </span>
            <span className="star rated">
              <FaStar />
            </span>
            <span className="star">
              <FaStar />
            </span>
          </div>

          <div className="sliderLiftRight mt-md-5 text-center">
            {/* <Zoom> */}
              <Slider {...settings}>
                <div>
                  <div className="d-flex justify-content-center">
                    <img className="img-fluid" src="testimonials/test1.png" alt="" />
                  </div>
                  <h5>Osinachi</h5>
                </div>
                <div>
                  <div className="d-flex justify-content-center">
                    <img className="img-fluid" src="testimonials/test2.png" alt="" />
                  </div>
                  <h5>Osinachi</h5>
                </div>
                <div>
                  <div className="d-flex justify-content-center">
                    <img className="img-fluid" src="testimonials/test3.png" alt="" />
                  </div>
                  <h5>Nora Acholo</h5>
                </div>
                <div>
                  <div className="d-flex justify-content-center">
                    <img className="img-fluid" src="testimonials/test1.png" alt="" />
                  </div>
                  <h5>Nora Acholo</h5>
                </div>
                <div>
                  <div className="d-flex justify-content-center">
                    <img className="img-fluid" src="testimonials/test2.png" alt="" />
                  </div>
                  <h5>Nora Acholo</h5>
                </div>
                <div>
                  <div className="d-flex justify-content-center">
                    <img className="img-fluid" src="testimonials/test3.png" alt="" />
                  </div>
                  <h5>Nora Acholo</h5>
                </div>
                <div>
                  <div className="d-flex justify-content-center">
                    <img className="img-fluid" src="testimonials/test1.png" alt="" />
                  </div>
                  <h5>Nora Acholo</h5>
                </div>
              </Slider>
            {/* </Zoom> */}
          </div>
        </div>
      </div>
    </>
  );
}
