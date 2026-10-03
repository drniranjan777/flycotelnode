const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { uploadService } = require('../services');

const upload = catchAsync(async (req, res) => {
	const upload = await uploadService.uploads(req);
	res.send({ upload });
});

module.exports = {
	upload,
	};
