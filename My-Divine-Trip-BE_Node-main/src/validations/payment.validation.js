const Joi = require('@hapi/joi');


module.exports = {
  createOrder: {
    body: Joi.object().keys({
      amount: Joi.number().positive().required(),
      currency: Joi.string().default('INR'),
      receipt: Joi.string()
    })
  },
  verifyPayment: {
    body: Joi.object().keys({
      razorpay_order_id: Joi.string().required(),
      razorpay_payment_id: Joi.string().required(),
      razorpay_signature: Joi.string().required()
    })
  },
  processRefund: {
    body: Joi.object().keys({
      paymentId: Joi.string().required(),
      amount: Joi.number().positive().required(),
      reason: Joi.string().optional()
    })
  }
};