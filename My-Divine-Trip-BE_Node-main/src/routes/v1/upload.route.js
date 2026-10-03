const express = require('express');
const { uploadController } = require('../../controllers');
const multer = require("multer");
const storage = multer.memoryStorage(); // Store files in memory
const upload = multer({ storage });

const router = express.Router();

router
	.route('/')
	.post(
		upload.single("file"),
		uploadController.upload
	);

module.exports = router;
