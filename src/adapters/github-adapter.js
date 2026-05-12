const { getGithubClient, execute } = require('../clients/github-client');
const { maxRetries, timeoutMs } = require('../config/env');
const logger = require('../utils/logger');
const { handleError } = require('../utils/errors');
const { withRetry } = require('../utils/retry');
const { apiCallDuration, apiCallErrors } = require('../utils/metrics');

async function getGithubPRs(owner, repo) {
  if (!owner || !repo) {
    throw new Error('owner and repo are required');
  }

  const startTime = Date.now();
  const context = { owner, repo, service: 'github', endpoint: 'prs' };

  try {
    logger.info(`[GITHUB] Fetching PRs for ${owner}/${repo}`);

    const result = await withRetry(async () => {
      return await execute(async () => {
        const github = getGithubClient();

        const response = await github.rest.pulls.list({
          owner,
          repo,
          state: 'open',
          per_page: 30,
        });

        const prs = (response.data || []).map(pr => ({
          number: pr.number,
          title: pr.title,
          author: pr.user?.login || 'unknown',
          status: pr.draft ? 'draft' : 'review',
          url: pr.html_url,
          createdAt: pr.created_at,
          updatedAt: pr.updated_at,
          comments: pr.comments,
        }));

        return {
          owner,
          repo,
          pullRequests: prs,
          source: 'github-real',
        };
      });
    }, { maxRetries, timeoutMs });

    const duration = Date.now() - startTime;
    apiCallDuration.labels('github', 'prs', 'success').observe(duration / 1000);
    logger.info(`[GITHUB] PRs fetched in ${duration}ms`, { owner, repo, count: result.pullRequests.length });

    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    apiCallDuration.labels('github', 'prs', 'error').observe(duration / 1000);
    apiCallErrors.labels('github', 'prs', error.name).inc();
    handleError(error, context);
    throw error;
  }
}

async function createIssue(owner, repo, title, body) {
  if (!owner || !repo || !title) {
    throw new Error('owner, repo, and title are required');
  }

  const startTime = Date.now();
  const context = { owner, repo, service: 'github', endpoint: 'createIssue' };

  try {
    logger.info(`[GITHUB] Creating issue for ${owner}/${repo}: ${title}`);

    const result = await withRetry(async () => {
      return await execute(async () => {
        const github = getGithubClient();

        const response = await github.rest.issues.create({
          owner,
          repo,
          title,
          body,
        });

        return {
          number: response.data.number,
          title: response.data.title,
          url: response.data.html_url,
          source: 'github-real',
        };
      });
    }, { maxRetries, timeoutMs });

    const duration = Date.now() - startTime;
    apiCallDuration.labels('github', 'createIssue', 'success').observe(duration / 1000);
    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    apiCallDuration.labels('github', 'createIssue', 'error').observe(duration / 1000);
    apiCallErrors.labels('github', 'createIssue', error.name).inc();
    handleError(error, context);
    throw error;
  }
}

async function createPullRequest(owner, repo, title, head, base, body) {
  if (!owner || !repo || !title || !head || !base) {
    throw new Error('owner, repo, title, head, and base are required');
  }

  const startTime = Date.now();
  const context = { owner, repo, service: 'github', endpoint: 'createPR' };

  try {
    logger.info(`[GITHUB] Creating PR for ${owner}/${repo}: ${title}`);

    const result = await withRetry(async () => {
      return await execute(async () => {
        const github = getGithubClient();

        const response = await github.rest.pulls.create({
          owner,
          repo,
          title,
          head,
          base,
          body,
        });

        return {
          number: response.data.number,
          title: response.data.title,
          url: response.data.html_url,
          source: 'github-real',
        };
      });
    }, { maxRetries, timeoutMs });

    const duration = Date.now() - startTime;
    apiCallDuration.labels('github', 'createPR', 'success').observe(duration / 1000);
    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    apiCallDuration.labels('github', 'createPR', 'error').observe(duration / 1000);
    apiCallErrors.labels('github', 'createPR', error.name).inc();
    handleError(error, context);
    throw error;
  }
}

module.exports = {
  getGithubPRs,
  createIssue,
  createPullRequest,
};
