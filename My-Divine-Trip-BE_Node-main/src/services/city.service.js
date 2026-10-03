const httpStatus = require('http-status');
const { getOffset } = require('../utils/query.js');
const ApiError = require('../utils/ApiError.js');
const config = require('../config/config.js');
const db = require('../db/models/index.js');
const { Sequelize } = require('../db/models/index.js')
async function getRoleById(roleId) {
    const role = await db.role.findOne({
        where: { id: roleId },
    });

    return role;
}

async function getCityByName(name) {
    const city = await db.city.findOne({
        where: { name: name },
    });
    return city;
}

async function citiesWithPackageCount(name) {
   
    const citiesWithPackageCount = await db.city.findAll({
        attributes: [
            'id',
            'name',
            // Use raw SQL to count packages where the cities array contains the cityId
            [Sequelize.literal(`(
                SELECT COUNT(*)
                FROM "package", unnest("package"."cities") as city_element
                WHERE city_element->>'cityId' = CAST("city"."id" AS TEXT)
            )`), 'packageCount']
        ],
    });
    return citiesWithPackageCount;
}

async function getCity(req) {
    const { page: defaultPage, limit: defaultLimit } = config.pagination;
    const { page, limit, name, city_id, createdat, nameOrder, cityId, status, action, startDate, endDate, isPopular,cityIds } = req.query;

    let whereClause = {};
    let order = [];

    if (cityIds) {
		const cabIdsArray = cabIds.split(',').map(id => parseInt(id.trim(), 10));
		whereClause.id = {
			[Sequelize.Op.in]: cabIdsArray,
		};
	}
    // Filter by name using case-insensitive like pattern
    if (name) {
        const words = name.split(' ').map(word => `%${word}%`);
        const likePattern = words.join('');
        whereClause.name = { [Sequelize.Op.iLike]: likePattern };
    }
    // Filter by city_id
    if (city_id) {
        whereClause.city_id = Number(city_id);
    }
    // Filter by cityId
    if (cityId) {
        whereClause.id = Number(cityId);
    }
    // Order by name
    if (nameOrder) {
        order.push(['name', nameOrder]);
    }
    // Order by created date time
    if (createdat) {
        order.push(['created_date_time', createdat]);
    }
    // Filter by status
    if (status) {
        whereClause.status = status;
    }
    // Filter by action
    if (action) {
        whereClause.action = { [Sequelize.Op.iLike]: action };
    }
    // Filter by created date range
    if (startDate && endDate) {
        whereClause.created_date_time = {
            [Sequelize.Op.between]: [new Date(startDate), new Date(endDate)]
        };
    }
    // Filter by isPopularDestinations
    if (isPopular) {
        whereClause.isPopularDestinations = true;
    }

    // Set pagination values if provided, else use defaults
    const effectivePage = page ? Number(page) : defaultPage;
    const effectiveLimit = limit ? Number(limit) : defaultLimit;
    const offset = page ? getOffset(effectivePage, effectiveLimit) : null;

    // Prepare the query options
    const queryOptions = {
        where: whereClause,
        order: order,
    };
    if (limit) {
        queryOptions.limit = effectiveLimit;
    }
    if (offset !== null) {
        queryOptions.offset = offset;
    }

    // Execute the query
    try {
        const city = await db.city.findAndCountAll({
            ...queryOptions,
            raw: true,
        });
        return city;
    } catch (error) {
        console.error('Error fetching cities:', error);
        throw error;
    }
}

async function createCity(req) {
    const { name, code, image, isPopularDestinations } = req.body;
    try {
        const existedCity = await getCityByName(name);
        if (existedCity) {
            throw new ApiError(httpStatus.CONFLICT, 'This city already exits');
        }

        const createdcity = await db.city
            .create({
                name,
                code,
                image,
                isPopularDestinations
            })
            .then((resultEntity) => resultEntity.get({ plain: true }));

        return createdcity;
    } catch (error) {
        throw error;
    }

}

async function updateCity(req) {
    const updatedCity = await db.city
        .update(
            { ...req.body },
            {
                where: { id: req.params.cityId },
                returning: true,
                plain: true,
                raw: true,
            }
        )
        .then((data) => data[1]);

    return updatedCity;
}


async function deleteCityById(req) {

    const deletedCity = await db.city.destroy({
        where: { id: Number(req.params.cityId) },
    });

    if (!deletedCity) {
        throw new ApiError(httpStatus.NOT_FOUND, 'city not found');
    }

    return deletedCity;
}

module.exports = {
    getRoleById,
    getCity,
    createCity,
    updateCity,
    deleteCityById,
    citiesWithPackageCount
};
