const ApiResponse = require('../common/ApiResponse');
function notFound(req, res) {
  res.status(404).json(new ApiResponse(false, `Route not found: ${req.originalUrl}`));
}
module.exports = { notFound };
