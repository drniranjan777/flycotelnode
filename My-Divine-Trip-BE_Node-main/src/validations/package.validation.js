const Joi = require('@hapi/joi');

const createPackage = {
  body: Joi.object().keys({
    name: Joi.string().required(),
    flightIncluded: Joi.boolean().required(),
    day: Joi.number().required(),
    night: Joi.number().required(),
    flightStops: Joi.number().required(),
    travelConvenienceFee: Joi.object().required(),
    included: Joi.array().items(Joi.number()).required(),
    categoryId: Joi.array().items(Joi.number()).required(),
    itenarary: Joi.array().items(Joi.object()).required(),
    metaData: Joi.array().items(Joi.object()).required(),
    images: Joi.string().required(),
    hotel: Joi.array().items(Joi.object()).required(),
    cab: Joi.array().items(Joi.object()).required(),
    departureFlightTime: Joi.string().optional(),
    returnFlightTime: Joi.string().optional(),
    cities: Joi.array().required(),
    packageType: Joi.number().required(),
    overview: Joi.string().required(),
    basePrice: Joi.number(),
    arrivalFlightTime: Joi.string(),
    departureFlightTime: Joi.string(),
    miscellaneousFees: Joi.number().required(),

    pickup_point: Joi.string().allow(null),
    drop_point: Joi.string().allow(null),
    bullet_points: Joi.string().allow(null),
  }),
};

const getRoomAllocation = {
  body: Joi.object().keys({
    hotelId: Joi.number().required(),
    adult: Joi.number().required(),
    child: Joi.number().required(),
    infant: Joi.number().required(),
    days: Joi.number().required(),
  }),
};

const getPackage = {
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
    flightIncluded: Joi.number(),
    included: Joi.string(),
    categoryId: Joi.number(),
    byCity: Joi.number(),
    nightTo: Joi.number(),
    nightfrom: Joi.number(),
    hotelStar: Joi.number(),
    packageId: Joi.number(),
    packageType: Joi.number(),
    pricefrom: Joi.number(),
    priceTo: Joi.number(),
    nightFrom: Joi.number(),
    nightTo: Joi.number(),
    adult: Joi.number(),
    child: Joi.number(),
    infant: Joi.number(),
    pickup_point: Joi.string().allow(null),
    drop_point: Joi.string().allow(null),
    bullet_points: Joi.string().allow(null),
  }),
};

const calculatePackagePrice = {
  body: Joi.object().keys({
    adults: Joi.string().required(),
    infants: Joi.number().required(),
    adults: Joi.number().required(),
    children: Joi.number().required(),
    priceRange: Joi.object(),
    byCity: Joi.number(),
  }),
};

const hotelPrice = {
  query: Joi.object().keys({
    person: Joi.number(),
    packageId: Joi.number(),
  }),
};

const cabPrice = {
  query: Joi.object().keys({
    person: Joi.number(),
    packageId: Joi.number(),
  }),
};

const updatePackage = {
  params: Joi.object().keys({
    packageId: Joi.string().required(),
  }),
  body: Joi.object()
    .keys({
      id: Joi.number().optional(),
      name: Joi.string().required(),
      flightIncluded: Joi.boolean().required(),
      day: Joi.number().required(),
      night: Joi.number().required(),
      flightStops: Joi.number().required(),
      travelConvenienceFee: Joi.object().required(),
      included: Joi.array().items(Joi.number()).required(),
      categoryId: Joi.array().items(Joi.number()).required(),
      itenarary: Joi.array().items(Joi.object()).required(),
      metaData: Joi.array().items(Joi.object()).required(),
      images: Joi.string().allow('', null).optional(),
      hotel: Joi.array().items(Joi.object()).required(),
      cab: Joi.array().items(Joi.object()).required(),
      departureFlightTime: Joi.string().optional(),
      returnFlightTime: Joi.string().optional(),
      cities: Joi.array().required(),
      packageType: Joi.number().required(),
      overview: Joi.string().required(),
      basePrice: Joi.number(),
      arrivalFlightTime: Joi.string(),
      departureFlightTime: Joi.string(),
      miscellaneousFees: Joi.number().required(),
      pickup_point: Joi.string().allow(null, ''),
      drop_point: Joi.string().allow(null, ''),
      bullet_points: Joi.string().allow(null, ''),
    })
    .min(1),
};

const deletePackage = {
  params: Joi.object().keys({
    packageId: Joi.string().required(),
  }),
};

module.exports = {
  createPackage,
  getPackage,
  getRoomAllocation,
  updatePackage,
  deletePackage,
  calculatePackagePrice,
  cabPrice,
  hotelPrice,
};
