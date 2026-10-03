import React, { useEffect, useState } from "react";
import CardSlider from "./CardSlider";
import VacationType from "./VacationType";
import AboutUs from "./AboutUs";
import WhyChooseUs from "./WhyChooseUs";
import Testimonials from "./Testimonials";
import Footer from "./Footer";
import Banner from "./Banner/Banner";
import MobileFilter from "./Banner/mobileFilter";
import DesktopFilter from "./Banner/desktopFilter";
import {
  categoryService,
  destinationsService,
  packageByCategoryService,
} from "../../Services/index.services";
import { Skeleton, Spin } from "antd";
import { useDispatch } from "react-redux";
import {
  categoryDataDispatch,
  cityDataDispatch,
} from "../../redux/AuthSlice/index.slice";
import { logger } from "../../utils";
import moment from "moment";

function HomePage() {
  const dispatch = useDispatch();
  const [tabName, setTabName] = useState("package");
  const [trip, setTrip] = useState("1");
  const [flightType, setFlightType] = useState(1);
  const [paxValue, setPAXValue] = useState({
    adult: 1,
    children: 1,
    infants: 0,
  });
  const [state, setState] = useState({
    flyingFrom: "",
    flyingFromID: "",
    flyingTo: "",
    flyingToID: "",
    package: undefined,
    packageType: undefined,
    fromDate: moment().format("DD-MM-YYYY") || "",
    toDate: moment().add(1, "days").format("DD-MM-YYYY") || "",
  });
  const [fareType, setFareType] = useState("1");
  const [categoryData, setCategoryata] = useState([]);
  const [PackageCategoryData, setPackageCategoryata] = useState([]);
  const [vacationLoading, setVacationLoading] = useState(false);
  const [cityLoading, setCityLoading] = useState(false);
  const [cityData, setCityData] = useState([]);

  const getPackageByCategory = async (ids) => {
    setVacationLoading(true);
    try {
      let payload = {
        id: ids,
      };
      const res = await packageByCategoryService(payload);
      if (res?.status === 200) {
        setPackageCategoryata(res?.data?.package);
      }
    } catch (error) {
      console.log(error);
    }
    setVacationLoading(false);
  };

  const getData = async () => {
    setVacationLoading(true);
    try {
      const res = await categoryService();
      if (res?.status === 200) {
        if (res?.data?.Category?.rows?.length > 0) {
          setCategoryata(res?.data?.Category);
          getPackageByCategory(res?.data?.Category?.rows[0]?.id);

          dispatch(categoryDataDispatch({ data: res?.data?.Category?.rows }));
        }
      }
    } catch (error) {
      dispatch(categoryDataDispatch({}));
      logger(error);
    }
  };

  const getCityData = async () => {
    setCityLoading(true);
    try {
      const res = await destinationsService();

      if (res?.status === 200) {
        setCityData(res?.data?.city);
        dispatch(cityDataDispatch(res?.data?.city));
      }
    } catch (error) {
      dispatch(cityDataDispatch({}));
      logger(error);
    }
    setCityLoading(false);
  };

  useEffect(() => {
    getCityData();
    getData();
  }, []);
  return (
    <>
      <Banner
        getData={getData}
        getCityData={getCityData}
        tabName={tabName}
        desktopFilter={
          <DesktopFilter
            cityData={cityData}
            setFareType={setFareType}
            fareType={fareType}
            tabName={tabName}
            setTabName={setTabName}
            setPAXValue={setPAXValue}
            setTrip={setTrip}
            trip={trip}
            paxValue={paxValue}
            setState={setState}
            state={state}
            setFlightType={setFlightType}
            flightType={flightType}
          />
        }
      />

      <section className="d-lg-none px-3">
        <MobileFilter
          setFareType={setFareType}
          setPAXValue={setPAXValue}
          paxValue={paxValue}
          cityData={cityData}
          setState={setState}
          state={state}
          setFlightType={setFlightType}
          flightType={flightType}
          fareType={fareType}
          setTrip={setTrip}
          trip={trip}
        />
      </section>

      <>
        {cityLoading ? (
          <Skeleton active={cityLoading} />
        ) : (
          <section>
            <CardSlider
              className=""
              loading={cityLoading}
              cityData={cityData}
              paxValue={paxValue}
            />
          </section>
        )}
        <section className="py-100 pt-0 mt-md-0 mt-3  ">
          <VacationType
            loading={vacationLoading}
            categoryData={categoryData}
            PackageCategoryData={PackageCategoryData}
            getPackageByCategory={getPackageByCategory}
            paxValue={paxValue}
            state={state}
          />
        </section>

        <section className="py-100 pt-0">
          <AboutUs />
        </section>

        <section className="py-100 pt-0">
          <WhyChooseUs />
        </section>

        <section className="py-100 pt-0 overflow-hidden">
          <Testimonials />
        </section>
      </>

      <Footer />
    </>
  );
}

export default HomePage;
