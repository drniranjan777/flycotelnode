const http = require('http');
const app = require('./app');
const models = require('./db/models');
const config = require('./config/config');
const logger = require('./config/logger');
const cron = require('node-cron');
const { Op } = require('sequelize');
const moment = require('moment');

// sync database
models.sequelize.sync();

const server = http.Server(app);

const port = config.port || 3000;
server.listen(port, () => {
	logger.info(`App is listening on port ${config.port}`);
});

// Function to delete old flightApiResponse records
const deleteOldFlightApiResponses = async () => {
    try {
        const oneHourAgo = moment().subtract(1, 'hours').toDate();
        const deletedRows = await models.flightApiResponse.destroy({
            where: {
                created_at: { [Op.lt]: oneHourAgo },
            },
        });

        logger.info(`Cron Job: Deleted ${deletedRows} old records from flightApiResponse.`);
    } catch (error) {
        logger.error('Cron Job Error: Failed to delete old flightApiResponse records:', error);
    }
};

// Schedule the cron job to run every 30 minutes
cron.schedule('*/30 * * * *', deleteOldFlightApiResponses, {
    scheduled: true,
    timezone: 'UTC', // Change to your server's timezone if needed
});

logger.info('Cron job scheduled: Deleting old flight API responses...');

const exitHandler = () => {
	if (server) {
		server.close(() => {
			logger.info('Server closed');
			process.exit(1);
		});
	} else {
		process.exit(1);
	}
};

const unexpectedErrorHandler = (error) => {
	logger.error(error);
	exitHandler();
};

process.on('uncaughtException', unexpectedErrorHandler);
process.on('unhandledRejection', unexpectedErrorHandler);

process.on('SIGTERM', () => {
	logger.info('SIGTERM received');
	if (server) {
		server.close();
	}
});
