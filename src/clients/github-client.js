const { Octokit } = require('@octokit/rest');
const Bottleneck = require('bottleneck');
const CircuitBreaker = require('opossum');
const { github: githubConfig } = require('../config/env');
const logger = require('../utils/logger');
const { withRetry } = require('../utils/retry');
const { CircuitBreakerError } = require('../utils/errors');

let githubClient = null;
let breaker = null;

const limiter = new Bottleneck({
  minTime: 200, // GitHub has stricter rate limits
  maxConcurrent: 3,
});

function getGithubClient() {
  if (!githubClient) {
    if (!githubConfig.token) {
      throw new Error('GitHub token not configured. Check .env file.');
    }

    githubClient = new Octokit({
      auth: githubConfig.token,
      throttle: {
        onRateLimit: (retryAfter, options) => {
          logger.warn(`GitHub rate limit hit, retrying in ${retryAfter}s`);
          return true;
        },
        onAbuseLimit: (retryAfter, options) => {
          logger.error(`GitHub abuse limit hit, retrying in ${retryAfter}s`);
          return false;
        },
      },
    });

    // Initialize Circuit Breaker
    const options = {
      timeout: 20000, // 20 seconds
      errorThresholdPercentage: 80,
      resetTimeout: 5000, // 5 seconds
    };

    // The breaker wraps a dummy function that we'll use as a gatekeeper
    breaker = new CircuitBreaker(async (fn) => await fn(), options);

    breaker.on('open', () => logger.warn('[CIRCUIT] GitHub circuit opened!'));
    breaker.on('halfOpen', () => logger.info('[CIRCUIT] GitHub circuit half-open, testing...'));
    breaker.on('close', () => logger.info('[CIRCUIT] GitHub circuit closed.'));
    
    // Log the original error that caused the failure
    breaker.on('failure', (error) => {
      logger.error('[CIRCUIT] GitHub request failed:', {
        message: error.message,
        stack: error.stack,
        code: error.code,
        status: error.status
      });
    });

    logger.info('[INIT] GitHub client and circuit breaker initialized');
  }
  return githubClient;
}

/**
 * Resets the GitHub circuit breaker state.
 */
function resetBreaker() {
  if (breaker) {
    breaker.close();
    logger.info('[CIRCUIT] GitHub circuit breaker manually reset');
  }
}

/**
 * Executes a function through the GitHub rate limiter and circuit breaker.
 */
async function execute(fn) {
  const client = getGithubClient();
  if (breaker.opened) {
    logger.warn('[CIRCUIT] GitHub circuit is OPEN. Blocking request.');
    throw new CircuitBreakerError('github');
  }
  return await breaker.fire(() => limiter.schedule(fn));
}

async function testConnection() {
  return withRetry(async () => {
    return await execute(async () => {
      const github = getGithubClient();
      return await github.rest.users.getAuthenticated();
    });
  }, { maxRetries: 2 });
}

module.exports = { getGithubClient, testConnection, limiter, execute, resetBreaker };