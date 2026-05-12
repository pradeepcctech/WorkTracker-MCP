const { register } = require('../utils/metrics');

async function getMetrics(req, res) {
  res.set('Content-Type', register.contentType);
  res.send(await register.metrics());
}

module.exports = { getMetrics };