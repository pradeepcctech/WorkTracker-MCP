const pino = require('pino');

const isProduction = process.env.NODE_ENV === 'production';

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  redact: {
    paths: [
      '*.authorization',
      '*.token',
      '*.key',
      'TRELLO_API_TOKEN',
      'TRELLO_API_KEY',
      'GITHUB_PAT',
      'arguments.token',
      'arguments.key'
    ],
    censor: '[REDACTED]'
  },
  transport: isProduction ? undefined : {
    target: 'pino-pretty',
    options: {
      colorize: true,
      singleLine: false,
      destination: 2, // Explicitly send pretty logs to stderr
    },
  },
}, pino.destination(2)); // Redirect all logs to stderr (fd 2)

module.exports = logger;