const httpStatus = require('http-status');
const { getOffset } = require('../utils/query.js');
const ApiError = require('../utils/ApiError.js');
const config = require('../config/config.js');
const db = require('../db/models/index.js');
const { Sequelize } = require('../db/models/index.js');
const { parse } = require('dotenv');

async function getPackageByName(name) {
  const package = await db.package.findOne({
    where: { name },
  });

  return package;
}

async function getPackage(req) {
  try {
    const { page: defaultPage, limit: defaultLimit } = config.pagination;
    let {
      page = defaultPage,
      limit = defaultLimit,
      name,
      createdat,
      nameOrder,
      status,
      action,
      startDate,
      endDate,
      flightIncluded,
      categoryId,
      byCity,
      nightFrom,
      nightTo,
      packageId,
      packageType,
      pricefrom,
      priceTo,
      adult = 1,
      child = 0,
      infant = 0,
    } = req.query;

    // Query params arrive as strings; "2" + "0" must not become "20" guests.
    adult = Number(adult) || 0;
    child = Number(child) || 0;
    infant = Number(infant) || 0;

    let whereClause = {};
    let order = [];

    if (name) {
      const words = name.split(' ').map((word) => `%${word}%`);
      const likePattern = words.join('');
      whereClause.name = { [Sequelize.Op.iLike]: likePattern };
    }

    if (nameOrder) {
      order.push(['name', nameOrder]);
    }

    if (createdat) {
      order.push(['created_date_time', createdat]);
    }

    if (status) {
      whereClause.status = status;
    }

    if (action) {
      whereClause.action = { [Sequelize.Op.iLike]: action };
    }

    if (flightIncluded == 2) {
      whereClause.flightIncluded = true;
    }

    if (flightIncluded == 3) {
      whereClause.flightIncluded = false;
    }

    //   if (startDate && endDate) {
    // 	whereClause.created_date_time = {
    // 	  [Sequelize.Op.between]: [new Date(startDate), new Date(endDate)]
    // 	};
    //   }
    if (packageId) {
      whereClause.id = packageId;
    }
    if (packageType) {
      whereClause.packageType = packageType;
    }
    if (categoryId) {
      whereClause.categoryId = {
        [Sequelize.Op.contains]: [parseInt(categoryId, 10)],
      };
    }

    if (nightFrom && nightTo) {
      whereClause.night = {
        [Sequelize.Op.between]: [
          parseInt(nightFrom, 10),
          parseInt(nightTo, 10),
        ],
      };
    }

    // if (pricefrom && priceTo) {
    // 	whereClause.night = {
    // 		[Sequelize.Op.between]: [parseInt(pricefrom, 10), parseInt(priceTo, 10)]
    // 	};
    // }

    // if (adult || child || infant) {
    // 	whereClause[Sequelize.Op.and] = Sequelize.literal(`
    //         (
    //             CAST(travel_convenience_fee->>'adult' AS INTEGER) * ${adult} +
    //             CAST(travel_convenience_fee->>'child' AS INTEGER) * ${child} +
    //             CAST(travel_convenience_fee->>'infants' AS INTEGER) * ${infant}
    //         ) BETWEEN ${pricefrom || 0} AND ${priceTo || '1000000'}
    //     `);
    // }

    if (byCity) {
      whereClause[Sequelize.Op.and] = [
        Sequelize.literal(
          `EXISTS (SELECT 1 FROM unnest(cities) AS city WHERE (city->>'cityId')::int = ${byCity})`
        ),
      ];
    }

    const offset = getOffset(page, limit);

    const { rows, count } = await db.package.findAndCountAll({
      where: whereClause,
      order: order,
      raw: true,
    });
    const allCityIds = new Set();
    const allIncludeIds = new Set();
    const allCategoryIds = new Set();
    rows.forEach((pkg) => {
      // Process cities
      if (pkg.cities) {
        pkg.cities.forEach((city) => {
          if (city.cityId) allCityIds.add(city.cityId);
        });
      }

      // Process included (e.g., [1, 2, 3, 4])
      if (pkg.included && Array.isArray(pkg.included)) {
        pkg.included.forEach((includeId) => {
          if (includeId) allIncludeIds.add(includeId);
        });
      }

      (pkg.categoryId || []).forEach((catId) => {
        if (catId) allCategoryIds.add(catId);
      });
    });

    // Fetch all relevant cities in one query
    const cities = await db.city.findAll({
      where: {
        id: {
          [Sequelize.Op.in]: Array.from(allCityIds),
        },
      },
      attributes: ['id', 'name'],
      raw: true,
    });

    // Fetch all relevant included in one query
    const included = await db.include.findAll({
      where: {
        id: {
          [Sequelize.Op.in]: Array.from(allIncludeIds),
        },
      },
      attributes: ['id', 'name'],
      raw: true,
    });

    // Fetch all relevant categories in one query
    const categories = await db.category.findAll({
      where: {
        id: {
          [Sequelize.Op.in]: Array.from(allCategoryIds),
        },
      },
      attributes: ['id', 'name'],
      raw: true,
    });

    // Create maps for quick lookup
    const cityMap = new Map(cities.map((city) => [city.id, city]));
    const includeMap = new Map(
      included.map((include) => [include.id, include])
    );
    const categoryMap = new Map(
      categories.map((category) => [category.id, category])
    );
    let packagesWithDetails = [];
    // Process packages to include city and include details
    for (let index = 0; index < rows.length; index++) {
      const pkg = rows[index];
      // Each package uses its own length when no travel dates are given.
      const pkgStart = startDate || new Date();
      let pkgEnd = endDate;
      if (!pkgEnd) {
        pkgEnd = new Date();
        pkgEnd.setDate(pkgEnd.getDate() + (pkg.day - 1));
      }
      let day = countDaysInclusive(pkgStart, pkgEnd);
      if (!Number.isFinite(day) || day < 1) day = pkg.day || 1;

      const calculatedPrice =
        parseInt(pkg.travelConvenienceFee.adult) * adult +
        parseInt(pkg.travelConvenienceFee.child) * child +
        parseInt(pkg.travelConvenienceFee.infants) * infant;

      let calculatedHotels = await getMinimumPriceHotel(
        pkg.hotel || [],
        Math.max(1, adult + child),
        pkg.cities || []
      );
      let hotelPrice = calculatedHotels.price;
      // 3 adults-> desire (4) default selected , inova (7)
      // 5 adults ->  inova (7) default selected, tempo traveller (9)
      // 8 adults ->   tempo traveller (9) default selected,
      const cabs = pkg.cab || [];
      const minPrice = cabs.length
        ? cabs.reduce(
            (min, cab) => (Number(cab.price) < min ? Number(cab.price) : min),
            Number(cabs[0].price)
          )
        : 0;
      let cabPriceByDay = minPrice * day;

      packagesWithDetails.push({
        ...pkg, // Spread all package attributes
        prices: {
          calculatedPrice: calculatedPrice,
          miscellaneousFees: pkg.miscellaneousFees,
          hotelPrice: hotelPrice,
          cabPriceByDay: cabPriceByDay,
        },
        calculatedHotels: calculatedHotels,
        basePrice:
          calculatedPrice + pkg.miscellaneousFees + hotelPrice + cabPriceByDay,
        cities: pkg.cities
          ? pkg.cities.map((cityInfo) => ({
              ...cityInfo, // Keep all original city info
              cityId: cityInfo.cityId
                ? {
                    id: cityInfo.cityId,
                    name: cityMap.get(cityInfo.cityId)?.name || 'Unknown City',
                  }
                : null,
            }))
          : [],
        included: pkg.included
          ? pkg.included.map((includeId) => ({
              id: includeId,
              name: includeMap.get(includeId)?.name || 'Unknown Include',
            }))
          : [],
        categoryId: (pkg.categoryId || []).map((catId) => ({
          id: catId,
          name: categoryMap.get(catId)?.name || 'Unknown Category',
        })),
      });
    }
    console.log(pricefrom && priceTo);

    if (pricefrom && priceTo) {
      console.log('working');
      packagesWithDetails = filterByPrice(
        packagesWithDetails,
        pricefrom,
        priceTo
      );
    }

    return {
      rows: paginate(packagesWithDetails, page, limit),
      count: packagesWithDetails.length,
    };
  } catch (error) {
    console.error('Error fetching packages:', error);
    throw error;
  }
}

