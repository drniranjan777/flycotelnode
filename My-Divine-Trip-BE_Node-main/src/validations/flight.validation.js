const Joi = require('@hapi/joi');

const getFlight = {
    query: Joi.object().keys({
        flyingFrom: Joi.string(), 
        flyingTo: Joi.string(), 
        oneWay: Joi.number(), 
        roundWay: Joi.number(), 
        retrunDate: Joi.string(),
        fromDate: Joi.string(), 
        adult: Joi.number(), 
        child: Joi.number(), 
        infant: Joi.number(),
        journeyType: Joi.number(),
    })
};


const fareRuleValidation = {
    body: Joi.object().keys({
        traceId: Joi.string().required(),  // Trace ID for the request
        resultIndex: Joi.string().required(), // Index of the flight result
    })
};

module.exports = {
    getFlight,
    fareRuleValidation
};
