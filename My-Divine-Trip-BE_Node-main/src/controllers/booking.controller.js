const httpStatus = require('http-status');
const catchAsync = require('../utils/catchAsync');
const {
	bookingService
} = require('../services');
const { verifyToken } = require('../utils/auth');

const create = catchAsync(async (req, res) => {
	const user = await bookingService.create(req);
	
	res.status(httpStatus.CREATED).send({ user });
});


const bookPackage = catchAsync(async (req, res) => {
	const data = await bookingService.bookPackage(req);
	
	res.status(httpStatus.CREATED).send({ data });
});


const getMine = catchAsync(async (req, res) => {
	const bookings = await bookingService.getUserBookings(req.user.userId);

	res.status(httpStatus.OK).send(bookings);
});

module.exports = {
	getMine,
	create,
	bookPackage
};
