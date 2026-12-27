const jwt = require('jsonwebtoken');
const httpStatus = require('http-status');
const config = require('../config/config');
const db = require('../db/models');
const ApiError = require('../utils/ApiError');

const ADMIN_ROLE_ID = 1;

// Verifies the token and loads the account, so deleted or demoted users lose
// access immediately instead of when their token expires.
async function loadUser(req) {
	const token = (req.headers.authorization || '').split(' ')[1];
	if (!token) {
		throw new ApiError(httpStatus.UNAUTHORIZED, 'Access Token Required');
	}
	let payload;
	try {
		payload = jwt.verify(token, config.jwt.secret);
	} catch (err) {
		throw new ApiError(httpStatus.UNAUTHORIZED, 'Invalid or Expired Token');
	}
	// Refresh and reset-password tokens carry no roleId and are not access tokens.
	const user =
		payload.userId && payload.roleId
			? await db.user.findOne({
					where: { id: payload.userId },
					attributes: ['id', 'role_id'],
					raw: true,
			  })
			: null;
	if (!user) {
		throw new ApiError(httpStatus.UNAUTHORIZED, 'Invalid or Expired Token');
	}
	req.user = { ...payload, userId: user.id, roleId: user.role_id };
	return req.user;
}

const guard = (isAllowed) => async (req, _res, next) => {
	try {
		const user = await loadUser(req);
		if (!isAllowed(user, req)) {
			throw new ApiError(
				httpStatus.FORBIDDEN,
				"You don't have enough permission to perform this action"
			);
		}
		next();
	} catch (error) {
		next(error);
	}
};

const isAdmin = (user) => user.roleId === ADMIN_ROLE_ID;

const requireAdmin = guard(isAdmin);

// For routes with a :userId parameter.
const requireSelfOrAdmin = guard(
	(user, req) => isAdmin(user) || String(user.userId) === String(req.params.userId)
);

// Anyone may read; changes need an admin. `publicPosts` lists POST paths that
// only calculate something and stay open to website visitors.
const adminWrites = (publicPosts = []) => (req, res, next) => {
	const isRead = ['GET', 'HEAD', 'OPTIONS'].includes(req.method);
	const isPublicPost = req.method === 'POST' && publicPosts.includes(req.path);
	return isRead || isPublicPost ? next() : requireAdmin(req, res, next);
};

// Everything needs an admin except the listed POST paths (personal data).
const adminOnlyExcept = (publicPosts) => (req, res, next) =>
	req.method === 'POST' && publicPosts.includes(req.path)
		? next()
		: requireAdmin(req, res, next);

module.exports = {
	requireAdmin,
	requireSelfOrAdmin,
	adminWrites,
	adminOnlyExcept,
};
