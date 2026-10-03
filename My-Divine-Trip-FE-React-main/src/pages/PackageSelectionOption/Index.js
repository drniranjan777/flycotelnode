import React, { useEffect, useState } from "react";
import PackageSelectionOption from "./PackageSelectionOption";
import { useLocation } from "react-router-dom";
import {
  getFlightsService,
  packageDetailsService,
} from "../../Services/index.services";
import { Spin } from "antd";
import { decodeQueryData, logger } from "../../utils";
import { useSelector } from "react-redux";
import { getCityData } from "../../redux/AuthSlice/index.slice";
import moment from "moment";
import { Grid } from "react-loader-spinner";

export default function Index() {
  const location = useLocation();
  const cityData = useSelector(getCityData);
  const params = location?.search ? decodeQueryData(location?.search) : "";
  const [loading, setLoading] = useState(false);
  const [hotelIDS, setHotelIDS] = useState();
  // const [selecthotelsArr, setSelectHotelsArr] = useState([]);
  const [flightsData, setFlightsData] = useState([]);
  const [PackageCategoryData, setPackageCategoryata] = useState([]);
  const [flightListLoading, setFlightListLoading] = useState(false);

  const getPackageByCategory = async (ids) => {
    setLoading(true);
    try {
      let payload = {
        id: ids,
      };
      const res = await packageDetailsService(payload);
      if (res?.status === 200) {
        setPackageCategoryata(res?.data?.package?.rows[0]);
        const valuesArray = Object.values(res?.data?.package?.rows[0]?.hotel);
        if (valuesArray?.length > 0) {
          setHotelIDS(valuesArray.join(","));
        }
      }
    } catch (error) {
      logger(error);
    }
    setLoading(false);
  };

  const getFilterFlightData = async () => {
    setFlightListLoading(true);
    let flightFrom = cityData?.rows?.find(
      (item) => item?.name === params?.flyingFrom
    );
    let flyingTo = cityData?.rows?.find(
      (item) => item?.name === params?.flyingTo
    );
    try {
      let payload = {
        flyingFrom: flightFrom?.code,
        flyingTo: flyingTo?.code,
        fromDate: moment(params?.startDate, "DD-MM-YYYY").format("YYYY-MM-DD"),
        returnDate: params?.endDate
          ? moment(params?.endDate, "DD-MM-YYYY").format("YYYY-MM-DD")
          : "",
        adult: Number(params?.adult),
        child: Number(params?.child),
        infant: Number(params?.infants),
        journeyType: "2",
        cabinClass: "1",
        preferredDepartureTimeMorning: params?.preferredDepartureTimeMorning
          ? params?.preferredDepartureTimeMorning
              ?.replace(/%3A/g, ":")
              .replace(/%/g, ":")
          : "",
        preferredArrivalTimeAfternoon: params?.preferredArrivalTimeAfternoon
          ? params?.preferredArrivalTimeAfternoon
              ?.replace(/%3A/g, ":")
              .replace(/%/g, ":")
          : "",
        // preferredAirlines: null,
        directFlight: parseFloat(params?.flightStops) > 0 ? true : false,
        oneStopFlight: parseFloat(params?.flightStops) > 0 ? false : true,
        // sources: null,
      };

      // console.log(payload,'payload test')
      const res = await getFlightsService(payload);
      if (res?.status === 200) {
        if (res?.data?.flights?.onward?.length > 0) {
          console.log(res?.data?.flights,'flight data')
          setFlightsData({ ...res?.data?.flights, data: true });
        } else {
          setFlightsData({ data: false });
        }
      }
    } catch (error) {
      logger(error);
    }
    setFlightListLoading(false);
  };

  useEffect(() => {
    if (params?.id) {
      getPackageByCategory(params?.id);
      if (params?.flightType !== "3") {
        getFilterFlightData();
      }
    }
  }, []);

  return loading ? (
    <div className="loaderBox">
      {/* <Spin /> */}
      <Grid
        visible={true}
        height="80"
        width="80"
        color="#F7CC42"
        ariaLabel="grid-loading"
        radius="12.5"
        wrapperStyle={{}}
        wrapperClass="grid-wrapper"
      />
    </div>
  ) : (
    <PackageSelectionOption
      flightListLoading={flightListLoading}
      flightsData={flightsData}
      PackageCategoryData={PackageCategoryData}
      tabName={params?.tabName}
      hotelIDS={hotelIDS}
      params={params}
      // selecthotelsArr={selecthotelsArr}
      // setSelectHotelsArr={setSelectHotelsArr}
    />
  );
}
