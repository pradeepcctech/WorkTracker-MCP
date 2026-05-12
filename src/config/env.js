require('dotenv').config({ quiet: true });
const { validateEnv } = require('../utils/validate-env');

const env = validateEnv();

module.exports = {
  github: {
    token: env.GITHUB_PAT,
  },
  trello: {
    apiKey: env.TRELLO_API_KEY,
    apiToken: env.TRELLO_API_TOKEN,
  },
  logLevel: env.LOG_LEVEL,
  nodeEnv: env.NODE_ENV,
  maxRetries: env.MAX_RETRIES,
  timeoutMs: env.TIMEOUT_MS,
};