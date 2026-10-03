const Joi = require('@hapi/joi');

const createTraveller = {
    body: Joi.object().keys({
        data:Joi.array(),
    }),
};

const getTravellers = {
    query: Joi.object().keys({
        limit: Joi.number().min(1),
        page: Joi.number().min(1),
        type: Joi.string(),
        gender: Joi.string(),
        firstName: Joi.string(),
        lastName: Joi.string(),
        dateOfBirth: Joi.date(),
    }),
};

const updateTraveller = {
    params: Joi.object().keys({
        travellerId: Joi.string().required(),
    }),
    body: Joi.object()
        .keys({
            type: Joi.string().valid('adult', 'child', 'infant'),
            gender: Joi.string().valid('male', 'female'),
            firstName: Joi.string(),
            lastName: Joi.string(),
            dateOfBirth: Joi.date(),
        })
        .min(1),
};

const deleteTraveller = {
    params: Joi.object().keys({
        travellerId: Joi.string().required(),
    }),
};

module.exports = {
    createTraveller,
    getTravellers,
    updateTraveller,
    deleteTraveller,
};
