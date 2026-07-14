const ApiResponse = require('../common/ApiResponse');
const ApiError = require('../common/ApiError');

function errorHandler(err, req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json(new ApiResponse(false, err.message, null, undefined, err.errors || null));
  }

  if (err.name === 'ZodError') {
    return res.status(400).json(new ApiResponse(false, 'Validation failed', null, undefined, err.flatten()));
  }

  console.error(err);
  return res.status(500).json(new ApiResponse(false, 'Internal server error', null, undefined, err.message));
}

module.exports = { errorHandler };
