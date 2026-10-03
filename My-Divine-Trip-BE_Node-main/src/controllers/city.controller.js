const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { cityService } = require('../services');

const createCity = catchAsync(async (req, res) => {
	const city = await cityService.createCity(req);
	res.send({ city });
});

const getCity = catchAsync(async (req, res) => {
	const city = await cityService.getCity(req);
	res.send({ city });
});

const citiesWithPackageCount = catchAsync(async (req, res) => {
	const city = await cityService.citiesWithPackageCount(req);
	res.send({ city });
});

const getRole = catchAsync(async (req, res) => {
	const role = await roleService.getRoleById(req.params.roleId);
	if (!role) {
		throw new ApiError(httpStatus.NOT_FOUND, 'Role not found');
	}
	res.send({ role });
});

const deleteCity = catchAsync(async (req, res) => {
	await cityService.deleteCityById(req);
	res.send({ success: true });
});

const updateCity = catchAsync(async (req, res) => {
	const city = await cityService.updateCity(req);
	res.send({ city });
});

module.exports = {
	createCity,
	getCity,
	getRole,
	updateCity,
	deleteCity,
	citiesWithPackageCount
};
