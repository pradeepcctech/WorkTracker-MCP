const axios = require('axios');
const Bottleneck = require('bottleneck');
const CircuitBreaker = require('opossum');
const { trello: trelloConfig } = require('../config/env');
const logger = require('../utils/logger');
const { withRetry } = require('../utils/retry');
const { CircuitBreakerError } = require('../utils/errors');

let trelloClient = null;
let breaker = null;

const limiter = new Bottleneck({
  minTime: 100, // Trello rate limit: 100 requests every 10 seconds per token
  maxConcurrent: 5,
});

function getTrelloClient() {
  if (!trelloClient) {
    if (!trelloConfig.apiKey || !trelloConfig.apiToken) {
      throw new Error('Trello API key or token not configured. Check .env file.');
    }

    trelloClient = axios.create({
      baseURL: 'https://api.trello.com/1',
      params: {
        key: trelloConfig.apiKey,
        token: trelloConfig.apiToken,
      },
    });

    // Initialize Circuit Breaker
    const options = {
      timeout: 20000, // 20 seconds
      errorThresholdPercentage: 80,
      resetTimeout: 5000, // 5 seconds
    };

    breaker = new CircuitBreaker(async (fn) => await fn(), options);

    breaker.on('open', () => logger.warn('[CIRCUIT] Trello circuit opened!'));
    breaker.on('halfOpen', () => logger.info('[CIRCUIT] Trello circuit half-open, testing...'));
    breaker.on('close', () => logger.info('[CIRCUIT] Trello circuit closed.'));
    
    // Log the original error that caused the failure
    breaker.on('failure', (error) => {
      logger.error('[CIRCUIT] Trello request failed:', {
        message: error.message,
        stack: error.stack,
        code: error.code,
        status: error.response?.status,
        data: error.response?.data
      });
    });

    logger.info('[INIT] Trello client and circuit breaker initialized');
  }
  return trelloClient;
}

/**
 * Resets the Trello circuit breaker state.
 */
function resetBreaker() {
  if (breaker) {
    breaker.close();
    logger.info('[CIRCUIT] Trello circuit breaker manually reset');
  }
}

/**
 * Executes a function through the Trello rate limiter and circuit breaker.
 */
async function execute(fn) {
  getTrelloClient(); // Ensure initialized
  if (breaker.opened) {
    logger.warn('[CIRCUIT] Trello circuit is OPEN. Blocking request.');
    throw new CircuitBreakerError('trello');
  }
  return await breaker.fire(() => limiter.schedule(fn));
}

async function testConnection() {
  return withRetry(async () => {
    return await execute(async () => {
      const trello = getTrelloClient();
      return await trello.get('/members/me');
    });
  }, { maxRetries: 2 });
}

module.exports = { getTrelloClient, testConnection, limiter, execute, resetBreaker };
