import React, { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import { Navigation, Pagination, Autoplay } from "swiper/modules";

import { Zoom, Slide } from "react-awesome-reveal";

export default function WhyChooseUs() {
  const [navigation, setNavigation] = useState(false);

  const updateNavigation = () => {
    if (window.innerWidth < 640) {
      setNavigation(true);
    } else {
      setNavigation(false);
    }
  };

  useEffect(() => {
    updateNavigation();
    window.addEventListener("resize", updateNavigation);
    return () => {
      window.removeEventListener("resize", updateNavigation);
    };
  }, []);
  return (
    <>
      <div className="container">
        <div className="why_choose">

          {/* <Slide> */}
            <div>
              <div class="head mb-4 text-center">
                <h4 className="sectionHead">Why Choose Us</h4>
                <div className="head_p sectionHead_para">Everything for your darshan trip, planned in one place</div>
              </div>
            </div>
          {/* </Slide> */}
          <Swiper
                      modules={[Navigation, Pagination]}
                      // slidesPerView={2}
                      spaceBetween={12}
                      loop={true}
                      navigation={navigation}
                      autoplay={{
                        delay: 2500,
                        disableOnInteraction: false,
                      }}
                      className="mySwiper"
                      breakpoints={{
                        992: {
                          slidesPerView: 3,
                        },
                        640: {
                          slidesPerView: 2,
                        },
                        480: {
                          slidesPerView: 1,
                        },
                      }}
                    >

                <SwiperSlide >
                  <div className="text-center hcard">
                    <img
                      className="img-fluid"
                      src="assets/images/1.svgfill.png"
                      alt=""
                    />
                    <div className="mt-3">
                      <h5>Best Price Guarantee</h5>
                      <p>
                        Transparent all-inclusive prices with no hidden charges on flights, stays or darshan.
                      </p>
                    </div>
                  </div>
                </SwiperSlide>

                <SwiperSlide>
                  <div className="text-center hcard"> 
                    <img
                      className="img-fluid"
                      src="assets/images/2.svgfill.png"
                      alt=""
                    />
                    <div className="mt-3">
                      <h5>Easy & Quick Booking</h5>
                      <p>
                        Book flights, hotel, cab and darshan together in a few simple steps.
                      </p>
                    </div>
                  </div>
                </SwiperSlide>
  
           
                <SwiperSlide >
                  <div className="text-center hcard">
                    <img
                      className="img-fluid"
                      src="assets/images/3.svgfill.png"
                      alt=""
                      style={{width:'70px', height:'71px'}}
                    />
                    <div className="mt-3">
                      <h5>Customer Care 24/7</h5>
                      <p>
                        Our travel experts are available round the clock before and during your trip.
                      </p>
                    </div>
                  </div>
                </SwiperSlide>
           
          
          </Swiper>

        </div>
      </div>
    </>
  );
}
