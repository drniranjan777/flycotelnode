import { baseRoutes } from "../../../helpers/baseRoutes";

const accessRoute = {
  BOOKING_REVIEW: {
    path: `${baseRoutes.adminBaseRoutes}booking-and-review`,
  },
  PACKAGE_BOOKING_REVIEW: {
    path: `${baseRoutes.adminBaseRoutes}package-booking-and-review`,
  },
};

export default accessRoute;
