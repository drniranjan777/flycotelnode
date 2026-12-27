import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Empty, Spin } from "antd";
import { TbEdit } from "react-icons/tb";
import { ModalComponent } from "../../components";
import ProfileUpdateForm from "./profileUpdate";
import { selectUserData } from "../../redux/AuthSlice/index.slice";
import { getMyBookingsService } from "../../Services/index.services";
import {
  checkURL,
  dateFormatter,
  formatToINR,
  getLocalStorageToken,
  logger,
  packageTitle,
} from "../../utils";

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

const PackageBooking = ({ booking }) => (
  <div className="bk_card">
    {checkURL(booking?.image) && <img src={booking?.image} alt="" />}
    <div className="bk_body">
      <h6>{packageTitle(booking?.name)}</h6>
      <p>
        {dateFormatter(booking?.startDate, "DD MMM")} –{" "}
        {dateFormatter(booking?.endDate, "DD MMM YYYY")}
      </p>
      <p>
        {plural(
          (booking?.adult || 0) + (booking?.child || 0) + (booking?.infant || 0),
          "traveller"
        )}
      </p>
    </div>
    <div className="bk_side">
      <b>{formatToINR(booking?.total || 0)}</b>
      <span className="bk_status">{booking?.status}</span>
    </div>
  </div>
);

const FlightBooking = ({ booking }) => {
  const segments = booking?.segments || [];
  const first = segments[0];
  const last = segments[segments.length - 1];
  return (
    <div className="bk_card">
      <img
        className="airline_logo"
        src={`assets/AirlineLogo/${first?.Airline?.AirlineCode}.gif`}
        alt=""
      />
      <div className="bk_body">
        <h6>
          {first?.Origin?.Airport?.CityName} →{" "}
          {last?.Destination?.Airport?.CityName}
        </h6>
        <p>
          {dateFormatter(first?.Origin?.DepTime, "DD MMM YYYY, HH:mm")} ·{" "}
          {first?.Airline?.AirlineName} {first?.Airline?.AirlineCode}-
          {first?.Airline?.FlightNumber}
        </p>
        <p>{plural(booking?.travellers || 0, "traveller")}</p>
      </div>
      <div className="bk_side">
        <b>{formatToINR(booking?.total || 0)}</b>
        <span className="bk_status">PNR {booking?.pnr}</span>
      </div>
    </div>
  );
};

export default function Account() {
  const userData = useSelector(selectUserData);
  const user = userData?.user;
  const isLoggedIn = !!getLocalStorageToken() && !!user?.id;
  const [modalState, setModalState] = useState(false);
  const [bookingTab, setBookingTab] = useState("packages");
  const [bookings, setBookings] = useState({ packages: [], flights: [] });
  const [loading, setLoading] = useState(isLoggedIn);

  useEffect(() => {
    if (!isLoggedIn) return;
    getMyBookingsService()
      .then((res) => setBookings(res?.data))
      .catch(logger)
      .finally(() => setLoading(false));
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return (
      <div className="container py-5">
        <Empty description="Please log in to see your profile and bookings" />
      </div>
    );
  }

  const details = [
    ["Email", user?.email],
    ["Date of birth", user?.dob && dateFormatter(user?.dob, "DD MMM YYYY")],
    ["Address", user?.address],
  ];
  const rows = bookings?.[bookingTab] || [];

  return (
    <div className="container acc_page">
      <div className="acc_grid">
        <aside className="acc_profile">
          <img
            src={checkURL(user?.photo) ? user?.photo : "assets/images/noImage.jpg"}
            alt=""
          />
          <h5>{user?.name}</h5>
          <dl>
            {details.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value || "Not added"}</dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            className="btn btn_uni w-100"
            onClick={() => setModalState(true)}
          >
            <TbEdit /> Update profile
          </button>
        </aside>

        <section className="acc_bookings">
          <h4>My bookings</h4>
          <div className="acc_tabs">
            {["packages", "flights"].map((tab) => (
              <button
                type="button"
                key={tab}
                className={bookingTab === tab ? "active" : ""}
                onClick={() => setBookingTab(tab)}
              >
                {tab === "packages" ? "Packages" : "Flights"} (
                {bookings?.[tab]?.length || 0})
              </button>
            ))}
          </div>
          {loading ? (
            <div className="text-center py-5">
              <Spin />
            </div>
          ) : rows.length > 0 ? (
            rows.map((booking) =>
              bookingTab === "packages" ? (
                <PackageBooking key={booking.id} booking={booking} />
              ) : (
                <FlightBooking key={booking.id} booking={booking} />
              )
            )
          ) : (
            <Empty description={`No ${bookingTab} booked yet`} />
          )}
        </section>
      </div>

      <ModalComponent
        className="login_registration"
        show={modalState}
        modalHeader="Update profile"
        onHandleCancel={() => setModalState(false)}
      >
        <ProfileUpdateForm setModalState={setModalState} userData={userData} />
      </ModalComponent>
    </div>
  );
}
