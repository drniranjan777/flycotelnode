/* eslint-disable no-underscore-dangle */

import CryptoJS from "crypto-js";
import config from "../config";
import moment from "moment";

export const setLocalStorageToken = (token) => {
  localStorage.setItem(
    `${config.NAME_KEY}:token`,
    CryptoJS.AES.encrypt(token, `${config.NAME_KEY}-token`).toString()
  );
};

export const getLocalStorageToken = () => {
  const token = localStorage.getItem(`${config.NAME_KEY}:token`);
  if (token) {
    try {
      const bytes = CryptoJS.AES.decrypt(token, `${config.NAME_KEY}-token`);
      return bytes?.toString(CryptoJS?.enc?.Utf8) || false;
    } catch (error) {
      // Unreadable value (corrupted or saved by another app): treat as logged out.
      return false;
    }
  }
  return false;
};
export const removeLocalStorageToken = (navigate) => {
  localStorage.removeItem(`${config.NAME_KEY}:token`);
  if (navigate) {
    navigate("/");
  }
};

export const navigateWithParam = (data, navigate, pathname) => {
  const searchParams = new URLSearchParams(data).toString();
  navigate(`${pathname}?${searchParams}`);
};

export function decodeQueryData(data) {
  return JSON?.parse(
    `{"${decodeURI(data)
      .replace(/"/g, '\\"')
      .replace(/&/g, '","')
      .replace(/=/g, '":"')
      .replace("?", "")}"}`
  );
}

export function decodeData(data) {
  return decodeURIComponent(data);
}

export function modifiedUrlData(data) {
  let filteredObj = Object.fromEntries(
    Object.entries(data).filter(
      ([key, value]) => value !== "undefined" && value !== ""
    )
  );
  let obj = {
    limit: 10,
    page: 1,
    // flyingFromID: filteredObj?.flyingFromID,
    packageId: filteredObj?.flyingToID,
    adult: filteredObj?.adult,
    child: filteredObj?.children,
    infant: filteredObj?.infants,
    // withFlight: filteredObj?.flightType,
  };
  if (filteredObj?.packageID) {
    obj["packageType"] = decodeURIComponent(filteredObj?.packageID);
  }
  if (filteredObj?.fromDate) {
    obj["fromDate"] = decodeURIComponent(filteredObj?.fromDate);
  }
  if (filteredObj?.toDate) {
    obj["toDate"] = decodeURIComponent(filteredObj?.toDate);
  }
  // let modifiedString = Object.entries(obj)
  //   .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
  //   .join("?");
  let modifiedString = new URLSearchParams(obj).toString();

  return modifiedString;
}

export function getCommasValue(data) {
  let result = data.length > 1 ? data.join(",") : data[0].toString();
  return result;
}

export const checkValidData = (data) => {
  return data || "-";
};

export function checkURL(url) {
  return /\.(jpe?g|gif|png|webp|avif|svg)(\?.*)?$/i.test(url || "");
}

export const firstLetterCaps = (text) => {
  try {
    if (text) {
      const originalString = text.toLowerCase().split("");
      originalString[0] = originalString[0].toUpperCase();
      return originalString.join("");
    } else {
      return text;
    }
  } catch (error) {
    console.log(error);
  }
};

export const formatToINR = (price) => {
  const roundedPrice = Math.round(price);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(roundedPrice);
}; 
export function dateFormatter(params, format) {
  return params ? moment(params).format(format) : "-";
}
export function dateFormatterForPackages(params, format) {
  return params ? moment(params, "DD-MM-YYYY").format(format) : "-";
}
export function timeFormatter(params, format) {
  return params ? moment(params).format(format) : "-";
}

export function dayAndDateTimeFormatter(dateStr, type) {
  const date = new Date(dateStr);

  const timeOptions = { hour: "2-digit", minute: "2-digit", hour12: true };

  const dateOptions = {
    weekday: "short", // "Tue"
    day: "2-digit", // "05"
    month: "short", // "Mar"
    year: "2-digit", // "24"
  };
  return type === "date"
    ? date.toLocaleDateString("en-GB", dateOptions).replace(",", "")
    : date.toLocaleTimeString("en-US", timeOptions);
}

