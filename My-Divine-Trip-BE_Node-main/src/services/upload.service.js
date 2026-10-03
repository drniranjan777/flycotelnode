const httpStatus = require('http-status');
const { getOffset } = require('../utils/query.js');
const ApiError = require('../utils/ApiError.js');
const config = require('../config/config.js');
const db = require('../db/models/index.js');
const { Sequelize } = require('../db/models/index.js')
const path = require('path');
const fs = require('fs');
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");


const s3 = new S3Client({
	region: process.env.AWS_REGION,
	credentials: {
		accessKeyId: process.env.AWS_ACCESS_KEY_ID,
		secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
	},
});

const LOCAL_UPLOAD_DIR = path.join(__dirname, '../../uploads');

const hasS3Credentials = () =>
	Boolean(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY && process.env.AWS_REGION);

// Used when S3 is not configured (e.g. local development): files are written to
// ./uploads and served by app.js under /uploads.
async function saveLocally(req, file) {
	await fs.promises.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
	const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
	const fileName = `${Date.now()}-${safeName}`;
	await fs.promises.writeFile(path.join(LOCAL_UPLOAD_DIR, fileName), file.buffer);
	return {
		data: null,
		fileUrl: `${req.protocol}://${req.get('host')}/uploads/${fileName}`,
	};
}

async function uploads(req) {
	try {
		const file = req.file;
		if (!file) {
			throw new ApiError(httpStatus.CONFLICT, "No file uploaded.");
		}

		if (!hasS3Credentials()) {
			return await saveLocally(req, file);
		}

		const uploadParams = {
			Bucket: "mdtforbackend", // Replace with your S3 bucket name
			Key: file.originalname, // Use original file name
			Body: file.buffer, // Use buffer from multer
		};

		try {
			const data = await s3.send(new PutObjectCommand(uploadParams));
			const fileUrl = `https://${uploadParams.Bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${uploadParams.Key}`;

			return {
				data,
				fileUrl,
			};
		} catch (err) {
			console.error("Error uploading file:", err);
			throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'unhashable error');
		}
	} catch (error) {
		console.log(error);
		throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'unhashable error');
	}
}

module.exports = {
	uploads,
};
