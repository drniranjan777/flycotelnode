const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { packageService } = require('../services');

const createPackage = catchAsync(async (req, res) => {
	const package = await packageService.createPackage(req);
	res.send({ package });
});

const getPackage = catchAsync(async (req, res) => {
	const package = await packageService.getPackage(req);
	res.send({ package });
});

const getRoomAllocation = catchAsync(async (req, res) => {
	const allocation = await packageService.getRoomAllocation(req);
	res.send({allocation});
});

const calculatePackagePrice = catchAsync(async (req, res) => {
	const package = await packageService.calculatePackagePrice(req);
	res.send({ package });
});

const calculateHotelPrice = catchAsync(async (req, res) => {
	const package = await packageService.calculateHotelPrice(req);
	res.send({ package });
});

const calculateCabPrice = catchAsync(async (req, res) => {
	const package = await packageService.calculateCabPrice(req);
	res.send({ package });
});


const getRole = catchAsync(async (req, res) => {
	const role = await roleService.getRoleById(req.params.roleId);
	if (!role) {
		throw new ApiError(httpStatus.NOT_FOUND, 'Role not found');
	}
	res.send({ role });
});

const deletePackage = catchAsync(async (req, res) => {
	await packageService.deletePackageById(req);
	res.send({ success: true });
});

const updatePackage = catchAsync(async (req, res) => {
	const package = await packageService.updatePackage(req);
	res.send({ package });
});

module.exports = {
	createPackage,
	getPackage,
	getRoomAllocation,
	getRole,
	updatePackage,
	deletePackage,
	calculatePackagePrice,
	calculateHotelPrice,
	calculateCabPrice
};
