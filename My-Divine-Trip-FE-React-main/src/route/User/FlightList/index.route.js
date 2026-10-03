import { FlightList } from "../../../pages";
import userRouteMap from "../../../routeControl/userRouteMap";

export default function route() {
  return [
    {
      path: userRouteMap.FLIGHT_LISTING.path,
      name: "Flight List",
      key: userRouteMap.FLIGHT_LISTING.path,
      private: true,
      belongsToSidebar: true,
      element: <FlightList />,
    },
  ];
}
