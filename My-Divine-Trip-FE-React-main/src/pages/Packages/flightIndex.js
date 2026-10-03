import React, { useEffect, useState } from "react";
import Flight from "./flight";
import { FlightReturn } from "..";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { decodeQueryData, logger } from "../../utils";
import { getCityData } from "../../redux/AuthSlice/index.slice";
import {
  getAirlinesWithPriceService,
  getFlightsService,
} from "../../Services/index.services";
import { Empty, Spin } from "antd";
import moment from "moment";

export default function FlightIndex({
  trip,
  setTrip,
  setPAXValue,
  paxValue,
  handleFirstClose,
  tabName,
  setCallFlightApi,
  callFlightApi,
  state,
  flightFilterValues,
  setAirLineData,
  flightArr,
  setFlightType,
  flightType,
  setState,
  setApiBtnLoading,
}) {
  const cityData = useSelector(getCityData);
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const searchParams = decodeQueryData(location?.search);
  const [timeSlot, setTimeSlot] = useState({
    departureTimeStart: "00:00:00",
    departureTimeEnd: "00:00:00",
  });
  const [flightsData, setFlightsData] = useState();
  const [loading, setLoading] = useState(false);
  const [selectFlight, setSelectFlight] = useState({
    flightFromType: "",
    flightReturnType: "",
    flightFrom: "",
    flightTo: "",
  });

  const getFlightData = async () => {
    setLoading(true);
    setApiBtnLoading(true);
    let flightFrom = cityData?.rows?.find(
      (item) =>
        item?.id ===
        parseFloat(state?.flyingFromID || searchParams?.flyingFromID)
    );
    let flyingTo = cityData?.rows?.find(
      (item) =>
        item?.id === parseFloat(state?.flyingToID || searchParams?.flyingToID)
    );

    console.log("searchParams", searchParams);

    try {
      let payload = {
        flyingFrom: flightFrom?.code,
        flyingTo: flyingTo?.code,
        fromDate: moment(
          state?.fromDate || searchParams?.fromDate,
          "DD-MM-YYYY"
        ).format("YYYY-MM-DD"),
        returnDate:
          state?.toDate || searchParams?.toDate
            ? moment(
                state?.toDate || searchParams?.toDate,
                "DD-MM-YYYY"
              ).format("YYYY-MM-DD")
            : "",
        // The URL is the source of truth (paxValue is only synced from it after mount).
        adult: String(searchParams?.adult ?? paxValue?.adult ?? 1),
        child: String(searchParams?.children ?? paxValue?.children ?? 0),
        infant: String(searchParams?.infants ?? paxValue?.infants ?? 0),
        journeyType: trip || searchParams?.trip,
        cabinClass:
          state?.fareType?.toString() ||
          searchParams?.fareType?.toString() ||
          "1",
        preferredDepartureTimeMorning:
          flightFilterValues?.departureTimeStart?.replaceAll("%3A", ":") ||
          "00:00:00",
        preferredArrivalTimeAfternoon:
          flightFilterValues?.departureTimeEnd?.replaceAll("%3A", ":") ||
          "00:00:00",
        // preferredDepartureTimeMorning: "08:00:00",
        // preferredArrivalTimeAfternoon: "14:00:00",
        preferredAirlines: null,
        directFlight:
          searchParams?.stops || flightFilterValues?.stops
            ? flightFilterValues?.stops === "nonstop"
              ? true
              : false || searchParams?.stops === "nonstop"
              ? true
              : false
            : true,
        oneStopFlight:
          searchParams?.stops || flightFilterValues?.stops
            ? flightFilterValues?.stops === "1stop"
              ? true
              : false || searchParams?.stops === "1stop"
              ? true
              : false
            : true,
        maxPrice:
          searchParams?.maxPrice?.toString() ||
          flightFilterValues?.maxPrice?.toString() ||
          "",
        minPrice:
          searchParams?.minPrice?.toString() ||
          flightFilterValues?.minPrice?.toString() ||
          "",
        endDuration:
          searchParams?.endDuration?.toString() ||
          flightFilterValues?.endDuration?.toString() ||
          "",
        startDuration:
          searchParams?.startDuration?.toString() ||
          flightFilterValues?.startDuration?.toString() ||
          "",
        airlineName:
          searchParams?.airlineName || flightFilterValues?.airlineName || "",
        sources: flightArr?.length > 0 ? flightArr : null,
      };

      const res = await getFlightsService(payload);
      if (res?.status === 200) {
        if (
          res?.data?.flights?.onward?.length > 0 ||
          res?.data?.flights?.return?.length > 0
        ) {
          setFlightsData({ ...res?.data?.flights, data: true });
        } else {
          setFlightsData({ data: false });
        }
      }
    } catch (error) {
      logger(error);
    }
    setApiBtnLoading(false);
    setLoading(false);
  };

  const getFilterFlightData = async () => {
    setLoading(true);
    let flightFrom = cityData?.rows?.find(
      (item) =>
        item?.id ===
        parseFloat(state?.flyingFromID || searchParams?.flyingFromID)
    );
    let flyingTo = cityData?.rows?.find(
      (item) =>
        item?.id === parseFloat(state?.flyingToID || searchParams?.flyingToID)
    );
    try {
      let payload = {
        flyingFrom: flightFrom?.code,
        flyingTo: flyingTo?.code,
        fromDate: moment(
          state?.fromDate || searchParams?.fromDate,
          "DD-MM-YYYY"
        ).format("YYYY-MM-DD"),
        returnDate:
          state?.toDate || searchParams?.toDate
            ? moment(
                state?.toDate || searchParams?.toDate,
                "DD-MM-YYYY"
              ).format("YYYY-MM-DD")
            : "",
        adult: searchParams?.adult.toString() || paxValue?.adult.toString(),
        child:
          searchParams?.children.toString() || paxValue?.children.toString(),
        infant:
          searchParams?.infants.toString() || paxValue?.infants.toString(),
        journeyType: trip || searchParams?.trip,
        cabinClass:
          state?.fareType?.toString() ||
          searchParams?.fareType?.toString() ||
          "1",
        preferredDepartureTimeMorning:
          flightFilterValues?.departureTimeStart?.replaceAll("%3A", ":") ||
          "00:00:00",
        preferredArrivalTimeAfternoon:
          flightFilterValues?.departureTimeEnd?.replaceAll("%3A", ":") ||
          "00:00:00",
        // preferredDepartureTimeMorning: "08:00:00",
        // preferredArrivalTimeAfternoon: "14:00:00",
        preferredAirlines: null,
        directFlight:
          searchParams?.fareType?.toString() === "1"
            ? false
            : searchParams?.stops || flightFilterValues?.stops
            ? searchParams?.stops === "nonstop"
              ? true
              : false || flightFilterValues?.stops === "nonstop"
              ? true
              : false
            : true,
        oneStopFlight:
          searchParams?.fareType?.toString() === "1"
            ? false
            : searchParams?.stops || flightFilterValues?.stops
            ? searchParams?.stops === "1stop"
              ? true
              : false || flightFilterValues?.stops === "1stop"
              ? true
              : false
            : true,
        maxPrice:
          searchParams?.maxPrice?.toString() ||
          flightFilterValues?.maxPrice?.toString() ||
          "",
        minPrice:
          searchParams?.minPrice?.toString() ||
          flightFilterValues?.minPrice?.toString() ||
          "",
        endDuration:
          searchParams?.endDuration?.toString() ||
          flightFilterValues?.endDuration?.toString() ||
          "",
        startDuration:
          searchParams?.startDuration?.toString() ||
          flightFilterValues?.startDuration?.toString() ||
          "",
        airlineName:
          searchParams?.airlineName || flightFilterValues?.airlineName || "",
        sources: flightArr?.length > 0 ? flightArr : null,
      };

      const response = await getAirlinesWithPriceService(payload);

      // const res = await getFlightsService(payload);

      // let arr = [res];
      // let arr1 = [response, res];

      // Promise.all(!flightFilterValues?.departureTimeStart ? arr1 : arr)
      //   .then((results) => {
      if (response?.status === 200) {
        setAirLineData(response?.data);
      }

      // if (res?.status === 200) {
      //   if (res?.data?.flights?.onward?.length > 0) {
      //     setFlightsData({ ...res?.data?.flights, data: true });
      //   } else {
      //     setFlightsData({ data: false });
      //   }
      // }
      // })
      // .catch((error) => {
      //   return error;
      // });
    } catch (error) {
      logger(error);
    }
    setLoading(false);
  };

  const onSubmit = () => {
    let data = {
      ...state,
      adult: paxValue?.adult,
      children: paxValue?.children,
      infants: paxValue?.infants,
    };
    data.trip = trip;
    Object.keys(data).forEach((key) => {
      if (data[key] === "" || data[key] === undefined || data[key] === NaN) {
        delete data[key];
      }
    });
    Object.keys(data).forEach((key) => {
      params.set(key, data[key]);
    });
    navigate({
      pathname: location.pathname,
      search: params.toString(),
    });
  };

  useEffect(() => {
    Object.keys(flightFilterValues).forEach((key) => {
      if (
        flightFilterValues[key] === "" ||
        flightFilterValues[key] === undefined ||
        flightFilterValues[key] === NaN
      ) {
        delete flightFilterValues[key];
      }
    });
    Object.keys(flightFilterValues).forEach((key) => {
      params.set(key, flightFilterValues[key]);
    });
    navigate({
      pathname: location.pathname,
      search: params.toString(),
    });
    if (
      searchParams?.tabName === "flight" ||
      flightFilterValues?.tabName === "flight"
    ) {
      getFlightData();
    }
  }, [flightArr?.length, flightFilterValues]);

  useEffect(() => {
    if (searchParams?.tabName === "flight") {
      getFilterFlightData();
    }
  }, []);

  console.log("callFlightApi", callFlightApi);

  // useEffect(() => {
  //   if (searchParams?.tabName === "flight" && queryData) {
  //     getFlightData(queryData);
  //   }
  // }, [queryData]);

  useEffect(() => {
    if (callFlightApi) {
      onSubmit();
      getFlightData();
      setCallFlightApi(false);
    }
  }, [callFlightApi]);

  return loading ? (
    <div className="loaderBox">
      <div className="container return-flt p-0 flight-section ">
        <div className="flight-loader-container">
          <div class="flight-loader">
            <div className="row mt-3">
              <Spin />
            </div>
            <br />
            Loading to flights
          </div>
        </div>
      </div>
    </div>
  ) : flightsData?.data ? (
    searchParams?.trip === "1" ? (
      <>
        <Flight
          state={state}
          setTrip={setTrip}
          trip={trip}
          setTimeSlot={setTimeSlot}
          flightsData={flightsData}
          searchParams={searchParams}
          timeSlot={timeSlot}
          setState={setState}
          setFlightType={setFlightType}
          flightType={flightType}
          setCallFlightApi={setCallFlightApi}
        />
      </>
    ) : (
      <FlightReturn
        setState={setState}
        setCallFlightApi={setCallFlightApi}
        setFlightType={setFlightType}
        flightType={flightType}
        searchParams={searchParams}
        footer
        setTrip={setTrip}
        trip={trip}
        setPAXValue={setPAXValue}
        paxValue={paxValue}
        handleFirstClose={handleFirstClose}
        tabName={tabName}
        flightsData={flightsData}
        setSelectFlight={setSelectFlight}
        selectFlight={selectFlight}
        state={state}
      />
    )
  ) : (
    <div className="loaderBox">
      <div className="container return-flt p-0 flight-section ">
        <div className="flight-loader-container">
          <Empty />
        </div>
      </div>
    </div>
  );
}
