const axios = require('axios');
const db = require('../db/models/index.js');
const { isLiveFlightApi } = require('../config/demo');
let apiKey = null;

async function getApiToken() {
  if (!isLiveFlightApi()) {
    return 'DEMO-TOKEN';
  }
  try {
    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0];

    // Check if token exists and is valid for today
    const tokenRecord = await db.api_tokens.findOne(); // Modify according to your database model
    console.log(tokenRecord, 'tokenRecord');

    if (tokenRecord) {
      const tokenExpirationDate = new Date(
        tokenRecord.dataValues.expiration_time
      )
        .toISOString()
        .split('T')[0];
      if (tokenExpirationDate >= today) {
        // Token is valid for today, use it
        const apiKey = tokenRecord.dataValues.token_id;
        console.log(
          'Using cached token:',
          apiKey,
          'today -> ',
          today,
          'expirydate ->',
          tokenExpirationDate
        );
        return apiKey;
      }
    }

    // Token is expired or not found, generate a new one
    const apiUrl =
      'https://sharedapi.tektravels.com/SharedData.svc/rest/Authenticate';
    //   'http://api.tektravels.com/SharedServices/SharedData.svc/rest/Authenticate';
    const payload = {
      ClientId: 'ApiIntegrationNew',
      UserName: 'Tour1',
      Password: 'Tour@1234',
      EndUserIp: '3.109.160.75',
    };

    const response = await axios.post(apiUrl, payload);
    console.log('tokenauthresposne => ', response);
    const newTokenId = response.data.TokenId;

    // Save the new token and expiration date (ignoring time)
    await db.api_tokens.upsert({
      id: 1, // Primary key to identify the record
      token_id: newTokenId,
      expiration_time: today, // Save only the date part
      modified_date_time: new Date().toISOString(),
    });

    console.log('Generated and saved new token:', newTokenId);
    return newTokenId;
  } catch (error) {
    console.error('Error in getApiToken:', error.message);
    throw error;
  }
}

module.exports = getApiToken;
