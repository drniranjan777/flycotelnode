import HomePage from "./HomePage/index.route";
import FlightListing from ".//FlightList/index.route";
import FlightReturn from "./FlightListingReturn/index.route";
import Packages from "./Packages/index.route";
import HotelAndCabs from "./HotelAndCabs/index.route";
import PackageSelectionOption from "./PackageSelectionOption/index.route";
import Payment from "./PaymentOption/index.route";
import LoginRegistration from "./LoginRegistration/index.route";
import bookingAndReview from "./Review/index.route";
import account from "./Account/index.route";

export default function route() {
  return [
    ...HomePage(),
    ...FlightListing(),
    ...FlightReturn(),
    ...Packages(),
    ...HotelAndCabs(),
    ...PackageSelectionOption(),
    ...Payment(),
    ...LoginRegistration(),
    ...bookingAndReview(),
    ...account(),
  ];
}
