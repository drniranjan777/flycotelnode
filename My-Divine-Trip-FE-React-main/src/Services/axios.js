/* eslint-disable no-unused-vars */
import axios from "axios";
import config from "../config";
import {
  getLocalStorageToken,
  modalNotification,
  removeLocalStorageToken,
} from "../utils";

const { BASEURL } = config;
const client = axios.create({});

client.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const status = error?.response?.status;
    const message = error?.response?.data?.message || "";
    // Only an authentication failure should sign the user out; other server
    // errors (validation, a failed booking step) must keep them logged in.
    const authFailed =
      status === 401 ||
      status === 403 ||
      /jwt|token/i.test(message);
    if (authFailed) {
      removeLocalStorageToken();
      modalNotification({
        type: "error",
        message: message || "Your session has expired. Please log in again.",
      });
    } else if (status === 500) {
      modalNotification({
        type: "error",
        message: message || "Something went wrong. Please try again.",
      });
    } else {
      modalNotification({
        type: "error",
        message: error?.response?.data?.message,
      });
    }
    const errorResponse = JSON.parse(JSON.stringify(error));

    return Promise.reject(error);
  }
);

const axiosClient = (
  endpoint,
  payload = {},
  method = "get",
  token = false,
  headers = {
    "Content-Type": "application/json",
  }
) => {
  const tokens = getLocalStorageToken();
  if (tokens || token) {
    headers.Authorization = `Basic ${tokens || token}`;
  }
  let axiosConfig = {
    method: method.toLowerCase(),
  };
  // if (endpoint !== "login" && endpoint !== "verifyOtp") {
  axiosConfig.headers = headers;
  // }
  Object.keys(payload).forEach((key) => {
    if (
      payload[key] === "" ||
      payload[key] === undefined ||
      (typeof key === "number" && isNaN(key)) ||
      payload[key] === null
    ) {
      delete payload[key];
    }
  });
  if (method === "get") {
    axiosConfig.params = payload;
  } else {
    axiosConfig.data = payload;
  }

  return client(`${BASEURL}${endpoint}`, axiosConfig);
};
export default axiosClient;
