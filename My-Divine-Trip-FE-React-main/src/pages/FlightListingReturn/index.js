import React from "react";
import FlightListingReturn from "./FlightListingReturn";

export default function index({
  footer = false,
  sticky,
  trip,
  setTrip,
  setPAXValue,
  tabName,
  paxValue,
  handleFirstClose,
  flightsData,
  returenFlightsData,
  setSelectFlight,
  selectFlight,
  searchParams,
  state,
  setFlightType,
  flightType,
  setCallFlightApi,
  setState,
}) {
  return (
    <>
      <FlightListingReturn
        setState={setState}
        setCallFlightApi={setCallFlightApi}
        setFlightType={setFlightType}
        flightType={flightType}
        searchParams={searchParams}
        footer={footer}
        setTrip={setTrip}
        trip={trip}
        setPAXValue={setPAXValue}
        paxValue={paxValue}
        handleFirstClose={handleFirstClose}
        tabName={tabName}
        flightsData={flightsData}
        returenFlightsData={returenFlightsData}
        setSelectFlight={setSelectFlight}
        selectFlight={selectFlight}
        state={state}
      />
    </>
  );
}
