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


module.exports = {
	create,
	bookPackage
};
