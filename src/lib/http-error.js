// Thrown by services. Route handlers turn it into a JSON response (see api-response.js).
export class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.fields = fields;
  }
}

export const badRequest = (message, fields) => new HttpError(400, message, fields);
export const notFound = (message = "Not found.") => new HttpError(404, message);
export const conflict = (message) => new HttpError(409, message);
export const unauthorized = (message = "Please log in again.") => new HttpError(401, message);
