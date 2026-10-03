const Joi = require('@hapi/joi');


const createCity = {
	body: Joi.object().keys({
		name: Joi.string().required(),
		code: Joi.string().required(),
		image: Joi.string().allow(''),
		isPopularDestinations: Joi.boolean()
	}),
};

const getCitys = {
	query: Joi.object().keys({
		limit: Joi.number().min(1),
		page: Joi.number().min(1),
		name: Joi.string(),
		createdat: Joi.string(),
		nameOrder: Joi.string(),
		cityId: Joi.string(),
		status: Joi.string(),
		action: Joi.string(),
		startDate: Joi.string(),
		endDate: Joi.string(),
		isPopular: Joi.boolean(),
		cabIds:Joi.string()
	}),
};

const citiesWithPackageCount = {
	query: Joi.object().keys({
		name: Joi.string(),
		limit: Joi.number().min(1),
		page: Joi.number().min(1)
	}),
};

const updateCity = {
	params: Joi.object().keys({
		cityId: Joi.string().required(),
	}),
	body: Joi.object()
		.keys({
			name: Joi.string(),
			code: Joi.string(),
			action: Joi.string(),
			isPopularDestinations: Joi.boolean(),
			image: Joi.string(),
		})
		.min(1),
};

const deleteCity = {
	params: Joi.object().keys({
		cityId: Joi.string(),
	}),
};

module.exports = {
	createCity,
	getCitys,
	updateCity,
	deleteCity,
	citiesWithPackageCount
};
