import React, { useState, useEffect } from "react";
import { GoArrowUpRight } from "react-icons/go";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

import { Navigation, Pagination } from "swiper/modules";
import { Skeleton } from "antd";
import userRouteMap from "../../routeControl/userRouteMap";
import { useNavigate } from "react-router-dom";
import { navigateWithParam } from "../../utils";

export default function CardSlider({ loading, cityData, paxValue }) {
  const navigate = useNavigate();
  const [navigation, setNavigation] = useState(false);
  const [data, setData] = useState([]);
  const [imageLoading, setImageLoading] = useState(true);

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
      <div className="container py-100">
        <div className="popular_des">
          {/* <Slide> */}
          <div className="head d-block d-md-flex justify-content-between">
            <div>
              <h4 className="sectionHead">Popular Destinations</h4>
              <div className="head_p sectionHead_para">
                These popular destinations have a lot to offer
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
                  <SwiperSlide>
                    <div
                      className="citiesCard position-relative cursor-pointer"
                      onClick={() => {
                        localStorage.setItem("tabName", "package");
                        navigateWithParam(
                          {
                            flightType: "3",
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
                      {imageLoading && (
                        <Skeleton
                          active={imageLoading}
                          className="img-fluid card_img w-100"
                          // style={{ height: "320px" }}
                        />
                      )}
                      <img
                        src={item?.image}
                        className={`img-fluid card_img w-100 ${
                          imageLoading ? "d-none" : ""
                        }`}
                        alt=""
                        style={{ height: "320px" }}
                        onLoad={() => setImageLoading(false)}
                      />
                      <div
                        class={`citiesCard_bottom text-center position-absolute w-100 ${
                          imageLoading ? "d-none" : ""
                        }`}
                      >
                        <h4 class="text-white mb-20">{item?.name}</h4>
                        <button class="btn btn-light bg-white">
                          {item?.code}
                        </button>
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
