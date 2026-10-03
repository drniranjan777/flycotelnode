const express = require('express');
const validate = require('../../middlewares/validate');
const { travellerValidation, contactValidation } = require('../../validations');
const {  contactController } = require('../../controllers');

const router = express.Router();

// Traveller Routes
router
    .route('/travellers')
    .get(validate(travellerValidation.getTravellers), contactController.getTravellerDetails)
    .post(validate(travellerValidation.createTraveller), contactController.createTravellerDetails);

router
    .route('/travellers/:travellerId')
    .patch(validate(travellerValidation.updateTraveller), contactController.updateTravellerDetails)
    .delete(validate(travellerValidation.deleteTraveller), contactController.deleteTravellerDetails);

// Contact Routes
router
    .route('/contacts')
    .get(validate(contactValidation.getContacts), contactController.getContactDetails)
    .post(validate(contactValidation.createContact), contactController.createContactDetails);

router
    .route('/contacts/:contactId')
    .patch(validate(contactValidation.updateContact), contactController.updateContactDetails)
    .delete(validate(contactValidation.deleteContact), contactController.deleteContactDetails);

module.exports = router;
