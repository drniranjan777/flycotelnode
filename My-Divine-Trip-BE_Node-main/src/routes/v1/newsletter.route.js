const express = require('express');
const validate = require('../../middlewares/validate');
const { newsletterValidation } = require('../../validations');
const { newsletterController } = require('../../controllers');

const router = express.Router();

// Route to create a new newsletter
router
  .route('/')
  .post(
    validate(newsletterValidation.createNewsletter),
    newsletterController.createNewsletter
  );

module.exports = router;
