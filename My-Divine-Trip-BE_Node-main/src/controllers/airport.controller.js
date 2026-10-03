const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { airportService } = require('../services');

const createAirport = catchAsync(async (req, res) => {
    const { cityIds, name, status, address } = req.body; // cityIds should be an array of city IDs
    const airport = await airportService.createAirport({ name, address, status, cityIds });
    res.status(201).send({ airport });
});

const getAirports = catchAsync(async (req, res) => {
    const airports = await airportService.getAirports(req);
    res.send({ airports });
});

const getAirportById = catchAsync(async (req, res) => {
    const airport = await airportService.getAirportById(req.params.airportId);
    if (!airport) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Airport not found');
    }
    res.send({ airport });
});

const updateAirport = catchAsync(async (req, res) => {
    const { airportId } = req.params; // Extract airportId from URL
    const { name, address, action, cityIds } = req.body; // Extract fields from request body
    const updatedAirport = await airportService.updateAirport(airportId, { name, address, action, cityIds });
    res.send({ updatedAirport });
});

const deleteAirport = catchAsync(async (req, res) => {
    await airportService.deleteAirportById(req);
    res.send({ success: true });
});

const getAirportsByCity = catchAsync(async (req, res) => {
    const { cityId } = req.params; // Extract cityId from URL
    const airports = await airportService.getAirportsByCity(cityId);
    res.send({ airports });
});

module.exports = {
    createAirport,
    getAirports,
    getAirportById,
    updateAirport,
    deleteAirport,
    getAirportsByCity
};
