const assert = require('assert');
const { getGithubPRs, createIssue, createPullRequest } = require('../adapters/github-adapter');
const { getBoardStatus, createCard } = require('../adapters/trello-adapter');

console.log('🧪 Running production-grade adapter tests...\n');

// Test 1: GitHub PRs Schema
async function testGithubPRsSchema() {
  console.log('Test 1: GitHub PRs Schema Validation (Requires real credentials)');
  if (!process.env.GITHUB_PAT) {
    console.log('⏭️  Skipping: GITHUB_PAT not set\n');
    return;
  }

  try {
    const result = await getGithubPRs('octokit', 'rest.js'); // Use a public repo for testing if possible

    assert(typeof result.owner === 'string', 'owner must be string');
    assert(typeof result.repo === 'string', 'repo must be string');
    assert(Array.isArray(result.pullRequests), 'pullRequests must be array');

    console.log('✓ PASS: GitHub PRs schema is valid\n');
  } catch (error) {
    console.error('✗ FAIL:', error.message, '\n');
    throw error;
  }
}

// Test 2: Trello Board Status Schema
async function testTrelloBoardStatusSchema() {
  console.log('Test 2: Trello Board Status Schema Validation (Requires real credentials)');
  if (!process.env.TRELLO_API_KEY || !process.env.TRELLO_API_TOKEN || !process.env.TEST_TRELLO_BOARD_ID) {
    console.log('⏭️  Skipping: Trello credentials or TEST_TRELLO_BOARD_ID not set\n');
    return;
  }

  try {
    const result = await getBoardStatus(process.env.TEST_TRELLO_BOARD_ID);

    assert(Array.isArray(result), 'Result must be an array of lists');
    if (result.length > 0) {
      assert(result[0].listName, 'List must have a name');
      assert(Array.isArray(result[0].cards), 'List must have a cards array');
    }

    console.log('✓ PASS: Trello board status schema is valid\n');
  } catch (error) {
    console.error('✗ FAIL:', error.message, '\n');
    throw error;
  }
}

// Run all tests
async function runAllTests() {
  const startTime = Date.now();

  try {
    await testGithubPRsSchema();
    await testTrelloBoardStatusSchema();

    const duration = Date.now() - startTime;
    console.log(`✅ Tests completed in ${duration}ms\n`);
  } catch (error) {
    console.error('❌ Tests failed\n');
    process.exit(1);
  }
}

runAllTests();