async function calculatePackagePrice(req) {
  const { adults, children, infants, priceRange, byCity } = req.body;

  // Construct the SQL expression for calculating the total price
  const totalPriceExpression = Sequelize.literal(`
	  ((${adults} * (travel_convenience_fee->>'adult')::int) + 
	   (${children} * (travel_convenience_fee->>'child')::int) + 
	   (${infants} * (travel_convenience_fee->>'infants')::int))
	`);

  // Base whereClause
  let whereClause = {
    [Sequelize.Op.and]: [
      Sequelize.where(totalPriceExpression, {
        [Sequelize.Op.gte]: priceRange.min,
      }),
      Sequelize.where(totalPriceExpression, {
        [Sequelize.Op.lte]: priceRange.max,
      }),
    ],
  };

  // Add city filtering if provided
  if (byCity) {
    whereClause[Sequelize.Op.and].push(
      Sequelize.literal(
        `EXISTS (SELECT 1 FROM unnest(cities) AS city WHERE (city->>'cityId')::int = ${byCity})`
      )
    );
  }

  // Find the package and calculate the total price within the query
  const packageData = await db.package.findOne({
    attributes: {
      include: [[totalPriceExpression, 'totalPrice']],
    },
    where: whereClause,
    raw: true,
  });

  if (!packageData) {
    return { message: 'No packages found within the specified price range.' };
  }

  // Return the result
  return packageData;
}

