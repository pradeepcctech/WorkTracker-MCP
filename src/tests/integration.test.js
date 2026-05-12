const { HealthChecker } = require('../utils/health');
const { testConnection: testGithubConnection } = require('../clients/github-client');
const { testConnection: testTrelloConnection } = require('../clients/trello-client');
const logger = require('../utils/logger');

console.log('🔗 Running integration tests...\n');

async function runIntegrationTests() {
  const healthChecker = new HealthChecker();

  // Register health checks
  healthChecker.register('github', async () => {
    await testGithubConnection();
  });

  healthChecker.register('trello', async () => {
    await testTrelloConnection();
  });

  console.log('Running health checks...\n');
  const results = await healthChecker.checkAll();

  Object.entries(results).forEach(([service, result]) => {
    if (result.status === 'healthy') {
      console.log(`✓ ${service}: healthy`);
    } else {
      console.log(`✗ ${service}: ${result.error}`);
    }
  });

  const allHealthy = Object.values(results).every(r => r.status === 'healthy');

  if (!allHealthy) {
    console.log('\n⚠️  Some services are unhealthy. Check credentials and network.\n');
    process.exit(1);
  } else {
    console.log('\n✅ All services are healthy!\n');
    process.exit(0);
  }
}

// Only run if credentials are configured
if (process.env.GITHUB_PAT && process.env.TRELLO_API_KEY && process.env.TRELLO_API_TOKEN) {
  runIntegrationTests().catch(error => {
    logger.error('Integration tests failed:', error);
    process.exit(1);
  });
} else {
  console.log('⏭️  Skipping integration tests (credentials not configured)');
  console.log('Configure .env with real credentials (GITHUB_PAT, TRELLO_API_KEY, TRELLO_API_TOKEN) to run integration tests.\n');
  process.exit(0);
}
