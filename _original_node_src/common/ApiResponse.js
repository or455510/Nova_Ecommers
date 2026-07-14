class ApiResponse {
  constructor(success, message, data = null, meta = undefined, errors = undefined) {
    this.success = success;
    this.message = message;
    this.data = data;
    if (meta !== undefined) this.meta = meta;
    if (errors !== undefined) this.errors = errors;
  }
}
module.exports = ApiResponse;
