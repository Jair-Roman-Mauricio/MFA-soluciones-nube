const { AppError, ValidationError } = require('../utils/errors');

const errorMiddleware = (err, req, res, next) => {
  // Log unexpected errors
  if (!(err instanceof AppError)) {
    console.error('💥 Unexpected Error:', err);
  }

  const statusCode = err.statusCode || 500;
  const status = err.status || 'error';
  
  // Don't leak error details in production
  const message = process.env.NODE_ENV === 'production' && !err.isOperational
    ? 'Internal server error'
    : err.message;

  res.status(statusCode).json({
    success: false,
    status,
    error: message,
    ...(err instanceof ValidationError && { details: err.errors }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorMiddleware;
