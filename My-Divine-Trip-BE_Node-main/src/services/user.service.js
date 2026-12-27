const httpStatus = require('http-status');
const { Op } = require('sequelize');
const { getOffset } = require('../utils/query');
const ApiError = require('../utils/ApiError');
const { encryptData } = require('../utils/auth');
const config = require('../config/config.js');
const db = require('../db/models');
const roleService = require('./role.service');

async function getUserByEmail(email) {
	const user = await db.user.findOne({
		where: { email:email },
		raw: true,
	});
	return user;
}

async function getUserById(id) {
	const user = await db.user.findOne({
		where: { id },
		include: [
			{
				model: db.role,
				require: true,
				attributes: ['id', 'name'],
			},
		],
		raw: true,
	});

	return user;
}

async function createUser(req) {
	try {
		const { email, name, password } = req.body;
		const hashedPassword = await encryptData(password);
		const user = await getUserByEmail(email);

		if (user) {
			throw new ApiError(httpStatus.CONFLICT, 'This email already exists');
		}

		const createdUser = await db.user
			.create({
				name,
				email,
				password: hashedPassword,
				role_id: 2, // website customer; 1 is admin
			})
			.then((resultEntity) => resultEntity.get({ plain: true }));
		return createdUser;
	} catch (error) {
		console.log(error);
		throw error;
	}
}

async function getUsers(req) {
	const { page: defaultPage, limit: defaultLimit } = config.pagination;
	const { page = defaultPage, limit = defaultLimit, search } = req.query;

	const offset = getOffset(page, limit);
	const where = {};
	if (search) {
		where[Op.or] = [
			{ name: { [Op.iLike]: `%${search}%` } },
			{ email: { [Op.iLike]: `%${search}%` } },
		];
	}

	const users = await db.user.findAndCountAll({
		where,
		order: [
			['created_date_time', 'DESC'],
			['name', 'ASC'],
		],
		attributes: [
			'id',
			'name',
			'email',
			'role_id',
			'action',
			'created_date_time',
			'modified_date_time',
		],
		offset,
		limit,
		raw: true,
	});

	return users;
}

async function deleteUserById(userId) {
	const deletedUser = await db.user.destroy({
		where: { id: userId },
	});

	if (!deletedUser) {
		throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
	}

	return deletedUser;
}

async function updateUser(req) {
	const { password, email } = req.body;

	if (password) {
		const hashedPassword = await encryptData(password);

		if (!hashedPassword) {
			throw new ApiError(
				httpStatus.INTERNAL_SERVER_ERROR,
				'Internal Server Error'
			);
		}

		req.body.password = hashedPassword;
	}

	if (email) {
		const existedUser = await getUserByEmail(email);

		if (existedUser) {
			throw new ApiError(
				httpStatus.CONFLICT,
				'This email is already exist'
			);
		}
	}

	const updatedUser = await db.user
		.update(
			{ ...req.body },
			{
				where: { id: req.params.userId || req.body.id },
				returning: true,
				plain: true,
				raw: true,
			}
		)
		.then((data) => data[1]);

	return updatedUser;
}

module.exports = {
	getUserByEmail,
	getUserById,
	createUser,
	updateUser,
	getUsers,
	deleteUserById,
};
