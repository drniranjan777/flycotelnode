const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { hotalService } = require('../services');

const createHotel = catchAsync(async (req, res) => {
	const hotel = await hotalService.createHotels(req);
	res.send({ hotel });
});

const getHotel = catchAsync(async (req, res) => {
	const hotel = await hotalService.gethotels(req);
	res.send({ hotel });
});

const getRole = catchAsync(async (req, res) => {
	const role = await roleService.getRoleById(req.params.roleId);
	if (!role) {
		throw new ApiError(httpStatus.NOT_FOUND, 'Role not found');
	}
	res.send({ role });
});

const deleteHotel = catchAsync(async (req, res) => {
	await hotalService.deleteHotelById(req);
	res.send({ success: true });
});

const updateHotel = catchAsync(async (req, res) => {
	const hotel = await hotalService.updateHotel(req);
	res.send({ hotel });
});

const hotelsByStars = catchAsync(async (req, res) => {
	const hotel = await hotalService.hotelsByStars(req);
	res.send({ hotel });
});

module.exports = {
	createHotel,
	getHotel,
	getRole,
	updateHotel,
	deleteHotel,
	hotelsByStars
};
