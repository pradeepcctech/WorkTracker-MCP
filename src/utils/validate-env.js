const Joi = require('joi');
const logger = require('./logger');


const envSchema = Joi.object({
  GITHUB_PAT: Joi.string().min(20).required(),
  TRELLO_API_KEY: Joi.string().min(10).required(),
  TRELLO_API_TOKEN: Joi.string().min(20).required(),
  LOG_LEVEL: Joi.string().valid('debug', 'info', 'warn', 'error').default('info'),
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  MAX_RETRIES: Joi.number().integer().min(1).max(10).default(3),
  TIMEOUT_MS: Joi.number().integer().min(1000).max(30000).default(20000),
}).unknown(true);

function validateEnv() {
  const { error, value } = envSchema.validate(process.env);
  
  if (error) {
    logger.error('Environment validation failed:', error.details);
    throw new Error(`Invalid environment: ${error.message}`);
  }
  
  logger.info('✓ Environment validated successfully');
  return value;
}

module.exports = { validateEnv };