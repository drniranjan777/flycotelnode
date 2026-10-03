const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { flightService } = require('../services');

const getFlight = catchAsync(async (req, res) => {
	const city = await flightService.getFlight(req);
	res.send({ city });
});

const searchFlight = catchAsync(async (req, res) => {
	const flights = await flightService.searchFlight(req);
    res.send({ flights });
})

const getFlightRule = catchAsync(async (req,res) => {
	const rule = await flightService.getFlightRule(req);
    res.send({ rule });
});

const getFareQuote = catchAsync(async (req,res) => {
	const quote = await flightService.getFareQuote(req);
    res.send({ quote });
});

const bookTicketRequest = catchAsync(async (req,res) => {
	const ticket = await flightService.Ticket(req);
    res.send({ ticket });
});

const getBookingDetails = catchAsync(async (req,res) => {
	const bookingDetails = await flightService.getBookingDetails(req, res);
    res.send({ bookingDetails });
});

const getSimpleFlightFilters = catchAsync(async (req,res) => {
	const filters = await flightService.getSimpleFlightFilters(req, res);
    res.send({ filters });
});

const nonLCCBookRequest = catchAsync(async (req,res) => {
	const booking = await flightService.NonLCCBooking(req, res);
	res.send({ booking });
});

const nonLCCTicketRequest = catchAsync(async (req,res) => {
	const ticket = await flightService.NonLCCTicket(req, res);
	res.send({ ticket });
});
module.exports = {
    getFlight,
	searchFlight,
	getFlightRule,
	getFareQuote,
	bookTicketRequest,
	getBookingDetails,
	getSimpleFlightFilters,
	nonLCCBookRequest,
	nonLCCTicketRequest
};
