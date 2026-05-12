const logger = require('./logger');

class APIError extends Error {
  constructor(service, endpoint, statusCode, message) {
    super(message);
    this.name = 'APIError';
    this.service = service;
    this.endpoint = endpoint;
    this.statusCode = statusCode;
    this.timestamp = new Date();
  }
}

class RateLimitError extends Error {
  constructor(service, retryAfter) {
    super(`Rate limit exceeded for ${service}`);
    this.name = 'RateLimitError';
    this.service = service;
    this.retryAfter = retryAfter;
  }
}

class CircuitBreakerError extends Error {
  constructor(service) {
    super(`Circuit breaker open for ${service}`);
    this.name = 'CircuitBreakerError';
    this.service = service;
  }
}

function handleError(error, context) {
  const errorData = {
    name: error.name,
    message: error.message,
    service: error.service,
    endpoint: error.endpoint,
    statusCode: error.statusCode,
    timestamp: error.timestamp,
    context,
  };
  
  switch (error.name) {
    case 'APIError':
      if (error.statusCode === 429) {
        logger.warn('Rate limit hit', errorData);
      } else if (error.statusCode >= 500) {
        logger.error('Server error', errorData);
      } else {
        logger.error('API error', errorData);
      }
      break;
    case 'RateLimitError':
      logger.warn('Rate limit exceeded', errorData);
      break;
    case 'CircuitBreakerError':
      logger.warn('Circuit breaker open', errorData);
      break;
    default:
      logger.error('Unexpected error', errorData);
  }
  
  return errorData;
}

module.exports = {
  APIError,
  RateLimitError,
  CircuitBreakerError,
  handleError,
};