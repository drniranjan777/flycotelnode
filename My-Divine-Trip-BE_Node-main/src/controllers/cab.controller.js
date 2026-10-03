const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { cabService } = require('../services');

const createCab = catchAsync(async (req, res) => {
	const cab = await cabService.createCab(req);
	res.send({ cab });
});

const getCab = catchAsync(async (req, res) => {
	const cabs = await cabService.getCabs(req);
	res.send({ cabs });
});

const getRole = catchAsync(async (req, res) => {
	const role = await roleService.getRoleById(req.params.roleId);
	if (!role) {
		throw new ApiError(httpStatus.NOT_FOUND, 'Role not found');
	}
	res.send({ role });
});

const deleteCab = catchAsync(async (req, res) => {
	await cabService.deleteCabById(req);
	res.send({ success: true });
});

const updateCab = catchAsync(async (req, res) => {
	const cab = await cabService.updateCab(req);
	res.send({ cab });
});

module.exports = {
	createCab,
	getCab,
	getRole,
	updateCab,
	deleteCab,
};
