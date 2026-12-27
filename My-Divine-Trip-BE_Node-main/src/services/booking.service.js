const httpStatus = require('http-status');
const userService = require('./user.service');
const ApiError = require('../utils/ApiError');
const { decryptData } = require('../utils/auth');
const db = require('../db/models/index.js');
const { Sequelize } = require('../db/models/index.js');
const { Ticket, NonLCCBooking, NonLCCTicket, getUserIdFromRequest } = require('./flight.service.js');
const { bookTicketRequest } = require('../controllers/flight.controller.js');
const { razorpay, isDemoPaymentId } = require('./payment.service.js');

async function create(req) {
	const { packageId, hotel, cab, adult, child, infant, startDate, endDate,total } = req.body
	const booking = await db.bookingDetails
		.create({
			packageId,total, userId: req.user.userId, hotel, cab, adult, child, infant, startDate, endDate
		})
		.then((resultEntity) => resultEntity.get({ plain: true }));

	return booking;
}


async function bookPackage(req) {
    const {
        packageId,
        hotelIds,
        cabIds,
        flightBookingPayload,
        returnFlightBookingPayload,
        paymentId,
        totalAmount,
        adult,
        child,
        infant,
        startDate,
        endDate,
        passengersDetials
    } = req.body;

    try {
        // 1. Verify Razorpay Payment
        console.log('Verifying payment...');
        const payment = isDemoPaymentId(paymentId)
            ? { status: 'captured', method: 'demo', bank: null, card_type: null, amount: Math.round(Number(totalAmount || 0) * 100) }
            : await razorpay.payments.fetch(paymentId);
		console.log(payment,"payment")
		console.log(payment.status,"payment.status",  !payment.status )
        if (! ["authorized", "captured"].includes(payment.status)) {
            throw new ApiError(httpStatus.BAD_REQUEST, 'Payment verification failed');
        }
        console.log('Payment verification successful.');

        // Extract essential details from payment
        const paymentDetails = {
            method: payment.method,
            bank: payment.bank,
            cardType: payment.card_type || null, // Optional
            amount: payment.amount / 100, // Convert from paise to currency units
        };

        // 2. Book Flight (only if included)
        let flightBookingId = null;
        if (flightBookingPayload) {
            console.log('Flight booking process initiated...');
            let flightResponse;

            if (flightBookingPayload.isLcc) {
                // LCC flight booking
                console.log('Booking LCC flight...');
                flightResponse = await Ticket({
                    headers: req.headers,
                    body: {
                        TraceId: flightBookingPayload.TraceId,
                        ResultIndex: flightBookingPayload.ResultIndex,
                        PassengersInput: passengersDetials, // flightBookingPayload.PassengersInput,
                        FareBreakdown: flightBookingPayload.FareBreakdown,
                    },
                });
            } else {
                // Non-LCC Booking and Ticketing
                console.log('Booking Non-LCC flight...');

                // Step 1: Booking
                const bookResponse = await NonLCCBooking({
                    body: {
                        TraceId: flightBookingPayload.TraceId,
                        ResultIndex: flightBookingPayload.ResultIndex,
                        PassengersInput: passengersDetials,// flightBookingPayload.PassengersInput,
                        FareBreakdown: flightBookingPayload.FareBreakdown,
                    },
                });

                // TBO returns the booking under Response.Response
                const booked = bookResponse?.Response || bookResponse;
                if (!booked || !booked.BookingId || !booked.PNR) {
                    throw new ApiError(httpStatus.BAD_REQUEST, 'Non-LCC Booking failed');
                }

                // Step 2: Ticketing
                console.log('Issuing Non-LCC ticket...');
                flightResponse = await NonLCCTicket({
                    headers: req.headers,
                    body: {
                        TraceId: flightBookingPayload.TraceId,
                        BookingId: booked.BookingId,
                        PNR: booked.PNR,
                    },
                });
            }

            // Validate Flight Booking Response
            if (!flightResponse.success) {
                throw new ApiError(
                    httpStatus.BAD_REQUEST,
                    `Flight booking failed: `,
                    false,
                    flightResponse
                );
            }

            flightBookingId = flightResponse.bookingId;
            console.log(`Flight booked successfully with ID: ${flightBookingId}`);
        } else {
            console.log('No flight booking included in this package.');
        }

        let returnFlightBookingId = null;
        if (returnFlightBookingPayload) {
            console.log('return Flight booking process initiated...');
            let returnFlightResponse;

            if (returnFlightBookingPayload.isLcc) {
                // LCC flight booking
                console.log('Booking LCC return flight...');
                returnFlightResponse = await Ticket({
                    headers: req.headers,
                    body: {
                        TraceId: returnFlightBookingPayload.TraceId,
                        ResultIndex: returnFlightBookingPayload.ResultIndex,
                        PassengersInput: passengersDetials, // returnFlightBookingPayload.PassengersInput,
                        FareBreakdown: returnFlightBookingPayload.FareBreakdown,
                    },
                });
            } else {
                // Non-LCC Booking and Ticketing
                console.log('Booking Non-LCC flight...');

                // Step 1: Booking
                const bookResponse = await NonLCCBooking({
                    body: {
                        TraceId: returnFlightBookingPayload.TraceId,
                        ResultIndex: returnFlightBookingPayload.ResultIndex,
                        PassengersInput: passengersDetials,// returnFlightBookingPayload.PassengersInput,
                        FareBreakdown: returnFlightBookingPayload.FareBreakdown,
                    },
                });

                // TBO returns the booking under Response.Response
                const booked = bookResponse?.Response || bookResponse;
                if (!booked || !booked.BookingId || !booked.PNR) {
                    throw new ApiError(httpStatus.BAD_REQUEST, 'Non-LCC Booking failed');
                }

                // Step 2: Ticketing
                console.log('Issuing Non-LCC ticket...');
                returnFlightResponse = await NonLCCTicket({
                    headers: req.headers,
                    body: {
                        TraceId: returnFlightBookingPayload.TraceId,
                        BookingId: booked.BookingId,
                        PNR: booked.PNR,
                    },
                });
            }

            // Validate Flight Booking Response
            if (!returnFlightResponse.success) {
                throw new ApiError(
                    httpStatus.BAD_REQUEST,
                    `Return Flight booking failed: ${returnFlightResponse}`
                );
            }

            returnFlightBookingId = returnFlightResponse.bookingId;
            console.log(`Return Flight booked successfully with ID: ${flightBookingId}`);
        } else {
            console.log('No Return flight booking included in this package.');
        }

        // 3. Save Package Booking
        console.log('Saving package booking to the database...');

        const bookingData = {
            userId: getUserIdFromRequest(req),
            packageId: packageId,
            hotelIds: hotelIds || null,
            cabIds: cabIds || null,
            flightBookingPayload: flightBookingPayload || null,
            flightBookingId: flightBookingId || null,
            returnFlightBookingPayload: returnFlightBookingPayload || null,
            returnFlightBookingId: returnFlightBookingId || null,
            paymentId: paymentId,
            paymentDetails: paymentDetails,
            totalAmount: totalAmount,
            adult: adult || 0,
            child: child || 0,
            infant: infant || 0,
            startDate: startDate,
            endDate: endDate,
            passengersDetails: passengersDetials || [],
            status: 'confirmed',
        };

        const packageBookingData = {
            packageId: packageId,
            userId: getUserIdFromRequest(req),
            adult: adult || 0,
            child: child || 0,
            infant: infant || 0,
            start_date: startDate,
            end_date: endDate,
            flightBookingId,
            hotelIds: hotelIds || null,
            cabIds :cabIds || null,
            paymentId: paymentId,
            paymentDetails: paymentDetails,
            totalAmount: totalAmount,
            status: 'confirmed',
        }

        console.log('bookingData', bookingData);

        const createdBooking = await db.booking_details.create(bookingData).then((resultEntity) =>
            resultEntity.get({ plain: true })
        );
        const packageBooking = await db.package_booking.create(packageBookingData).then((resultEntity) =>
            resultEntity.get({ plain: true })
        );

        console.log('Package booking successfully created.');

        // 4. Return the saved booking response
        return createdBooking;
    } catch (error) {
        console.error('Error in booking package:', error.message || error);
        throw error; // Pass the error up for controller-level handling
    }
}

