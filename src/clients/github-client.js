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
      timeout: 10000, // 10 seconds
      errorThresholdPercentage: 80,
      resetTimeout: 5000, // 5 seconds
    };

    // The breaker wraps a dummy function that we'll use as a gatekeeper
    breaker = new CircuitBreaker(async (fn) => await fn(), options);

    breaker.on('open', () => logger.warn('[CIRCUIT] GitHub circuit opened!'));
    breaker.on('halfOpen', () => logger.info('[CIRCUIT] GitHub circuit half-open, testing...'));
    breaker.on('close', () => logger.info('[CIRCUIT] GitHub circuit closed.'));

    logger.info('[INIT] GitHub client and circuit breaker initialized');
  }
  return githubClient;
}

/**
 * Executes a function through the GitHub rate limiter and circuit breaker.
 */
async function execute(fn) {
  const client = getGithubClient();
  if (breaker.opened) {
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

module.exports = { getGithubClient, testConnection, limiter, execute };