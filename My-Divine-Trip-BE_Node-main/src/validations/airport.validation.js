const Joi = require('@hapi/joi');

const createAirport = {
    body: Joi.object().keys({
        name: Joi.string().required(),
        status: Joi.string(),
		address: Joi.string(),
        cityIds: Joi.array().items(Joi.number().integer()).optional(), // optional city IDs
    }),
};
const getAirportsByCity = {
    params: Joi.object().keys({
        cityId: Joi.number().integer().required(), // Ensure cityId is a valid integer
    }),
};

const getAirports = {
	query: Joi.object().keys({
		limit: Joi.number().min(1),
		page: Joi.number().min(1),
		action:Joi.string(),
		name: Joi.string(),
		address: Joi.string(),
		status: Joi.string(),
		createdat: Joi.string(),
		nameOrder: Joi.string(),
		airportId: Joi.string(),
		startDate: Joi.string(),
		endDate: Joi.string(),
		cityId: Joi.string(),
	}),
};

const updateAirport = {
    params: Joi.object().keys({
        airportId: Joi.string().required(),
    }),
    body: Joi.object().keys({
        name: Joi.string().optional(),
        address: Joi.string().optional(),
        action: Joi.string().optional(),
        cityIds: Joi.array().items(Joi.number().integer()).optional(), // Optional array of city IDs
    }),
};

const deleteAirport = {
	params: Joi.object().keys({
		airportId: Joi.string().required(),
	}),
};

module.exports = {
	createAirport,
	getAirports,
	updateAirport,
	deleteAirport,
	getAirportsByCity
};