// Bookings of the signed-in customer, newest first.
async function getUserBookings(userId) {
	const [packageRows, flightRows] = await Promise.all([
		db.package_booking.findAll({
			where: { userId },
			order: [['id', 'DESC']],
			raw: true,
		}),
		db.bookingDetails.findAll({ where: { userId }, order: [['id', 'DESC']], raw: true }),
	]);
	const packages = await db.package.findAll({
		where: { id: [...new Set(packageRows.map((row) => row.packageId))] },
		attributes: ['id', 'name', 'images'],
		raw: true,
	});
	const packageById = new Map(packages.map((item) => [item.id, item]));

	return {
		packages: packageRows.map((row) => ({
			id: row.id,
			name: packageById.get(row.packageId)?.name || 'Tour package',
			image: packageById.get(row.packageId)?.images || null,
			startDate: row.start_date,
			endDate: row.end_date,
			adult: row.adult,
			child: row.child,
			infant: row.infant,
			total: row.totalAmount,
			status: row.status,
		})),
		flights: flightRows.map((row) => ({
			id: row.id,
			pnr: row.pnr,
			total: row.invoiceAmount,
			segments: row.segments,
			travellers: row.passengers?.length || 0,
		})),
	};
}

module.exports = {
	getUserBookings,
	create,
	bookPackage
};
