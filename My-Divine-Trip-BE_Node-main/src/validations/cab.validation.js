const Joi = require('@hapi/joi');


const createCab = {
	body: Joi.object().keys({
		name: Joi.string().required(),
		type: Joi.string(),
		seats: Joi.number(),
		image: Joi.string().allow('')
	}),
};

const getCabs = {
	query: Joi.object().keys({
		limit: Joi.number().min(1),
		page: Joi.number().min(1),
		cityId: Joi.number(),
		name: Joi.string(),
		createdat: Joi.string(),
		nameOrder: Joi.string(),
		status: Joi.string(),
		action: Joi.string(),
		startDate: Joi.string(),
		endDate: Joi.string(),
		cabIds:Joi.string(),
		description:Joi.string().allow(null)
	}),
};

const updateCab = {
	params: Joi.object().keys({
		cabId: Joi.string().required(),
	}),
	body: Joi.object()
		.keys({
			name: Joi.string(),
			type: Joi.string(),
			seats: Joi.number(),
			image: Joi.string().allow(''),
			action: Joi.string(),
			description:Joi.string().allow(null)
		})
		.min(1),
};

const deleteCab = {
	params: Joi.object().keys({
		cabId: Joi.string(),
	}),
};

module.exports = {
	createCab,
	getCabs,
	updateCab,
	deleteCab
};
