const Joi = require('@hapi/joi');


const createNewsletter = {
	body: Joi.object().keys({
		email: Joi.string().required(),
	}),
};

module.exports = {
	createNewsletter,
};
