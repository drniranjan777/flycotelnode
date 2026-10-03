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

async function getCabByName(name) {
	const cab = await db.cab.findOne({
		where: { name },
	});

	return cab;
}

async function getCabs(req) {
	const { page: defaultPage, limit: defaultLimit } = config.pagination;
	const { page = defaultPage, limit = defaultLimit, cityId, name, nameOrder, createdat, status, action, startDate, endDate,cabIds } = req.query;
	let whereClause = {}

	let order = []
	if (cityId) {
		whereClause = {
			city_id: cityId
		}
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

	if (startDate && endDate) {
		whereClause.created_date_time = {
			[Sequelize.Op.between]: [new Date(startDate), new Date(endDate)]
		};
	}

	if (cabIds) {
		const cabIdsArray = cabIds.split(',').map(id => parseInt(id.trim(), 10));
		whereClause.id = {
			[Sequelize.Op.in]: cabIdsArray,
		};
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

	const cabs = await db.cab.findAndCountAll({
		...queryOptions,
		raw: true,
	});

	return cabs;
}

async function createCab(req) {
	const { name, type, seats ,image, description} = req.body;
	const existedCab = await getCabByName(name);

	if (existedCab) {
		throw new ApiError(httpStatus.CONFLICT, 'This cab already exits');
	}

	const createdCab = await db.cab
		.create({
			name,
			type,
			seats,
			image,
			description
		})
		.then((resultEntity) => resultEntity.get({ plain: true }));

	return createdCab;
}

async function updateCab(req) {
	const updatedCab = await db.cab
		.update(
			{ ...req.body },
			{
				where: { id: req.params.cabId },
				returning: true,
				plain: true,
				raw: true,
			}
		)
		.then((data) => data[1]);

	return updatedCab;
}


async function deleteCabById(req) {

	const deletedCab = await db.cab.destroy({
		where: { id: Number(req.params.cabId) },
	});

	if (!deletedCab) {
		throw new ApiError(httpStatus.NOT_FOUND, 'Cab not found');
	}

	return deletedCab;
}

module.exports = {
	getRoleById,
	getCabs,
	createCab,
	updateCab,
	deleteCabById
};