async function calculateHotelPrice(req) {
  const { person, packageId } = req.query;

  const packageData = await db.package.findOne({
    where: {
      id: packageId,
    },
  });
  let hotalData = [];
  for (let index = 0; index < packageData.hotel.length; index++) {
    const hotelIds = packageData.hotel[index].hotal;
    const hotels = await db.hotel.findAll({
      where: {
        id: {
          [Sequelize.Op.in]: hotelIds,
        },
      },
      attributes: [
        'id',
        'name',
        'address',
        'images',
        'included',
        'status',
        'action',
        'starts',
        'trip_advisor_rating',
        'trip_advisor_reviews',
        'rating',
        'max_persons_per_room',
        'roomType',
      ],
    });

    if (hotels.length === 0) {
      return res.status(404).json({ error: 'No hotels found' });
    }

    const hotelDetails = [];

    // Calculate price for each hotel
    for (const hotel of hotels) {
      let remainingPersons = person;
      let hotelPrice = 0;
      const roomDistribution = [];

      // Sort room types by capacity (descending)
      const sortedRooms = hotel.max_persons_per_room.sort(
        (a, b) =>
          parseInt(b.max_persons_per_room) - parseInt(a.max_persons_per_room)
      );

      for (const room of sortedRooms) {
        const roomCapacity = parseInt(room.max_persons_per_room);
        const roomPrice = parseInt(room.price);

        while (remainingPersons >= roomCapacity) {
          hotelPrice += roomPrice;
          remainingPersons -= roomCapacity;
          roomDistribution.push(roomCapacity);
        }
      }

      // If there are still remaining persons, allocate them to the smallest room
      if (remainingPersons > 0) {
        const smallestRoom = sortedRooms[sortedRooms.length - 1];
        hotelPrice += parseInt(smallestRoom.price);
        roomDistribution.push(remainingPersons);
      }

      let includedDetails = [];
      if (hotel.included && hotel.included.length > 0) {
        includedDetails = await db.include.findAll({
          where: {
            id: {
              [Sequelize.Op.in]: hotel.included,
            },
          },
          attributes: ['id', 'name'], // Modify based on the included table schema
        });
      }

      // Prepare hotel details object
      hotelDetails.push({
        id: hotel.id,
        name: hotel.name,
        address: hotel.address,
        images: hotel.images,
        included: includedDetails,
        status: hotel.status,
        action: hotel.action,
        starts: hotel.starts,
        trip_advisor_rating: hotel.trip_advisor_rating,
        trip_advisor_reviews: hotel.trip_advisor_reviews,
        rating: hotel.rating,
        roomType: hotel.roomType,
        price: hotelPrice,
        roomDistribution: roomDistribution,
      });
    }
    let cityData = await db.city.findOne({
      where: { id: packageData.hotel[index].cityId },
    });
    hotelDetails.sort((a, b) => a.price - b.price);
    hotalData.push({ cityData, hotelDetails });
  }
  // const hotelIds = Object.values(packageData.hotel.hotal);

  return {
    packageId,
    person,
    hotels: hotalData,
  };
}

