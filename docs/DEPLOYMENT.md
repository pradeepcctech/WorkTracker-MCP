# Production Deployment Guide

## Pre-Deployment Checklist

- [ ] All tests passing (`npm test`)
- [ ] Integration tests passing (`npm run test:integration`)
- [ ] Security audit complete
- [ ] Environment variables configured (`GITHUB_PAT`, `TRELLO_API_KEY`, `TRELLO_API_TOKEN`)
- [ ] Error handling verified
- [ ] Monitoring configured
- [ ] Rollback plan ready

## Staging Deployment

1. Deploy and connect to Claude Desktop or other MCP client.
2. Monitor health endpoint.
3. Check error rates.
4. Verify performance.
5. Test all tools (`getGithubPRs`, `createGithubIssue`, etc.).

## Production Deployment

### Step 1: Prepare
```bash
npm run test
npm run test:integration
```

### Step 2: Deploy
```bash
NODE_ENV=production npm start
```

### Step 3: Verify
```bash
# Check health if running with a web server
curl http://localhost:3000/health
```

### Step 4: Monitor
- Watch error rates.
- Monitor latency.
- Check rate limiting (Bottleneck logs).

## Rollback Plan

If issues detected:
1. Revert to previous stable version.
2. Investigate root cause (check GitHub/Trello API status).
3. Fix and test thoroughly.

## Operational Runbooks

### High Error Rate
1. Check GitHub and Trello API status pages.
2. Verify credentials haven't expired.
3. Check network/firewall.
4. Review logs for specific error codes.

### Rate Limiting
1. Check GitHub/Trello API usage dashboards.
2. Review `Bottleneck` configuration in `src/clients/`.
3. Adjust `minTime` or `maxConcurrent` if necessary.

### Service Down
1. Check health endpoint.
2. Restart service.
3. Monitor logs for fatal errors.

## Monitoring & Alerts

Set up alerts for:
- Error rate > 5%
- Latency > 10s
- Service unavailable (health check failure)
