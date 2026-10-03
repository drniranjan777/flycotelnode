const Joi = require('@hapi/joi');

const createContact = {
    body: Joi.object().keys({
        gender: Joi.string().valid('male', 'female').required(),
        firstName: Joi.string().required(),
        lastName: Joi.string().required(),
        email: Joi.string().email().required(),
        phoneNumber: Joi.string().required(),
    }),
};

const getContacts = {
    query: Joi.object().keys({
        limit: Joi.number().min(1),
        page: Joi.number().min(1),
        gender: Joi.string(),
        firstName: Joi.string(),
        lastName: Joi.string(),
        email: Joi.string().email(),
        phoneNumber: Joi.string(),
    }),
};

const updateContact = {
    params: Joi.object().keys({
        contactId: Joi.string().required(),
    }),
    body: Joi.object()
        .keys({
            gender: Joi.string().valid('male', 'female'),
            firstName: Joi.string(),
            lastName: Joi.string(),
            email: Joi.string().email(),
            phoneNumber: Joi.string(),
        })
        .min(1),
};

const deleteContact = {
    params: Joi.object().keys({
        contactId: Joi.string().required(),
    }),
};

module.exports = {
    createContact,
    getContacts,
    updateContact,
    deleteContact,
};
