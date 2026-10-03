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

async function getHotelByName(name) {
	const hotel = await db.hotel.findOne({
		where: { name },
	});

	return hotel;
}

async function gethotels(req) {
	const { page: defaultPage, limit: defaultLimit } = config.pagination;
	const { page = defaultPage, limit = defaultLimit, cityId, name, nameOrder, createdat, status, action, startDate, endDate, hotelIds } = req.query;
	let whereClause = {}
	let order = [];
	if (cityId) {
		const cityIdsArray = cityId.split(',').map(id => Number(id.trim()));
		whereClause.city_id = {
			[Sequelize.Op.in]: cityIdsArray
		};
	}

	if (name) {
		const words = name.split(' ').map(word => `%${word}%`);
		const likePattern = words.join('');
		whereClause.name = { [Sequelize.Op.iLike]: likePattern };
	}

	if (nameOrder) {
		order = [...order, ['name', nameOrder]]
	}
	if (createdat) {
		order = [...order, ['created_date_time', createdat]]
	}

	if (status) {
		whereClause.status = status;
	}

	if (action) {
		whereClause.action = { [Sequelize.Op.iLike]: action };
	}

	if (hotelIds) {
		const hotelIdsArray = hotelIds.split(',').map(id => parseInt(id.trim(), 10));
		whereClause.id = {
			[Sequelize.Op.in]: hotelIdsArray,
		};
	}

	if (startDate && endDate) {
		whereClause.created_date_time = {
			[Sequelize.Op.between]: [new Date(startDate), new Date(endDate)]
		};
	}
	console.log(whereClause);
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

	const hotels = await db.hotel.findAndCountAll({
		...queryOptions,
		raw: true,
	});

	return hotels;
}

async function createHotels(req) {
	try {
		const { name, address, images, starts, included, trip_advisor, trip_advisor_reviews, rating, max_persons_per_room, cityId, roomType } = req.body;
		const existedHotel = await getHotelByName(name);

		if (existedHotel) {
			throw new ApiError(httpStatus.CONFLICT, 'This hotel already exits');
		}

		const createdHotel = await db.hotel
			.create({
				name,
				address, images, starts, included, trip_advisor_rating: trip_advisor, trip_advisor_reviews, rating, max_persons_per_room
				, city_id: cityId, roomType
			})
			.then((resultEntity) => resultEntity.get({ plain: true }));

		return createdHotel;
	} catch (error) {
		console.log(error);
		throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'unhashable error');
	}
}

async function updateHotel(req) {
	const { cityId, ...fields } = req.body;
	if (cityId !== undefined) {
		fields.city_id = cityId;
	}
	const updatedHotel = await db.hotel
		.update(
			fields,
			{
				where: { id: req.params.hotelId },
				returning: true,
				plain: true,
				raw: true,
			}
		)
		.then((data) => data[1]);

	return updatedHotel;
}

async function deleteHotelById(req) {

	const deletedHotel = await db.hotel.destroy({
		where: { id: Number(req.params.hotelId) },
	});

	if (!deletedHotel) {
		throw new ApiError(httpStatus.NOT_FOUND, 'hotel not found');
	}

	return deletedHotel;
}

async function hotelsByStars(req) {
	try {
		const { cityId } = req.params;

		const hotelsByStars = await  db.hotel.findAll({
			attributes: [
				'starts',
				[Sequelize.fn('COUNT', Sequelize.col('id')), 'number']
			],
			where: {
				city_id: cityId
			},
			group: ['starts'],
			order: [['starts', 'ASC']],
			raw: true
		});

		// Format the response
		const formattedResponse = hotelsByStars.map(item => ({
			starts: item.starts,
			number: parseInt(item.number)
		}));

		return formattedResponse
	} catch (error) {
		console.error('Error fetching hotels by stars:', error);
		res.status(500).json({ error: 'Internal server error' });
	}
}

module.exports = {
	getRoleById,
	gethotels,
	createHotels,
	updateHotel,
	deleteHotelById,
	hotelsByStars
};
