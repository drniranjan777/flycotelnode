const httpStatus = require('http-status');


const catchAsync = require('../utils/catchAsync');
const paymentService = require('../services/payment.service');
const createOrder = catchAsync(async (req, res) => {
  const order = await paymentService.createRazorpayOrder(req.body);
  res.status(httpStatus.CREATED).send({ order });
});

const verifyPayment = catchAsync(async (req, res) => {
  const verificationResult = await paymentService.verifyRazorpayPayment(req.body);
  res.status(httpStatus.OK).send({ 
    success: verificationResult 
  });
});

const processRefund = catchAsync(async (req, res) => {
  const refundDetails = await paymentService.processRazorpayRefund(req.body);
  res.status(httpStatus.OK).send({ refund: refundDetails });
});

module.exports = {
  createOrder,
  verifyPayment,
  processRefund
};