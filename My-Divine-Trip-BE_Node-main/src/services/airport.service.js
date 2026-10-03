const httpStatus = require('http-status');
const { getOffset } = require('../utils/query.js');
const ApiError = require('../utils/ApiError.js');
const config = require('../config/config.js');
const db = require('../db/models/index.js');
const { Sequelize } = require('../db/models/index.js');

async function getAirportById(airportId) {
    const airport = await db.airport.findOne({
        where: { id: airportId },
    });

    return airport;
}

async function getAirportByName(name) {
    const airport = await db.airport.findOne({
        where: { name: name },
    });
    return airport;
}

// async function getAirports(req) {
//     const { page: defaultPage, limit: defaultLimit } = config.pagination;
//     const { page, limit, name, airport_id, createdat, nameOrder, airportId, action, startDate, endDate } = req.query;

//     let whereClause = {};
//     let order = [];

//     // Filter by name using case-insensitive like pattern
//     if (name) {
//         const words = name.split(' ').map(word => `%${word}%`);
//         const likePattern = words.join('');
//         whereClause.name = { [Sequelize.Op.iLike]: likePattern };
//     }
//     // Filter by airport_id
//     if (airport_id) {
//         whereClause.airport_id = Number(airport_id);
//     }
//     // Filter by airportId
//     if (airportId) {
//         whereClause.id = Number(airportId);
//     }
//     // Order by name
//     if (nameOrder) {
//         order.push(['name', nameOrder]);
//     }
//     // Order by created date time
//     if (createdat) {
//         order.push(['created_date_time', createdat]);
//     }
//     // Filter by status
//     if (action) {
//         whereClause.action = action;
//     }
//     // Filter by created date range
//     if (startDate && endDate) {
//         whereClause.created_date_time = {
//             [Sequelize.Op.between]: [new Date(startDate), new Date(endDate)]
//         };
//     }

//     // Set pagination values if provided, else use defaults
//     const effectivePage = page ? Number(page) : defaultPage;
//     const effectiveLimit = limit ? Number(limit) : defaultLimit;
//     const offset = page ? getOffset(effectivePage, effectiveLimit) : null;

//     // Prepare the query options
//     const queryOptions = {
//         where: whereClause,
//         order: order,
//         include: [
//             {
//                 model: db.city,
//                 through: { attributes: [] } // Exclude the join table attributes
//             }
//         ],
//     };
//     if (limit) {
//         queryOptions.limit = effectiveLimit;
//     }
//     if (offset !== null) {
//         queryOptions.offset = offset;
//     }

//     // Execute the query
//     try {
//         const airports = await db.airport.findAndCountAll(queryOptions);

//         // Format the response to include nested cities
//         const formattedAirports = airports.rows.map(airport => ({
//             id: airport.id,
//             name: airport.name,
//             address: airport.address,
//             status: airport.status,
//             created_date_time: airport.created_date_time,
//             modified_date_time: airport.modified_date_time,
//             cities: airport.cities.map(city => ({
//                 id: city.id,
//                 name: city.name,
//                 code: city.code,
//                 image: city.image,
//                 status: city.status,
//                 action: city.action,
//                 isPopularDestinations: city.isPopularDestinations,
//                 created_date_time: city.created_date_time,
//                 modified_date_time: city.modified_date_time
//             }))
//         }));

