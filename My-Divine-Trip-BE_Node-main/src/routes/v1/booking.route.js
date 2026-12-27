const express = require('express');
const validate = require('../../middlewares/validate');
const {bookingValidation} = require('../../validations');
const {bookingController} = require('../../controllers');
const authenticateJWT = require("../../middlewares/jwt")

const router = express.Router();


router.post(
	'/create',
	authenticateJWT,
	validate(bookingValidation.create),
	bookingController.create
);

router.get("/mine", authenticateJWT, bookingController.getMine);

router.post("/book_package", bookingController.bookPackage);

module.exports = router;
