import React, { useState, useEffect } from "react";
import { GoArrowUpRight } from "react-icons/go";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

import { Navigation, Pagination } from "swiper/modules";
import userRouteMap from "../../routeControl/userRouteMap";
import { useNavigate } from "react-router-dom";
import { navigateWithParam } from "../../utils";

export default function CardSlider({ loading, cityData, paxValue }) {
  const navigate = useNavigate();
  const [navigation, setNavigation] = useState(false);
  const [data, setData] = useState([]);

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

  useEffect(() => {
    if (cityData?.rows?.length) {
      let filterData = cityData?.rows?.filter(
        (item) => item?.isPopularDestinations === true && item
      );
      setData(filterData);
    }
  }, [cityData]);

  return (
    data?.length > 0 && (
      <div className="container home_section">
        <div className="popular_des">
          {/* <Slide> */}
          <div className="head d-block d-md-flex justify-content-between">
            <div>
              <h4 className="sectionHead">Popular Destinations</h4>
              <div className="head_p sectionHead_para">
                Temple towns and heritage cities our travellers love
              </div>
            </div>

            {/* <div className="d-none d-md-block">
              <button className="btn show_btn py-2 mt-3 mt-md-0 w-100">
                <span style={{ fontWeight: "500" }}>View All Destinations</span>
                <span className="icn fs-5 me-1 d-flex">
                  <GoArrowUpRight />
                </span>
              </button>
            </div> */}
          </div>
          {/* </Slide> */}
          <div className="slider-container mt-4 mx-md-0 mx-3">
            <Swiper
              modules={[Navigation, Pagination]}
              slidesPerView={2}
              spaceBetween={12}
              loop={true}
              navigation={navigation}
              autoplay={{
                delay: 2500,
                disableOnInteraction: false,
              }}
              className="mySwiper"
              breakpoints={{
                480: {
                  slidesPerView: 2,
                },
                640: {
                  slidesPerView: 3,
                },
                992: {
                  slidesPerView: 4,
                },
              }}
            >
              {data?.length > 0 &&
                data?.map((item) => (
                  <SwiperSlide key={item?.id}>
                    <div
                      className="citiesCard position-relative cursor-pointer"
                      onClick={() => {
                        localStorage.setItem("tabName", "package");
                        navigateWithParam(
                          {
                            flightType: "1",
                            flyingToID: item?.id,
                            flyingTo: item?.name,
                            code: item?.code,
                            tabName: "package",
                            adult: paxValue?.adult,
                            children: paxValue.children,
                            infants: paxValue?.infants,
                          },
                          navigate,
                          userRouteMap.PACKAGE.path
                        );
                      }}
                    >
                      <img
                        src={item?.image}
                        className="card_img w-100"
                        alt={item?.name}
                        loading="lazy"
                      />
                      <div
                        className="citiesCard_bottom text-center position-absolute w-100"
                      >
                        <h4 className="text-white">{item?.name}</h4>
                        <button className="btn btn-light bg-white">View Packages</button>
                      </div>
                    </div>
                  </SwiperSlide>
                ))}
            </Swiper>
          </div>
        </div>
      </div>
    )
  );
}
