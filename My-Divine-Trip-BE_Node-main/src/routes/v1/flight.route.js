const express = require('express');
const validate = require('../../middlewares/validate');
const { flightValidation } = require('../../validations');
const { flightController } = require('../../controllers');


const router = express.Router();

router
	.route('/search')
	.post(
		validate(flightValidation.getFlight),
		flightController.searchFlight
	)

	router
	.route('/get_fare_rule')
	.post(
		validate(flightValidation.fareRuleValidation),
		flightController.getFlightRule
	)

	
	router
	.route('/get_fare_quote')
	.post(
		validate(flightValidation.fareRuleValidation),
		flightController.getFareQuote
	)


	router
	.route('/ticket_request')
	.post(
		// validate(flightValidation.fareRuleValidation),
		flightController.bookTicketRequest
	)

	router
	.route('/get_booking_details')
	.post(
		// validate(flightValidation.fareRuleValidation),
		flightController.getBookingDetails
	)
	router
	.route('/airline_with_price_filters')
	.post(
		// validate(flightValidation.fareRuleValidation),
		flightController.getSimpleFlightFilters
	)

	router.route("/non_lcc_book_request").post(flightController.nonLCCBookRequest);

	router.route("/non_lcc_ticket_request").post(flightController.nonLCCTicketRequest);

	

module.exports = router;