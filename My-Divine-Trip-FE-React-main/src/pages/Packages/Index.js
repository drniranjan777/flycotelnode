/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import Packages from "./Packages";
import {
  hotelwithoutQueryService,
  packageListingService,
  placesService,
  themesService,
} from "../../Services/index.services";
import { useLocation, useNavigate } from "react-router-dom";
import { decodeQueryData, logger } from "../../utils";

export default function Package() {
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const searchParams = decodeQueryData(location?.search);
  const [PackageCategoryData, setPackageCategoryata] = useState([]);
  const [hotelData, setHotelData] = useState([]);
  const [placeLoader, setPlaceLoader] = useState(false);
  const [placeData, setPlaceData] = useState([]);
  const [searchCity, setSearchCity] = useState("");
  const [categoryLoader, setCategoryLoader] = useState(false);
  const [themesData, setThemesData] = useState([]);
  const [searchCategory, setSearchCategory] = useState("");
  const [flightType, setFlightType] = useState(
    searchParams?.flightType ? parseFloat(searchParams?.flightType) : 2
  );
  const [tabName, setTabName] = useState(searchParams?.tabName);
  const [queryData, setQueryData] = useState();
  const [state, setState] = useState({ ...searchParams });
  const [paxValue, setPAXValue] = useState({
    adult: "1",
    children: "1",
    infants: 0,
  });
  const [filtersValue, setFiltersValue] = useState({
    limit: "50",
    page: "1",
    hotel: "",
    // byCity: "",
    categoryId: "",
    byCity: parseFloat(searchParams?.flyingToID) || "",
    packageType: searchParams?.packageType || "",
    adult: searchParams?.adult || "",
    child: searchParams?.children || "",
    infant: searchParams?.infants || "",
    flightIncluded: searchParams?.flightType || "",
    nightFrom: "",
    nightTo: "",
    pricefrom: "",
    priceTo: "",
    endDate: searchParams?.toDate || "",
    startDate: searchParams?.fromDate || "",
    minPrice: "",
    maxPrice: "",
  });
  const [hotelArr, setHotelArr] = useState([]);
  const [flightArr, setFlightArr] = useState([]);
  const [callFlightApi, setCallFlightApi] = useState(false);

  const [flightFilterValues, setFlightFilterValues] = useState({
    ...searchParams,
    departureTimeStart: searchParams?.departureTimeStart?.replaceAll(
      "%3A",
      ":"
    ),
    departureTimeEnd: searchParams?.departureTimeEnd?.replaceAll("%3A", ":"),
  });

  const priceArr = [
    {
      id: 1,
      priceTo: 15000,
      pricefrom: 40000,
      count: 75,
    },
    {
      id: 2,
      priceTo: 40000,
      pricefrom: 45000,
      count: 38,
    },
    { id: 3, priceTo: 45000, pricefrom: 60000, count: 68 },
    { id: 4, priceTo: 60000, pricefrom: 135000, count: 34 },
  ];

  const getPackageByCategory = async (query) => {
    setLoading(true);
    try {
      // let query = "";
      // if (searchParams?.id) {
      //   query = `packageId=${searchParams?.id}${value ? `&${value}` : ""}`;
      // } else {
      //   query = modifiedUrlData(searchParams);
      // }
      const res = await packageListingService(query);
      if (res?.status === 200) {
        setPackageCategoryata(res?.data?.package);
      } else {
        setPackageCategoryata([]);
      }
    } catch (error) {
      logger(error);
    }
    setLoading(false);
  };

  const getHotel = async () => {
    try {
      const hotelRes = await hotelwithoutQueryService(searchParams?.flyingToID);
      if (hotelRes?.status === 200) {
        setHotelData(hotelRes?.data?.hotel);
      }
    } catch (error) {
      logger(error);
    }
  };

  const getPlaces = async (val) => {
    setPlaceLoader(true);
    try {
      let query;
      if (val !== "" && val !== undefined) {
        query = `name=${val}`;
      }
      const cityRes = await placesService(query);
      if (cityRes?.status === 200) {
        setPlaceData(cityRes?.data?.city?.splice(0, 5));
      }
    } catch (error) {
      logger(error);
    }
    setPlaceLoader(false);
  };

  const getThemes = async (val) => {
    setCategoryLoader(true);
    try {
      let query;
      if (val !== "" && val !== undefined) {
        query = `name=${val}`;
      }

      const categoryRes = await themesService(query);

      if (categoryRes?.status === 200) {
        setThemesData(categoryRes?.data?.Category?.splice(0, 5));
      }
    } catch (error) {
      logger(error);
    }
    setCategoryLoader(false);
  };

  const getFilterValue = (type, value) => {
    if (type === "flight") {
      if (!flightArr?.includes(value)) {
        // flightArr.shift();
        setFlightArr([...flightArr, value]);
      } else {
        let test = flightArr.filter((item) => item !== value);
        setFlightArr(test);
      }
    }
    if (type === "hotel") {
      if (!hotelArr?.includes(value)) {
        hotelArr.shift();
        setHotelArr([...hotelArr, value]);
      } else {
        let test = hotelArr.filter((item) => item !== parseFloat(value));
        setHotelArr(test);
      }
    }
    if (type === "places") {
      if (value?.target?.checked) {
        setFiltersValue({
          ...filtersValue,
          byCity: value?.target?.value || "",
        });
        let filterVal = placeData?.find(
          (item) => item?.id === parseFloat(value?.target?.value)
        );
        params.set("flyingToID", filterVal?.id);
        params.set("flyingTo", filterVal?.name);
      }
      navigate({
        pathname: location.pathname,
        search: params.toString(),
      });
    }
    if (type === "budget") {
      if (value?.target?.checked) {
        let filterVal = priceArr?.find(
          (item) => item?.id === parseFloat(value?.target?.value)
        );
        setFiltersValue({
          ...filtersValue,
          pricefrom: filterVal?.pricefrom,
          priceTo: filterVal?.priceTo || "",
        });
        params.set("priceTo", filterVal?.priceTo);
        params.set("pricefrom", filterVal?.pricefrom);
      }
      navigate({
        pathname: location.pathname,
        search: params.toString(),
      });
    }
    if (type === "themes") {
      if (value?.target?.checked) {
        setFiltersValue({
          ...filtersValue,
          categoryId: value?.target?.value || "",
        });
        params.set("categoryId", value?.target?.value);
      } else {
        setFiltersValue({
          ...filtersValue,
          categoryId: "",
        });
        params.delete("categoryId");
      }
      navigate({
        pathname: location.pathname,
        search: params.toString(),
      });
    }
  };

  useEffect(() => {
    if (
      filtersValue?.hotel !== "" ||
      filtersValue?.places !== "" ||
      filtersValue?.themes !== ""
    ) {
      Object.keys(filtersValue).forEach((key) => {
        if (
          filtersValue[key] === "" ||
          filtersValue[key] === undefined ||
          filtersValue[key] === NaN
        ) {
          delete filtersValue[key];
        }
      });
      const queryString = new URLSearchParams(filtersValue).toString();
      let decodedQuery = decodeURIComponent(queryString);

      setQueryData(decodedQuery);
    }
  }, [filtersValue]);

  const onSubmit = () => {
    let data = {
      limit: 50,
      page: 1,
      byCity: filtersValue?.byCity,
      packageType: state?.packageType,
      adult: paxValue?.adult,
      child: paxValue?.children,
      infant: paxValue?.infants,
      flightIncluded: flightType,
      // flightType: flightType,
      endDate: state?.toDate,
      startDate: state?.fromDate,
    };

    Object.keys(data).forEach((key) => {
      if (data[key] === "" || data[key] === undefined || data[key] === NaN) {
        delete data[key];
      }
    });

    let queryObj = {
      limit: 50,
      page: 1,
      byCity: state?.byCity,
      packageType: state?.packageType,
      adult: paxValue?.adult,
      child: paxValue?.children,
      infant: paxValue?.infants,
      flightIncluded: flightType,
      endDate: state?.toDate,
      startDate: state?.fromDate,
    };

    Object.keys(queryObj).forEach((key) => {
      params.set(key, queryObj[key]);
    });

    navigate({
      pathname: location.pathname,
      search: params.toString(),
    });
    const queryString = new URLSearchParams(data).toString();
    let decodedQuery = decodeURIComponent(queryString);

    getPackageByCategory(decodedQuery);
  };

  useEffect(() => {
    if (searchParams?.tabName === "package" && queryData) {
      getPackageByCategory(queryData);
    }
  }, [queryData]);

  useEffect(() => {
    if (hotelArr) {
      setFiltersValue({
        ...filtersValue,
        hotelStar: hotelArr?.length > 0 ? hotelArr[0] : "",
      });
    }
  }, [hotelArr]);

  useEffect(() => {
    if (searchParams?.tabName === "package") {
      getHotel();
    }
  }, []);

  useEffect(() => {
    if (searchParams?.tabName === "package" && searchCity?.length >= 3) {
      getPlaces(searchCity);
    } else if (
      searchParams?.tabName === "package" &&
      searchCity === "" &&
      searchCity?.length < 3
    ) {
      getPlaces();
    }
  }, [searchCity]);
  useEffect(() => {
    if (searchParams?.tabName === "package" && searchCategory?.length >= 3) {
      getThemes(searchCategory);
    } else if (
      searchParams?.tabName === "package" &&
      searchCategory === "" &&
      searchCategory?.length < 3
    ) {
      getThemes();
    }
  }, [searchCategory]);

  return (
    <Packages
      priceArr={priceArr}
      setPAXValue={setPAXValue}
      paxValue={paxValue}
      onSubmit={(data) => {
        if (tabName === "package") {
          // getPackageByCategory(data);
          onSubmit();
        } else {
          setCallFlightApi(true);
        }
      }}
      // onSubmit={onSubmit}
      setState={setState}
      state={state}
      hotelArr={hotelArr}
      loading={loading}
      PackageCategoryData={PackageCategoryData}
      hotelData={hotelData}
      placeLoader={placeLoader}
      placeData={placeData}
      getPlaces={getPlaces}
      setSearchCity={setSearchCity}
      categoryLoader={categoryLoader}
      setSearchCategory={setSearchCategory}
      themesData={themesData}
      getFilterValue={getFilterValue}
      setFiltersValue={setFiltersValue}
      filtersValue={filtersValue}
      setFlightType={setFlightType}
      flightType={flightType}
      setCallFlightApi={setCallFlightApi}
      callFlightApi={callFlightApi}
      flightFilterValues={flightFilterValues}
      setFlightFilterValues={setFlightFilterValues}
      setFlightArr={setFlightArr}
      flightArr={flightArr}
      setTabName={setTabName}
      tabName={tabName}
    />
  );
}
