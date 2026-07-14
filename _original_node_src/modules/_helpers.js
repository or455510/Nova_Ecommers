const ApiResponse = require('../common/ApiResponse');

function send(res, message, data = null, meta = undefined, status = 200) {
  return res.status(status).json(new ApiResponse(true, message, data, meta));
}

module.exports = { send };
