const Joi = require('@hapi/joi');


const createIndculde = {
	body: Joi.object().keys({
		name: Joi.string().required()
	}),
};

const getIndculde  = {
	query: Joi.object().keys({
		limit: Joi.number().min(1),
		page: Joi.number().min(1),
		name:Joi.string(),
		createdat:Joi.string(),
		nameOrder:Joi.string(),
		status:Joi.string(),
		action:Joi.string(),
		startDate:Joi.string(), 
		endDate:Joi.string(),
		indculdeIds:Joi.string(),
	}),
};

const updateIndculde  = {
	params: Joi.object().keys({
		indculdeId: Joi.string().required(),
	}),
	body: Joi.object()
		.keys({
			name: Joi.string(),
			action:Joi.string(),
		})
		.min(1),
};

const deleteIndculde  = {
	params: Joi.object().keys({
		indculdeId: Joi.string(),
	}),
};

module.exports = {
	createIndculde,
	getIndculde,
	updateIndculde,
	deleteIndculde
};
