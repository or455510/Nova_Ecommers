const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50
});

module.exports = { apiLimiter, authLimiter };
