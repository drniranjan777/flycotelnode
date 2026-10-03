const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { newsletterService } = require('../services');

// Create a new newsletter
const createNewsletter = catchAsync(async (req, res) => {
  const newsletter = await newsletterService.createNewsletter(req);
  res.status(httpStatus.CREATED).send({ newsletter });
});

module.exports = {
  createNewsletter,
};