async function calculateCabPrice(req, res) {
  const { person, packageId } = req.query;

  try {
    // Fetch package data
    const packageData = await db.package.findOne({
      where: {
        id: packageId,
      },
    });

    if (!packageData) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Package not found.');
    }

    // Calculate total passengers
    const totalPassengers = parseInt(person, 10) || 1;

    // Extract cabIds from the new structure and create a map for cabId -> price
    const cabIdToPriceMap = packageData.cab.reduce((acc, cab) => {
      acc[cab.cabId] = cab.price;
      return acc;
    }, {});

    // Fetch cabs based on the cabIds and the number of seats
    const cabs = await db.cab.findAll({
      where: {
        id: {
          [Sequelize.Op.in]: Object.keys(cabIdToPriceMap), // Use cabIds from the package
        },
        seats: {
          [Sequelize.Op.gte]: totalPassengers, // Get cabs with seats >= total passengers
        },
      },
    });

    if (!cabs.length) {
      throw new ApiError(httpStatus.NOT_FOUND, 'No cabs available for the given number of passengers.');
    }

    // Cheapest first: the website treats the first cab as the included one.
    const cabDetails = cabs
      .map((cab) => ({
        id: cab.id,
        name: cab.name,
        type: cab.type,
        image: cab.image,
        seats: cab.seats,
        price: Number(cabIdToPriceMap[cab.id]) || 0,
      }))
      .sort((a, b) => a.price - b.price);

    // Return the cab details with the calculated prices
    return {
      packageId,
      person: totalPassengers,
      cabs: cabDetails,
    };
  } catch (error) {
    console.error('Error calculating cab price:', error);
    throw error;
  }
}

async function createPackage(req) {
  const {
    name,
    images,
    flightIncluded,
    included,
    metaData,
    categoryId,
    flightStops,
    night,
    day,
    travelConvenienceFee,
    hotel,
    cab,
    itenarary,
    overview,
    returnFlightTime,
    cities,
    packageType,
    basePrice,
    arrivalFlightTime,
    departureFlightTime,
    miscellaneousFees,
    bullet_points,
    pickup_point,
    drop_point,
  } = req.body;

  const existedPackage = await getPackageByName(name);

  if (existedPackage) {
    throw new ApiError(httpStatus.CONFLICT, 'This package already exists');
  }

  const createdPackage = await db.package
    .create({
      name,
      images,
      flightIncluded,
      included,
      metaData,
      categoryId,
      flightStops,
      night,
      day,
      travelConvenienceFee,
      hotel,
      cab,
      itenarary,
      overview,
      departureFlightTime,
      returnFlightTime,
      cities,
      packageType,
      basePrice,
      arrivalFlightTime,
      miscellaneousFees,
      bullet_points,
      pickup_point,
      drop_point,
    })
    .then((resultEntity) => resultEntity.get({ plain: true }));

  return createdPackage;
}

async function updatePackage(req) {
  const updatedData = { ...req.body };

  // Only add images to update if they are provided
  if (updatedData.images && updatedData.images.length > 0) {
    updatedData.images = updatedData.images;
  } else {
    delete updatedData.images; // Remove images if empty
  }

  const updatedPackage = await db.package
    .update(updatedData, {
      where: { id: req.params.packageId },
      returning: true,
      plain: true,
      raw: true,
    })
    .then((data) => data[1]);

  return updatedPackage;
}

async function deletePackageById(req) {
  const deletedPackage = await db.package.destroy({
    where: { id: Number(req.params.packageId) },
  });

  if (!deletedPackage) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Package not found');
  }

  return deletedPackage;
}

async function getRoomAllocation(req)
{
  const {hotelId, adult, child, infant, days} = req.body;
  const hotel = await db.hotel.findOne({
    where: { id: hotelId },
    raw: true,
  });
  if(hotel == null)
  {
    throw new ApiError(httpStatus.NOT_FOUND, 'Hotel not found');
  }
  let pax = parseInt(adult) + parseInt(child);
  let daysToStay = parseInt(days);
  const allocationDetails = allocateRooms(pax, hotel.max_persons_per_room, daysToStay)
  return {"hotelDetails" : hotel, "allocationDetails" : allocationDetails};
}

