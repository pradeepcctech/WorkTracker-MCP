#!/usr/bin/env node

/**
 * CCTech WorkPulse MCP CLI
 * This is the entry point for the npm package.
 */

const { run } = require('../src/mcp-server');

// Execute the server
run().catch(error => {
  console.error("Fatal error during MCP server execution:");
  console.error(error);
  process.exit(1);
});
