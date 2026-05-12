# Developer Guide

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Setup
1. Clone repository
2. Copy .env.example to .env
3. Fill in GitHub and Trello API credentials (see [docs/SETUP_REAL_APIS.md](SETUP_REAL_APIS.md))
4. Run `npm install`
5. Run `npm test`

## Architecture

The system is strictly designed for real-API integration with GitHub and Trello. It uses resilient patterns like rate limiting, retries, and circuit breakers.

### Resilience Features
- Rate limiting per service (using Bottleneck)
- Retry with exponential backoff (using retry-as-promised)
- Circuit breaker pattern (using Opossum)
- Health checks
- Graceful error handling and reporting to LLM

## Testing

### Unit Tests
```bash
npm test
```

### Integration Tests (requires real credentials)
```bash
npm run test:integration
```

## Tools Reference

The MCP server exposes the following tools:

- `getGithubPRs`: Fetch open pull requests.
- `createGithubIssue`: Open a new issue.
- `createGithubPR`: Create a new pull request.
- `getTrelloBoard`: Fetch status of a Trello board.
- `createTrelloCard`: Create a new Trello card.

## Logging

Configure log level with `LOG_LEVEL` env var:
- `debug`: verbose output
- `info`: standard logging
- `warn`: warnings only
- `error`: errors only

## Monitoring

### Metrics
Access metrics at `/metrics` endpoint (if running with a web server)

### Health
Check service health at `/health` endpoint

## Production Deployment

1. Set `NODE_ENV=production`
2. Use real API credentials
3. Run `npm run test:integration`
4. Monitor health endpoint

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.
