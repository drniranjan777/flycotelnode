// DEMO_MODE=true replaces the TBO flight API and Razorpay with built-in demo
// responses, so the full search -> book -> pay flow works without live accounts.
const isDemoMode = () => String(process.env.DEMO_MODE || '').toLowerCase() === 'true';

module.exports = { isDemoMode };
