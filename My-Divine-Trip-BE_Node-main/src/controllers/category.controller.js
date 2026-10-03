const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { categoryService } = require('../services');

const createCategory = catchAsync(async (req, res) => {
	const Category = await categoryService.createCategory(req);
	res.send({ Category });
});

const categoryPackageCount = catchAsync(async (req, res) => {
	const Category = await categoryService.categoryPackageCount(req);
	res.send({ Category });
});

const getCategory = catchAsync(async (req, res) => {
	const Category = await categoryService.getCategory(req);
	res.send({ Category });
});

const getRole = catchAsync(async (req, res) => {
	const role = await roleService.getRoleById(req.params.roleId);
	if (!role) {
		throw new ApiError(httpStatus.NOT_FOUND, 'Role not found');
	}
	res.send({ role });
});

const deleteCategory = catchAsync(async (req, res) => {
	await categoryService.deleteCategoryById(req);
	res.send({ success: true });
});

const updateCategory = catchAsync(async (req, res) => {
	const Category = await categoryService.updateCategory(req);
	res.send({ Category });
});

module.exports = {
	createCategory,
	getCategory,
	getRole,
	updateCategory,
	deleteCategory,
	categoryPackageCount
};
