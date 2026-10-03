const Joi = require('@hapi/joi');


const createCategory = {
	body: Joi.object().keys({
		name: Joi.string().required()
	}),
};

const getCategory  = {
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
	}),
};

const updateCategory  = {
	params: Joi.object().keys({
		categoryId: Joi.string().required(),
	}),
	body: Joi.object()
		.keys({
			name: Joi.string(),
			action:Joi.string(),
		})
		.min(1),
};

const deleteCategory  = {
	params: Joi.object().keys({
		categoryId: Joi.string(),
	}),
};

module.exports = {
	createCategory,
	getCategory,
	updateCategory,
	deleteCategory
};
