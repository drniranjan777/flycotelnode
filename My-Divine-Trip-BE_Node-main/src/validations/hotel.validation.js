const Joi = require('@hapi/joi');


const createHotels = {
	body: Joi.object().keys({
		name: Joi.string().required(),
		address: Joi.string().required(),
		images: Joi.string().required(),
		starts: Joi.number().required(),
		included: Joi.array(),
		trip_advisor: Joi.number().required(),
		trip_advisor_reviews: Joi.string().required(),
		rating: Joi.number().required(),
		max_persons_per_room: Joi.array().required(),
		cityId: Joi.number(),
		roomType: Joi.string().required(),
	}),
};

const getHotels = {
	query: Joi.object().keys({
		limit: Joi.number().min(1),
		page: Joi.number().min(1),
		name: Joi.string(),
		createdat: Joi.string(),
		nameOrder: Joi.string(),
		cityId: Joi.string(),
		status: Joi.string(),
		action: Joi.string(),
		hotelIds: Joi.string(),
		startDate: Joi.string(),
		endDate: Joi.string(),
		roomType: Joi.string(),
	}),
};

const updateHotels = {
	params: Joi.object().keys({
		hotelId: Joi.string().required(),
	}),
	body: Joi.object()
		.keys({
			name: Joi.string(),
			address: Joi.string(),
			images: Joi.string(),
			starts: Joi.number(),
			included: Joi.array(),
			trip_advisor_rating: Joi.number(),
			trip_advisor_reviews: Joi.string(),
			rating: Joi.number(),
			max_persons_per_room: Joi.array(),
			cityId: Joi.number(),
			roomType: Joi.string(),
			action: Joi.string(),
		})
		.min(1),
};

const deleteHotels = {
	params: Joi.object().keys({
		hotelId: Joi.string(),
	}),
};
const hotelsByStars = {
	params: Joi.object().keys({
		cityId: Joi.string(),
	}),
};


module.exports = {
	createHotels,
	getHotels,
	updateHotels,
	deleteHotels,
	hotelsByStars
};
