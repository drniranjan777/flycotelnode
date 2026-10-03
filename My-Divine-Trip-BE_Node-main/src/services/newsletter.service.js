const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const db = require('../db/models/index.js');

// Create a new newsletter entry
async function createNewsletter(req) {
  const { email } = req.body;

  // Check if the email already exists
  const existingNewsletter = await db.Newsletter.findOne({
    where: { email },
  });

  if (existingNewsletter) {
    throw new ApiError(httpStatus.CONFLICT, 'This email is already subscribed.');
  }

  // Create a new newsletter entry
  const createdNewsletter = await db.Newsletter
    .create({ email })
    .then((resultEntity) => resultEntity.get({ plain: true }));

  return createdNewsletter;
}

module.exports = {
  createNewsletter,
};
