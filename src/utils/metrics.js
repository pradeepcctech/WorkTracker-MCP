const client = require('prom-client');

// Create metrics
const apiCallDuration = new client.Histogram({
  name: 'api_call_duration_seconds',
  help: 'API call duration in seconds',
  labelNames: ['service', 'endpoint', 'status'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
});

const apiCallErrors = new client.Counter({
  name: 'api_call_errors_total',
  help: 'Total API errors',
  labelNames: ['service', 'endpoint', 'error_type'],
});

module.exports = {
  apiCallDuration,
  apiCallErrors,
  register: client.register,
};