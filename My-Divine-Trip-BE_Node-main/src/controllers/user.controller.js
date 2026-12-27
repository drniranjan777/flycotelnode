const crypto = require('crypto');
const httpStatus = require('http-status');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { userService } = require('../services');
const { uploads } = require('../services/upload.service');

const getUsers = catchAsync(async (req, res) => {
	const users = await userService.getUsers(req);
	res.send({ users });
});

const getUser = catchAsync(async (req, res) => {
	const user = await userService.getUserById(req.params.userId);

	if (!user) {
		throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
	}

	delete user.password;
	res.send({ user });
});

const deleteUser = catchAsync(async (req, res) => {
	await userService.deleteUserById(req.params.userId);
	res.send({ success: true });
});

const updateUser = catchAsync(async (req, res) => {
	const user = await userService.updateUser(req);

	if (!user) {
		throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
	}

	delete user.password;
	res.send({ user });
});

const updatePhoto = catchAsync(async (req, res) => {
	const { userId } = req.params;
	req.file.originalname = `profile-${crypto.randomUUID()}.${req.imageExtension}`;
	const { fileUrl } = await uploads(req);
	const user = await userService.updateUser({
		params: { userId },
		body: { photo: fileUrl },
	});

	if (!user) {
		throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
	}

	res.send({ photo: fileUrl });
});

module.exports = {
	updatePhoto,
	getUsers,
	getUser,
	updateUser,
	deleteUser,
};
