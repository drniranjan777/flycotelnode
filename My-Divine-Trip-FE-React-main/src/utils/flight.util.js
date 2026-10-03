// Flight search results carry `segments` as a flat list of legs
// (older responses nested them one level deeper). Always return a flat list.
export const getFlightSegments = (flight) => {
  const segments = flight?.segments || [];
  return Array.isArray(segments[0]) ? segments.flat() : segments;
};

export const getFirstSegment = (flight) => getFlightSegments(flight)[0];

export const getLastSegment = (flight) => {
  const segments = getFlightSegments(flight);
  return segments[segments.length - 1];
};

export const getStopsLabel = (flight) => {
  const stops = Math.max(0, getFlightSegments(flight).length - 1);
  if (stops === 0) return "Non-stop";
  return `${stops} Stop${stops > 1 ? "s" : ""}`;
};
