const logger = require('./logger');

async function withRetry(
  fn,
  options = {}
) {
  const {
    maxRetries = 3,
    initialDelayMs = 100,
    maxDelayMs = 10000,
    backoffMultiplier = 2,
    timeoutMs = 10000,
  } = options;

  let lastError;
  let delayMs = initialDelayMs;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      logger.debug(`Attempt ${attempt + 1}/${maxRetries + 1}`);
      
      return await Promise.race([
        fn(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Timeout')), timeoutMs)
        ),
      ]);
    } catch (error) {
      lastError = error;
      
      if (attempt < maxRetries) {
        logger.warn(
          `Attempt ${attempt + 1} failed, retrying in ${delayMs}ms`,
          { error: error.message }
        );
        
        await new Promise(resolve => setTimeout(resolve, delayMs));
        delayMs = Math.min(delayMs * backoffMultiplier, maxDelayMs);
      }
    }
  }

  logger.error(`All ${maxRetries + 1} attempts failed`, {
    error: lastError.message,
  });
  throw lastError;
}

module.exports = { withRetry };