const Razorpay = require('razorpay');
const crypto = require('crypto');
const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const { isDemoMode } = require('../config/demo');

// In demo mode orders and payments are simulated and carry these prefixes.
const DEMO_ORDER_PREFIX = 'demo_order_';
const DEMO_PAYMENT_PREFIX = 'demo_pay_';
const isDemoPaymentId = (paymentId) => isDemoMode() && String(paymentId || '').startsWith(DEMO_PAYMENT_PREFIX);

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

const createRazorpayOrder = async (orderData) => {
  try {
    const { amount, currency = 'INR', receipt } = orderData;

    if (isDemoMode()) {
      return {
        id: `${DEMO_ORDER_PREFIX}${Date.now()}`,
        amount: Math.round(amount * 100),
        currency,
        demo: true,
      };
    }

    const options = {
      amount: amount * 100, // Convert to paise
      currency,
      receipt: receipt || `order_${Date.now()}`,
      payment_capture: 1
    };

    const order = await razorpay.orders.create(options);
    return {
      id: order.id,
      amount: order.amount,
      currency: order.currency
    };
  } catch (error) {
    console.log(error)
    throw new ApiError(
      httpStatus.BAD_REQUEST, 
      'Failed to create Razorpay order'
    );
  }
};

const verifyRazorpayPayment = async (paymentData) => {
  const { 
    razorpay_order_id, 
    razorpay_payment_id, 
    razorpay_signature 
  } = paymentData;

  if (
    isDemoMode() &&
    String(razorpay_order_id).startsWith(DEMO_ORDER_PREFIX) &&
    String(razorpay_payment_id).startsWith(DEMO_PAYMENT_PREFIX)
  ) {
    return true;
  }

  const generatedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (generatedSignature !== razorpay_signature) {
    throw new ApiError(
      httpStatus.BAD_REQUEST, 
      'Payment verification failed'
    );
  }

  return true;
};

const processRazorpayRefund = async (refundData) => {
  const { paymentId, amount, reason } = refundData;

  try {
    const refund = await razorpay.payments.refund(paymentId, {
      amount: amount * 100,
      speed: 'optimum',
      notes: {
        reason: reason || 'Requested refund'
      }
    });

    return {
      id: refund.id,
      status: refund.status
    };
  } catch (error) {
    throw new ApiError(
      httpStatus.BAD_REQUEST, 
      'Refund processing failed'
    );
  }
};

module.exports = {
  createRazorpayOrder,
  verifyRazorpayPayment,
  processRazorpayRefund,
  isDemoPaymentId,
  razorpay
};