const allocateRooms = (personCount, rooms, noOfDays = 1) => {
  let personsLeft = personCount;
  let totalCost = 0;
  let allocatedRooms = [];

  const parsedRooms = rooms.map((r) => ({
    max_persons_per_room: parseInt(r.max_persons_per_room),
    price: parseInt(r.price),
  }));

  // Sort rooms by cost per person ASC
  parsedRooms.sort((a, b) => {
    const costPerPersonA = a.price / a.max_persons_per_room;
    const costPerPersonB = b.price / b.max_persons_per_room;

    return costPerPersonA - costPerPersonB;
  });

  while (personsLeft > 0) {
    let bestOption = null;
    let bestCostPerPerson = Infinity;

    for (let room of parsedRooms) {
      const capacity = room.max_persons_per_room;
      const people = Math.min(capacity, personsLeft);
      const costPerPerson = room.price / people;

      if (costPerPerson < bestCostPerPerson) {
        bestCostPerPerson = costPerPerson;
        bestOption = {
          room,
          persons: people,
        };
      }
    }

    if (bestOption) {
      allocatedRooms.push(bestOption);
      totalCost += bestOption.room.price * noOfDays;
      personsLeft -= bestOption.persons;
    } else {
      console.warn('Could not find suitable room');
      break;
    }
  }

  return { "totalCost": totalCost, "allocatedRooms" : allocatedRooms };
};

const getMinimumPriceHotel = async (hotelIds, personCount, cities) => {
  try {
    let price = 0;
    const minimumPriceHotelsInCity = [];

    // One hotel is needed per city on the route: take the cheapest one there,
    // priced for the nights actually spent in that city.
    for (const group of hotelIds) {
      const ids = group.hotal || [];
      if (!ids.length) continue;
      const hotels = await db.hotel.findAll({ where: { id: ids } });

      const hotelCity = cities.find((c) => Number(c.cityId?.id ?? c.cityId) === Number(group.cityId));
      const nights = hotelCity ? Math.max(0, parseInt(hotelCity.night, 10) || 0) : 1;
      if (nights === 0) continue;

      let cheapest = null;
      for (const hotel of hotels) {
        const rooms = hotel.max_persons_per_room || [];
        if (!rooms.length) continue;
        const allocationDetails = allocateRooms(personCount, rooms, nights);
        if (!cheapest || allocationDetails.totalCost < cheapest.day_rate) {
          cheapest = {
            city: hotelCity,
            minimumPriceHotel: hotel,
            hotels,
            day_rate: allocationDetails.totalCost,
            days: nights,
            allocationDetails,
          };
        }
      }

      if (cheapest) {
        price += cheapest.day_rate;
        minimumPriceHotelsInCity.push(cheapest);
      }
    }
    return { price, hotels: minimumPriceHotelsInCity };
  } catch (error) {
    console.error('Error calculating minimum price:', error);
    throw new Error('Unable to calculate minimum price for hotels');
  }
};

const parseDate = (dateStr) => {
  // Expecting format: "DD-MM-YYYY"
  const [day, month, year] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day); // JS months are 0-based
};

const isDateObject = (value) => {
  return (
    Object.prototype.toString.call(value) === '[object Date]' && !isNaN(value)
  );
};

function countDaysInclusive(startDateInput, endDateInput) {
  let startDate, endDate;

  if (isDateObject(startDateInput)) {
    startDate = new Date(startDateInput);
  } else if (
    typeof startDateInput === 'string' &&
    startDateInput.includes('-')
  ) {
    startDate = parseDate(startDateInput);
  } else {
    startDate = new Date(startDateInput);
  }

  if (isDateObject(endDateInput)) {
    endDate = new Date(endDateInput);
  } else if (typeof endDateInput === 'string' && endDateInput.includes('-')) {
    endDate = parseDate(endDateInput);
  } else {
    endDate = new Date(endDateInput);
  }

  // Normalize both dates to midnight
  startDate.setHours(0, 0, 0, 0);
  endDate.setHours(0, 0, 0, 0);

  const timeDifference = endDate - startDate;
  const dayDifference = timeDifference / (1000 * 60 * 60 * 24);

  return dayDifference + 1; // inclusive
}

function paginate(items, currentPage, pageSize) {
  // Calculate the start and end indices
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;

  // Slice the array to get the items for the current page
  return items.slice(startIndex, endIndex);
}

function filterByPrice(packages, priceFrom, priceTo) {
  return packages.filter((pkg) => {
    const price = pkg.basePrice;
    return price >= priceFrom && price <= priceTo;
  });
}

module.exports = {
  getPackage,
  getRoomAllocation,
  createPackage,
  updatePackage,
  deletePackageById,
  calculatePackagePrice,
  calculateHotelPrice,
  calculateCabPrice,
};