//         return { count: airports.count, rows: formattedAirports };
//     } catch (error) {
//         console.error('Error fetching airports:', error);
//         throw error;
//     }
// }
async function getAirports(req) {
    const { page: defaultPage, limit: defaultLimit } = config.pagination;
    const { page, limit, name, airport_id, createdat, nameOrder, airportId, action, startDate, endDate, cityId } = req.query;

    let whereClause = {};
    let order = [];

    // Existing filters (name, airport_id, airportId, action, date range)
    if (name) {
        const words = name.split(' ').map(word => `%${word}%`);
        const likePattern = words.join('');
        whereClause.name = { [Sequelize.Op.iLike]: likePattern };
    }
    if (airport_id) {
        whereClause.airport_id = Number(airport_id);
    }
    if (airportId) {
        whereClause.id = Number(airportId);
    }
    if (action) {
        whereClause.action = { [Sequelize.Op.iLike]: action };
    }
    if (startDate && endDate) {
        whereClause.created_date_time = {
            [Sequelize.Op.between]: [new Date(startDate), new Date(endDate)]
        };
    }

    // Ordering
    if (nameOrder) {
        order.push(['name', nameOrder]);
    }
    if (createdat) {
        order.push(['created_date_time', createdat]);
    }

    // Pagination
    const effectivePage = page ? Number(page) : defaultPage;
    const effectiveLimit = limit ? Number(limit) : defaultLimit;
    const offset = page ? getOffset(effectivePage, effectiveLimit) : null;

    // Prepare the query options
    const queryOptions = {
        where: whereClause,
        order: order,
        distinct: true, // count airports, not airport-city join rows
        include: [
            {
                model: db.city,
                through: { attributes: [] },
                where: cityId ? { id: cityId.split(',').map(Number) } : {}
            }
        ],
    };
    if (limit) {
        queryOptions.limit = effectiveLimit;
    }
    if (offset !== null) {
        queryOptions.offset = offset;
    }

    try {
        const airports = await db.airport.findAndCountAll(queryOptions);

        // Format the response
        const formattedAirports = airports.rows.map(airport => ({
            id: airport.id,
            name: airport.name,
            address: airport.address,
            status: airport.status,
            action: airport.action,
            created_date_time: airport.created_date_time,
            modified_date_time: airport.modified_date_time,
            cities: airport.cities.map(city => ({
                id: city.id,
                name: city.name,
                code: city.code,
                image: city.image,
                status: city.status,
                action: city.action,
                isPopularDestinations: city.isPopularDestinations,
                created_date_time: city.created_date_time,
                modified_date_time: city.modified_date_time
            }))
        }));

        return { count: airports.count, rows: formattedAirports };
    } catch (error) {
        console.error('Error fetching airports:', error);
        throw error;
    }
}
async function createAirport({ name, address, status, cityIds }) {
    console.log("1");
    if (!cityIds || cityIds.length === 0) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'City IDs must be provided.');
    }

    const transaction = await db.sequelize.transaction();

    try {
        const createdAirport = await db.airport.create({
            name,
            status,
            address
        }, { transaction });

        // Check if city IDs are valid
        const cities = await db.city.findAll({
            where: {
                id: cityIds
            }
        });

        if (cities.length !== cityIds.length) {
            throw new ApiError(httpStatus.NOT_FOUND, 'One or more city IDs are invalid.');
        }

        // Associate with valid cities
        await createdAirport.addCities(cityIds, { transaction });

        await transaction.commit();
        return createdAirport;
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

async function updateAirport(airportId, { name, address, action, cityIds }) {
    const transaction = await db.sequelize.transaction();

    try {
        // Find the airport
        const airport = await db.airport.findByPk(airportId, { transaction });
        if (!airport) {
            throw new ApiError(httpStatus.NOT_FOUND, 'Airport not found');
        }

        // Update the airport
        const [_, updatedAirport] = await db.airport.update(
            { name, address, action },
            { where: { id: airportId }, returning: true, transaction }
        );

        // Update city associations if cityIds are provided
        if (cityIds) {
            await airport.setCities(cityIds, { transaction });
        }

        await transaction.commit();
        return updatedAirport[0]; // Return the updated airport details
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

async function deleteAirportById(req) {
    const deletedAirport = await db.airport.destroy({
        where: { id: Number(req.params.airportId) },
    });

    if (!deletedAirport) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Airport not found');
    }

    return deletedAirport;
}

async function getAirportsByCity(cityId) {
    const airports = await db.airport.findAll({
        include: [{
            model: db.city,
            where: { id: cityId },
            through: { attributes: [] } // Exclude the join table attributes
        }]
    });
    return airports;
}


module.exports = {
    getAirportById,
    getAirports,
    createAirport,
    updateAirport,
    deleteAirportById,
    getAirportsByCity
};
