# Operations Guide

## Service Startup

```bash
# Development
npm run dev

# Production
NODE_ENV=production npm start
```

## Environment Variables

Required for production:
- GITHUB_PAT
- TRELLO_API_KEY
- TRELLO_API_TOKEN
- NODE_ENV=production

Optional:
- LOG_LEVEL (default: info)
- MAX_RETRIES (default: 3)
- TIMEOUT_MS (default: 10000)

## Monitoring

### Health Endpoint
```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00Z",
  "services": {
    "github": { "status": "healthy" },
    "trello": { "status": "healthy" }
  }
}
```

### Metrics Endpoint
```bash
curl http://localhost:3000/metrics
```

Outputs Prometheus metrics for monitoring systems.

## Troubleshooting

### Service won't start
1. Check environment variables
2. Verify API credentials
3. Check network connectivity
4. Review logs for errors

### High latency
1. Check API provider status
2. Review rate limiting
3. Check network conditions
4. Monitor resource usage

### API errors
1. Verify credentials are valid
2. Check API rate limits
3. Confirm network access
4. Check logs for details
