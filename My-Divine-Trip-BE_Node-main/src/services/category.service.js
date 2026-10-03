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

async function getCategoryByName(name) {
	const category = await db.category.findOne({
		where: { name },
	});

	return category;
}

async function categoryPackageCount(name) {
	const categoriesWithPackageCount = await db.category.findAll({
		attributes: [
		  'id',
		  'name',
		  [
			Sequelize.literal(`(
			  SELECT COUNT(*)
			  FROM package
			  WHERE package.category_id @> ARRAY[category.id]::INTEGER[]
			)`),
			'packageCount'
		  ]
		]
	  });
	return categoriesWithPackageCount;
}

async function getCategory(req) {
	const { page: defaultPage, limit: defaultLimit } = config.pagination;
	const { page = defaultPage, limit = defaultLimit, name, city_id, createdat, nameOrder, cityId, status, action, startDate, endDate } = req.query;

	let whereClause = {}
	let order = []

	if (name) {
		const words = name.split(' ').map(word => `%${word}%`);
		const likePattern = words.join('');
		whereClause.name = { [Sequelize.Op.iLike]: likePattern };
	}
	if (city_id) {
		whereClause.city_id = Number(city_id);
	}
	if (cityId) {
		whereClause.id = Number(cityId);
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

	const category = await db.category.findAndCountAll({
		...queryOptions,
		raw: true,
	});

	return category;
}

async function createCategory(req) {
	try {
		const { name } = req.body;
		const existedCategory = await getCategoryByName(name);

		if (existedCategory) {
			throw new ApiError(httpStatus.CONFLICT, 'This category already exits');
		}

		const createdCategory = await db.category
			.create({
				name
			})
			.then((resultEntity) => resultEntity.get({ plain: true }));

		return createdCategory;
	} catch (error) {
		console.log(error);
	}
}

async function updateCategory(req) {
	const updatedCategory = await db.category
		.update(
			{ ...req.body },
			{
				where: { id: req.params.categoryId },
				returning: true,
				plain: true,
				raw: true,
			}
		)
		.then((data) => data[1]);

	return updatedCategory;
}


async function deleteCategory(req) {

	const deletedCategory = await db.category.destroy({
		where: { id: Number(req.params.cityId) },
	});

	if (!deletedCategory) {
		throw new ApiError(httpStatus.NOT_FOUND, 'Category not found');
	}

	return deletedCategory;
}

module.exports = {
	getRoleById,
	getCategory,
	createCategory,
	updateCategory,
	deleteCategory,
	categoryPackageCount
};
