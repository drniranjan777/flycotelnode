const express = require('express');
const validate = require('../../middlewares/validate');
const { airportValidation } = require('../../validations');
const { airportController } = require('../../controllers');

const router = express.Router();

router
    .route('/')
    .get(
        validate(airportValidation.getAirports),
        airportController.getAirports
    )
    .post(
        validate(airportValidation.createAirport),
        airportController.createAirport
    );

router.get('/city/:cityId',
    validate(airportValidation.getAirportsByCity), // Ensure to create validation
    airportController.getAirportsByCity
);

router
    .route('/:airportId')
    .patch(
        validate(airportValidation.updateAirport),
        airportController.updateAirport
    )
    .delete(
        validate(airportValidation.deleteAirport),
        airportController.deleteAirport
    );

module.exports = router;