export function timeCountFormatter(params) {
  let hours = Math.floor(params / 60);
  let minutes = params % 60;
  return `${hours > 0 ? `${hours}h` : "00"}:${
    minutes > 0 ? `${minutes}m` : "00"
  }`;
}

export function calculateDuration(depDate, arrDate) {
  const dep = new Date(depDate);
  const arr = new Date(arrDate);
  const diffMs = arr - dep;
  const diffHours = Math.floor(diffMs / 1000 / 60 / 60);
  const diffMinutes = Math.floor((diffMs / 1000 / 60) % 60);
  return `${diffHours}h ${diffMinutes}m`;
}

export function enterOnlyNumericValue(e) {
  const ASCIICode = e.which ? e.which : e.keyCode;
  const keyCode = e.charCode;
  if (
    (ASCIICode > 31 && ASCIICode > 57) ||
    keyCode === 43 ||
    keyCode === 42 ||
    keyCode === 45 ||
    keyCode === 47 ||
    keyCode === 33 ||
    keyCode === 35 ||
    keyCode === 36 ||
    keyCode === 37 ||
    keyCode === 38 ||
    keyCode === 44 ||
    keyCode === 40 ||
    keyCode === 41 ||
    keyCode === 39 ||
    keyCode === 34 ||
    keyCode === 32
  ) {
    e.preventDefault();
  }
}

// Origin and destination for a package's flights. The destination is the city
// the visitor searched for, or the last city of the tour.
export const getPackageRoute = (item, cityRows = [], search = {}) => {
  const byId = (id) => cityRows?.find((c) => c?.id === parseFloat(id));
  const lastStop = item?.cities?.[item?.cities?.length - 1]?.cityId;
  const to = byId(search?.flyingToID) || byId(lastStop?.id) || lastStop;
  const from =
    [
      byId(search?.flyingFromID),
      ...["HYD", "BLR"].map((code) => cityRows?.find((c) => c?.code === code)),
    ].find((c) => c && c?.id !== to?.id) || {};
  return {
    flyingFrom: from?.name || "",
    flyingFromID: from?.id || "",
    flyingTo: to?.name || "",
    flyingToID: to?.id || "",
  };
};

// A package always lasts a fixed number of days, so the end follows the start.
export const getPackageDates = (item, start) => {
  const from = start
    ? moment(start, "DD-MM-YYYY")
    : moment().add(7, "days");
  return {
    startDate: from.format("DD-MM-YYYY"),
    endDate: from
      .clone()
      .add(Math.max(0, (Number(item?.day) || 1) - 1), "days")
      .format("DD-MM-YYYY"),
  };
};

// "Tour name – 2 Nights / 3 Days" -> "Tour name"; the duration is shown separately.
export const packageTitle = (name) =>
  (name || "").replace(/\s+[–-]\s+\d+\s*(Nights?|N|D|Days?)\b.*$/i, "");

// "Hyderabad to Tirupati", or only the destination when no origin is known.
export const routeLabel = (from, to) => [from, to].filter(Boolean).join(" to ");

// "27-12-2026 - 29-12-2026 | 2 Adults | 1 Child"
export const tripSummary = (state) => {
  const count = (n, one, many) =>
    parseFloat(n) > 0 ? `${parseFloat(n)} ${parseFloat(n) > 1 ? many : one}` : "";
  return [
    [state?.fromDate, state?.toDate].filter(Boolean).join(" - "),
    state?.package,
    count(state?.adult, "Adult", "Adults"),
    count(state?.children || state?.child, "Child", "Children"),
    count(state?.infants, "Infant", "Infants"),
  ]
    .filter(Boolean)
    .join(" | ");
};

// Waiting time between two connecting flight segments, e.g. "1h 25m".
export const layoverLabel = (segment, next) => {
  const mins = moment(next?.Origin?.DepTime).diff(
    moment(segment?.Destination?.ArrTime),
    "minutes"
  );
  return mins > 0 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : "";
};

export const travellerCount = (params) =>
  ["adult", "child", "infants"].reduce(
    (sum, key) => sum + (parseFloat(params?.[key]) || 0),
    0
  );
