const Joi = require('@hapi/joi');


const createHotels = {
	body: Joi.object().keys({
		image
	}),
};


module.exports = {
	createHotels
};
