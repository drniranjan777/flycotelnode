const jwt = require('jsonwebtoken');
const config = require('../config/config');

// Middleware function to verify the JWT
const authenticateJWT = (req, res, next) => {
  // Get the token from the request header
  const token = req.headers.authorization?.split(' ')[1];

  // If no token is provided, return an unauthorized error
  if (!token) {
    return res.status(401).json({ message: 'Access Token Required' });
  }

  // Verify the token using the secret key
  jwt.verify(token, config.jwt.secret, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or Expired Token' });
    }

    // If the token is valid, attach the user to the request object and proceed
    req.user = user;
    next();
  });
};

module.exports = authenticateJWT;
