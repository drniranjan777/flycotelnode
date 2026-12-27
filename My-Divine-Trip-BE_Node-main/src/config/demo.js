const isTrue = (value) => String(value || '').toLowerCase() === 'true';

// DEMO_MODE=true simulates payments, so bookings complete without Razorpay.
const isDemoMode = () => isTrue(process.env.DEMO_MODE);

// Flights always come from the built-in demo data. The live TBO API is only
// called when LIVE_FLIGHT_API=true is set explicitly.
const isLiveFlightApi = () => isTrue(process.env.LIVE_FLIGHT_API);

module.exports = { isDemoMode, isLiveFlightApi };
