const axios = require('axios');
const { isLiveFlightApi } = require('../config/demo');
const demoFlights = require('./demoFlights');

// Drop-in replacement for axios.post against the TBO Air API.
// Answers locally with realistic TBO-shaped data unless LIVE_FLIGHT_API=true.
async function tboPost(url, payload, options) {
	if (!isLiveFlightApi()) {
		return { data: demoFlights.handle(url, payload || {}) };
	}
	return axios.post(url, payload, options);
}

module.exports = { tboPost };
