const multer = require('multer');
const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');

const MAX_SIZE_MB = 5;

const receive = multer({
	storage: multer.memoryStorage(),
	limits: { fileSize: MAX_SIZE_MB * 1024 * 1024, files: 1 },
}).single('file');

// The file type is read from its contents: names and MIME types can be faked.
function imageExtension(buffer) {
	if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
	if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
	if (buffer.toString('latin1', 0, 4) === 'RIFF' && buffer.toString('latin1', 8, 12) === 'WEBP') return 'webp';
	return null;
}

// Accepts one JPG, PNG or WebP in the "file" field and sets req.imageExtension.
const imageUpload = (req, res, next) =>
	receive(req, res, (error) => {
		if (error) {
			return next(
				new ApiError(
					httpStatus.BAD_REQUEST,
					error.code === 'LIMIT_FILE_SIZE'
						? `The image must be smaller than ${MAX_SIZE_MB} MB`
						: 'The image could not be read'
				)
			);
		}
		req.imageExtension = req.file && imageExtension(req.file.buffer);
		return next(
			req.imageExtension
				? undefined
				: new ApiError(httpStatus.BAD_REQUEST, 'Please choose a JPG, PNG or WebP image')
		);
	});

module.exports = imageUpload;
