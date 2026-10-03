const httpStatus = require('http-status');
const catchAsync = require('../utils/catchAsync');
const { travellerContactService } = require('../services');

// Controller to create new ContactDetails
const createContactDetails = catchAsync(async (req, res) => {
    const contactDetails = await travellerContactService.createContactDetails(req.body);
    res.status(201).send(contactDetails);
});

// Controller to create new TravellerDetails
const createTravellerDetails = catchAsync(async (req, res) => {
    const travellerDetails = await travellerContactService.createTravellerDetails(req.body.data);
    res.status(201).send(travellerDetails);
});

// Controller to get all ContactDetails
const getContactDetails = catchAsync(async (req, res) => {
    const contactDetails = await travellerContactService.getContactDetails(req);
    res.send(contactDetails);
});

// Controller to get all TravellerDetails
const getTravellerDetails = catchAsync(async (req, res) => {
    const travellerDetails = await travellerContactService.getTravellerDetails(req);
    res.send(travellerDetails);
});

// Controller to get ContactDetails by ID
const getContactDetailsById = catchAsync(async (req, res) => {
    const contactDetails = await travellerContactService.getContactDetailsById(req.params.contactId);
    res.send(contactDetails);
});

// Controller to get TravellerDetails by ID
const getTravellerDetailsById = catchAsync(async (req, res) => {
    const travellerDetails = await travellerContactService.getTravellerDetailsById(req.params.travellerId);
    res.send(travellerDetails);
});

// Controller to update ContactDetails by ID
const updateContactDetails = catchAsync(async (req, res) => {
    const contactDetails = await travellerContactService.updateContactDetails(req.params.contactId, req.body);
    res.send(contactDetails);
});

// Controller to update TravellerDetails by ID
const updateTravellerDetails = catchAsync(async (req, res) => {
    const travellerDetails = await travellerContactService.updateTravellerDetails(req.params.travellerId, req.body);
    res.send(travellerDetails);
});

// Controller to delete ContactDetails by ID
const deleteContactDetails = catchAsync(async (req, res) => {
    await travellerContactService.deleteContactDetails(req.params.contactId);
    res.status(httpStatus.NO_CONTENT).send();
});

// Controller to delete TravellerDetails by ID
const deleteTravellerDetails = catchAsync(async (req, res) => {
    await travellerContactService.deleteTravellerDetails(req.params.travellerId);
    res.status(httpStatus.NO_CONTENT).send();
});

module.exports = {
    createContactDetails,
    createTravellerDetails,
    getContactDetails,
    getTravellerDetails,
    getContactDetailsById,
    getTravellerDetailsById,
    updateContactDetails,
    updateTravellerDetails,
    deleteContactDetails,
    deleteTravellerDetails,
};
