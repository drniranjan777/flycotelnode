const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const db = require('../db/models/index.js');
const { Sequelize } = require('../db/models/index.js');

// Create a new ContactDetails entry
async function createContactDetails(contactDetailsData) {
    const contactDetails = await db.ContactDetails.create(contactDetailsData);
    return contactDetails;
}

// Create a new TravellerDetails entry
async function createTravellerDetails(travellerDetailsData) {
    const travellerDetails = await db.TravellerDetails.bulkCreate(travellerDetailsData);
    return {message:"created successfully "};
}

// Get all ContactDetails entries
async function getContactDetails(req) {
    const { page = 1, limit = 10 } = req.query;

    const offset = (page - 1) * limit;
    const contactDetails = await db.ContactDetails.findAndCountAll({
        limit,
        offset,
    });

    return contactDetails;
}

// Get all TravellerDetails entries
async function getTravellerDetails(req) {
    const { page = 1, limit = 10 } = req.query;

    const offset = (page - 1) * limit;
    const travellerDetails = await db.TravellerDetails.findAndCountAll({
        limit,
        offset,
    });

    return travellerDetails;
}

// Get ContactDetails by ID
async function getContactDetailsById(contactId) {
    const contactDetails = await db.ContactDetails.findByPk(contactId);
    if (!contactDetails) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Contact Details not found');
    }
    return contactDetails;
}

// Get TravellerDetails by ID
async function getTravellerDetailsById(travellerId) {
    const travellerDetails = await db.TravellerDetails.findByPk(travellerId);
    if (!travellerDetails) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Traveller Details not found');
    }
    return travellerDetails;
}

// Update ContactDetails by ID
async function updateContactDetails(contactId, updateData) {
    const contactDetails = await getContactDetailsById(contactId);
    Object.assign(contactDetails, updateData);
    await contactDetails.save();
    return contactDetails;
}

// Update TravellerDetails by ID
async function updateTravellerDetails(travellerId, updateData) {
    const travellerDetails = await getTravellerDetailsById(travellerId);
    Object.assign(travellerDetails, updateData);
    await travellerDetails.save();
    return travellerDetails;
}

// Delete ContactDetails by ID
async function deleteContactDetails(contactId) {
    const contactDetails = await getContactDetailsById(contactId);
    await contactDetails.destroy();
}

// Delete TravellerDetails by ID
async function deleteTravellerDetails(travellerId) {
    const travellerDetails = await getTravellerDetailsById(travellerId);
    await travellerDetails.destroy();
}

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
