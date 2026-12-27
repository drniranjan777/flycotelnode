import axiosClient from "./axios";

export const registerService = (payload) => {
  return axiosClient("/auth/register", payload, "POST");
};
export const loginService = (payload) => {
  return axiosClient("/auth/login", payload, "POST");
};

export const destinationsService = (payload, query) => {
  return axiosClient(`/citys${query ? `&${query}` : ""}`, payload);
};

export const categoryService = (query) => {
  return axiosClient(`/category${query ? `?${query}` : ""}`);
};

export const packageByCategoryService = (payload) => {
  return axiosClient(`/package?categoryId=${payload?.id}`);
};
export const subscribeService = (payload) => {
  return axiosClient(`/newsletter`, payload, "POST");
};
export const packageDetailsService = (payload) => {
  return axiosClient(`/package?packageId=${payload?.id}`);
};
export const packageListingService = (query) => {
  return axiosClient(`/package${query ? `?${query}` : ""}`);
};
export const packageDetailsBasePriceService = (query) => {
  return axiosClient(`${query}`);
}
export const includedsService = (query) => {
  return axiosClient(`/includeds?${query}`);
};
export const hotelService = (query) => {
  return axiosClient(`/hotel?${query}`);
};
export const hotelwithoutQueryService = (id) => {
  return axiosClient(`/hotel/hotels-by-stars/${id}`);
};
export const cabService = (query) => {
  return axiosClient(`/cabs?${query}`);
};
export const addContactDetailsService = (payload) => {
  return axiosClient(`/contacts`, payload, "POST");
};
export const updateProfileDetailsService = (payload, id) => {
  return axiosClient(`/users/${id}`, payload, "PATCH");
};
export const uploadProfilePhotoService = (file, id) => {
  const formData = new FormData();
  formData.append("file", file);
  // Empty headers: the browser sets the multipart boundary itself.
  return axiosClient(`/users/${id}/photo`, formData, "POST", false, {});
};
export const placesService = (query) => {
  return axiosClient(
    `/citys/cities-with-package-count${query ? `?${query}` : ""}`
  );
};

export const themesService = (query) => {
  return axiosClient(
    `/category/category-package-count${query ? `?${query}` : ""}`
  );
};
export const calculateCabPriceService = (query) => {
  return axiosClient(`/package/calculate-cab-price${query ? `?${query}` : ""}`);
};
export const calculateHotelPriceService = (query) => {
  return axiosClient(
    `/package/calculate-hotel-price${query ? `?${query}` : ""}`
  );
};
export const flightService = (query) => {
  return axiosClient(`/flights${query ? `?${query}` : ""}`);
};
export const travellersDetailsService = (payload) => {
  return axiosClient(`/detail/travellers`, payload, "POST");
};
export const getMyBookingsService = () => axiosClient("/booking/mine");

export const createBookingService = (payload, token) => {
  return axiosClient(`/booking/create`, payload, "POST", token);
};
export const getFlightsService = (payload, token) => {
  return axiosClient(`/flights/search`, payload, "POST", token);
};
export const getAirlinesWithPriceService = (payload, token) => {
  return axiosClient(
    `/flights/airline_with_price_filters`,
    payload,
    "POST",
    token
  );
};
export const getFireRuleService = (payload, token) => {
  return axiosClient(`/flights/get_fare_rule`, payload, "POST", token);
};
export const getFireQuoteService = (payload, token) => {
  return axiosClient(`/flights/get_fare_quote`, payload, "POST", token);
};
export const bookTicketService = (payload, token) => {
  return axiosClient(`/flights/ticket_request`, payload, "POST", token);
};
export const createOrderService = (payload, token) => {
  return axiosClient(`/payment/create-order`, payload, "POST", token);
};

export const verifyOrderService = (payload, token) => {
  return axiosClient(`/payment/verify-payment`, payload, "POST", token);
};

export const bookPackageService = (payload) => {
  return axiosClient(`/booking/book_package`, payload, "POST");
};

export const getRoomAllocationDetails = (payload) => {
  return axiosClient(`/package/calculate-room-allocation`, payload, "POST");
};