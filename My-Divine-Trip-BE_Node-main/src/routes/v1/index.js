const express = require('express');
const authRoute = require('./auth.route');
const userRoute = require('./user.route');
const roleRoute = require('./role.route');
const docsRoute = require('./docs.route');
const cabsRoute = require('./cab.route');
const cityRoute = require('./city.route');
const hotelRoute = require('./hotel.route');
const categoryRoute = require('./category.route');
const packageRoute = require('./package.route');
const includedRoute = require('./indculde.route');
const uploadRoute = require('./upload.route');
const airportRoute = require('./airport.route');
const contactDetailRoute = require('./contactDetail.route');
const newsletterRoute = require('./newsletter.route');
const flightRoute = require('./flight.route');
const bookingRoute = require('./booking.route');
const paymentRoute = require('./payment.route');

const router = express.Router();

router.use('/auth', authRoute);
router.use('/users', userRoute);
router.use('/roles', roleRoute);
router.use('/docs', docsRoute);
router.use('/cabs', cabsRoute);
router.use('/citys', cityRoute);
router.use('/hotel', hotelRoute);
router.use('/category', categoryRoute);
router.use('/package', packageRoute);
router.use('/includeds', includedRoute);
router.use('/upload', uploadRoute);
router.use('/air', airportRoute);
router.use('/newsletter', newsletterRoute);
router.use('/detail', contactDetailRoute);
router.use('/flights', flightRoute);
router.use('/booking', bookingRoute);
router.use('/payment', paymentRoute);


module.exports = router;
