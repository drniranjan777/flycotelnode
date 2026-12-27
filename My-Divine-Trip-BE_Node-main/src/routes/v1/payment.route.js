const express = require('express');
const validate = require('../../middlewares/validate');
const paymentController = require('../../controllers/payment.controller');
const paymentValidation = require('../../validations/payment.validation');

const { requireAdmin } = require('../../middlewares/requireRole');

const router = express.Router();

router
  .route('/create-order')
  .post(
    validate(paymentValidation.createOrder),
    paymentController.createOrder
  );

router
  .route('/verify-payment')
  .post(
    validate(paymentValidation.verifyPayment),
    paymentController.verifyPayment
  );

router
  .route('/refund')
  .post(
    requireAdmin,
    validate(paymentValidation.processRefund),
    paymentController.processRefund
  );

module.exports = router;