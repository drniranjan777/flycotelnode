const axios = require('axios');
const { isDemoMode } = require('../config/demo');
const demoFlights = require('./demoFlights');

// Drop-in replacement for axios.post against the TBO Air API.
// In demo mode it answers locally with realistic TBO-shaped data.
async function tboPost(url, payload, options) {
	if (isDemoMode()) {
		return { data: demoFlights.handle(url, payload || {}) };
	}
	return axios.post(url, payload, options);
}

module.exports = { tboPost };
