const logger = require('./logger');

class HealthChecker {
  constructor() {
    this.services = {};
  }

  register(serviceName, checkFn) {
    this.services[serviceName] = {
      check: checkFn,
      status: 'unknown',
      lastCheck: null,
      error: null,
    };
  }

  async checkAll() {
    const results = {};

    for (const [name, service] of Object.entries(this.services)) {
      try {
        await service.check();
        service.status = 'healthy';
        service.error = null;
        results[name] = { status: 'healthy' };
        logger.info(`✓ ${name} health check passed`);
      } catch (error) {
        service.status = 'unhealthy';
        service.error = error.message;
        results[name] = { status: 'unhealthy', error: error.message };
        logger.warn(`✗ ${name} health check failed:`, error.message);
      }
      service.lastCheck = new Date();
    }

    return results;
  }

  getStatus() {
    return this.services;
  }
}

module.exports = { HealthChecker };