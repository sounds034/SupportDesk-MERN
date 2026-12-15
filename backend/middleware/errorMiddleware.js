export const notFoundMiddleware = (request, _response, next) => {
  const error = new Error(`Route not found: ${request.method} ${request.path}`)
  error.statusCode = 404
  next(error)
}

const errorMiddleware = (error, _request, response, _next) => {
  let statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500
  let message = 'An unexpected server error occurred.'

  if (error.type === 'entity.parse.failed') {
    statusCode = 400
    message = 'Request body must contain valid JSON.'
  } else if (error.name === 'ValidationError') {
    statusCode = 400
    message = 'Ticket data failed validation.'
  } else if (error.name === 'CastError') {
    statusCode = 400
    message = 'A supplied value is invalid.'
  } else if (error.code === 11000) {
    statusCode = 409
    message = 'A record with the supplied unique value already exists.'
  } else if (['MongoServerSelectionError', 'MongooseServerSelectionError', 'MongoNetworkError'].includes(error.name)) {
    statusCode = 503
    message = 'Database is temporarily unavailable.'
  } else if (statusCode === 404) {
    message = 'API route not found.'
  } else if (statusCode < 500 && error.statusCode) {
    message = error.message
  }

  response.status(statusCode).json({ success: false, message })
}

export default errorMiddleware