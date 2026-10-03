const Joi = require('@hapi/joi');
const create = {
	body: Joi.object().keys({
		packageId: Joi.number(),
		hotel: Joi.array(),
		cab: Joi.object(),
		adult: Joi.number(),
		child: Joi.number(),
		infant: Joi.number(),
		total: Joi.number(),
		startDate: Joi.string(),
		endDate: Joi.string()
	}),
	
};


module.exports = {
	create
};
