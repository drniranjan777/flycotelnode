const httpStatus = require('http-status');
const { getOffset } = require('../utils/query.js');
const ApiError = require('../utils/ApiError.js');
const config = require('../config/config.js');
const db = require('../db/models/index.js');
const { Sequelize } = require('../db/models/index.js')


async function getIndculdeByName(name) {
	const indculde = await db.include.findOne({
		where: { name },
	});
	return indculde;
}

async function getIndculde(req) {
	const { page: defaultPage, limit: defaultLimit } = config.pagination;
	const { page = defaultPage, limit = defaultLimit, name, createdat, nameOrder, status, action ,startDate, endDate ,indculdeIds } = req.query;

	let whereClause = {}
	let order = []

	if (name) {
		const words = name.split(' ').map(word => `%${word}%`);
		const likePattern = words.join('');
		whereClause.name = { [Sequelize.Op.like]: likePattern };
	}

	if (nameOrder) {
		order = [...order,['name', nameOrder]]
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

	if (indculdeIds) {
		const indculdeIdsArray = indculdeIds.split(',').map(id => parseInt(id.trim(), 10));
		whereClause.id = {
			[Sequelize.Op.in]: indculdeIdsArray,
		};
	}
	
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

	const indculde = await db.include.findAndCountAll({
		...queryOptions,
		raw: true,
	});

	return indculde;
}

async function createIndculde(req) {
	const { name} = req.body;
	const existedIndculde = await getIndculdeByName(name);

	if (existedIndculde) {
		throw new ApiError(httpStatus.CONFLICT, 'This indculde already exits');
	}

	const createdIndculde = await db.include
		.create({
			name
		})
		.then((resultEntity) => resultEntity.get({ plain: true }));

	return createdIndculde;
}

async function updateIndculde(req) {
	const updatedIndculde = await db.include
		.update(
			{ ...req.body },
			{
				where: { id: req.params.indculdeId },
				returning: true,
				plain: true,
				raw: true,
			}
		)
		.then((data) => data[1]);

	return updatedIndculde;
}

async function deleteIndculdeById(req) {

	const deletedIndculde = await db.include.destroy({
		where: { id: Number(req.params.indculdeId) },
	});

	if (!deletedIndculde) {
		throw new ApiError(httpStatus.NOT_FOUND, 'indculde not found');
	}

	return deletedIndculde;
}

module.exports = {
	getIndculde,
	createIndculde,
	updateIndculde,
	deleteIndculdeById
};
