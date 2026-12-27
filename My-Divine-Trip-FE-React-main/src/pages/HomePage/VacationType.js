import React, { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import { Tab, Nav, Col, Row } from "react-bootstrap/";
import { Navigation, Pagination } from "swiper/modules";
import { Empty, Spin } from "antd";
import { useNavigate } from "react-router-dom";
import userRouteMap from "../../routeControl/userRouteMap";
import {
  checkURL,
  formatToINR,
  getPackageDates,
  getPackageRoute,
  navigateWithParam,
  packageTitle,
} from "../../utils";
import { useSelector } from "react-redux";
import { getCityData } from "../../redux/AuthSlice/index.slice";

export default function VacationType({
  categoryData,
  PackageCategoryData,
  getPackageByCategory,
  loading,
  paxValue,
  state,
}) {
  const [navigation, setNavigation] = useState(false);
  const navigate = useNavigate();
  const cityRows = useSelector(getCityData)?.rows;
  const updateNavigation = () => {
    if (window.innerWidth < 640) {
      setNavigation(true);
    } else {
      setNavigation(false);
    }
  };

  const onNavigate = (item) => {
    let obj = {
      tabName: "package",
      id: item?.id,
      name: item?.name,
      overview: item?.overview,
      adult: paxValue?.adult,
      child: paxValue.children,
      infants: paxValue?.infants,
      // startDate: state?.fromDate,
      // endDate: state?.toDate,
      ...getPackageDates(item),
      ...getPackageRoute(item, cityRows, state),
      flyingTo: item?.cities[item?.cities?.length - 1]?.cityId?.name,
    };

    if (item?.flightIncluded) {
      obj.flightType = "2";
      obj.flightStops = item?.flightStops;
      obj.preferredDepartureTimeMorning = item?.departureFlightTime;
      obj.preferredArrivalTimeAfternoon = item?.arrivalFlightTime;
    } else {
      obj.flightType = "3";
    }

    navigateWithParam(obj, navigate, userRouteMap.PACKAGESELECTIONOPTION.path);
  };

  useEffect(() => {
    updateNavigation();
    window.addEventListener("resize", updateNavigation);
    return () => {
      window.removeEventListener("resize", updateNavigation);
    };
  }, []);
  return (
    categoryData?.rows?.length > 0 && (
      <>
        <section className="vacation">
          <div className="container">
            {/* <Slide> */}

            <Row>
              <div className="col-lg-5 text-start">
                <h4 className="sectionHead px-md-0 px-3">Vacation Type</h4>
                <div className="head_p sectionHead_para px-md-0 px-3">
                  Pilgrimages, family trips and short getaways
                </div>
              </div>
            </Row>

            <div className="mt-4 mx-md-0 mx-3">
              <Tab.Container defaultActiveKey={1}>
                <Row className="mb-3">
                  <Col sm={12}>
                    <Nav
                      variant="pills"
                      className="flex-row justify-content-md-end gap-2 scroll_tabs"
                    >
                      {categoryData?.rows?.length > 0 &&
                        categoryData?.rows?.map((item, index) => (
                          <Nav.Item key={item?.id} className="rounded">
                            <Nav.Link
                              onClick={() => getPackageByCategory(item?.id)}
                              className="rounded"
                              eventKey={index + 1}
                            >
                              {item?.name}
                            </Nav.Link>
                          </Nav.Item>
                        ))}
                    </Nav>
                  </Col>
                </Row>
                <Row>
                  <Col sm={12}>
                    <Tab.Content>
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
                        {loading ? (
                          <div className="d-flex justify-content-center">
                            <Spin />
                          </div>
                        ) : PackageCategoryData?.rows?.length > 0 ? (
                          PackageCategoryData?.rows?.map((item) => (
                            <SwiperSlide key={item?.id}>
                              <div
                                className="vacation_card"
                                onClick={() => {
                                  // if (!state?.fromDate && !state?.toDate) {
                                  //   modalNotification({
                                  //     type: "error",
                                  //     message: "Please select End Date",
                                  //   });
                                  //   return;
                                  // }
                                  onNavigate(item);
                                }}
                              >
                                <div className="vcimg_wrapper">
                                  <img
                                                                        src={
                                      checkURL(item?.images)
                                        ? item?.images
                                        : "assets/images/noProducts.jpg"
                                    }
                                    className="img-fluid crd-img"
                                    alt=""
                                  />
                                </div>
                                {/* <div className="tags">
                                  <span className="offr bg-warning">
                                    Best Seller
                                  </span>
                                  <span className="hrt">
                                    <CiHeart />
                                  </span>
                                </div> */}
                                <div className="head pkg_card_body">
                                  <div className="pkg_card_meta">
                                    {item?.night}N/{item?.day}D ·{" "}
                                    {item?.cities
                                      ?.map((c) => c?.cityId?.name)
                                      .join(", ")}
                                  </div>
                                  <h6 className="pkg_card_title">
                                    {packageTitle(item?.name)}
                                  </h6>
                                  <h5 className="pkg_card_price">
                                    <small>From</small>{" "}
                                    {formatToINR(item?.basePrice)}
                                  </h5>
                                </div>
                              </div>
                            </SwiperSlide>
                          ))
                        ) : (
                          <Empty />
                        )}
                      </Swiper>
                    </Tab.Content>
                  </Col>
                </Row>
              </Tab.Container>
            </div>

            {/* </Slide> */}
          </div>
        </section>
      </>
    )
  );
}
