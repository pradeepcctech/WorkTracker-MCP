const { HealthChecker } = require('../utils/health');
const { testConnection: testGithubConnection } = require('../clients/github-client');
const { testConnection: testTrelloConnection } = require('../clients/trello-client');
const logger = require('../utils/logger');

const healthChecker = new HealthChecker();

// Register checks
healthChecker.register('github', async () => {
  await testGithubConnection();
});

healthChecker.register('trello', async () => {
  await testTrelloConnection();
});

async function getHealth(req, res) {
  try {
    const results = await healthChecker.checkAll();
    const allHealthy = Object.values(results).every(r => r.status === 'healthy');

    res.json({
      status: allHealthy ? 'healthy' : 'degraded',
      timestamp: new Date(),
      services: results,
    });
  } catch (error) {
    logger.error('Health check failed:', error);
    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
    });
  }
}

module.exports = { getHealth };
