const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { indculdeService } = require('../services');

const createIndculde = catchAsync(async (req, res) => {
	const indculde = await indculdeService.createIndculde(req);
	res.send({ indculde });
});

const getIndculde = catchAsync(async (req, res) => {
	const indculde = await indculdeService.getIndculde(req);
	res.send({ indculde });
});

const deleteIndculde = catchAsync(async (req, res) => {
	await indculdeService.deleteIndculdeById(req);
	res.send({ success: true });
});

const updateIndculde = catchAsync(async (req, res) => {
	const indculde = await indculdeService.updateIndculde(req);
	res.send({ indculde });
});

module.exports = {
	createIndculde,
	getIndculde,
	updateIndculde,
	deleteIndculde,
};
