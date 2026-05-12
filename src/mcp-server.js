const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { CallToolRequestSchema, ListToolsRequestSchema } = require("@modelcontextprotocol/sdk/types.js");
const { getGithubPRs, createIssue, createPullRequest } = require("./adapters/github-adapter");
const { getBoardStatus, createCard } = require("./adapters/trello-adapter");
const { resetBreaker: resetGithubBreaker } = require("./clients/github-client");
const { resetBreaker: resetTrelloBreaker } = require("./clients/trello-client");
const logger = require("./utils/logger");

const server = new Server(
  {
    name: "cctech-workpulse-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "getGithubPRs",
        description: "Fetch open pull requests for a specific GitHub repository.",
        inputSchema: {
          type: "object",
          properties: {
            owner: { type: "string", description: "Repository owner (user or organization)" },
            repo: { type: "string", description: "Repository name" },
          },
          required: ["owner", "repo"],
        },
      },
      {
        name: "createGithubIssue",
        description: "Open a new issue on a target GitHub repository.",
        inputSchema: {
          type: "object",
          properties: {
            owner: { type: "string", description: "Repository owner" },
            repo: { type: "string", description: "Repository name" },
            title: { type: "string", description: "Issue title" },
            body: { type: "string", description: "Issue body content" },
          },
          required: ["owner", "repo", "title"],
        },
      },
      {
        name: "createGithubPR",
        description: "Create a new pull request on GitHub.",
        inputSchema: {
          type: "object",
          properties: {
            owner: { type: "string", description: "Repository owner" },
            repo: { type: "string", description: "Repository name" },
            title: { type: "string", description: "PR title" },
            head: { type: "string", description: "The name of the branch where your changes are implemented." },
            base: { type: "string", description: "The name of the branch you want the changes pulled into." },
            body: { type: "string", description: "PR body content" },
          },
          required: ["owner", "repo", "title", "head", "base"],
        },
      },
      {
        name: "getTrelloBoard",
        description: "Fetch all lists and cards on a specific Trello board.",
        inputSchema: {
          type: "object",
          properties: {
            boardId: { type: "string", description: "The ID of the Trello board." },
          },
          required: ["boardId"],
        },
      },
      {
        name: "createTrelloCard",
        description: "Create a new tracking card in a specific Trello list.",
        inputSchema: {
          type: "object",
          properties: {
            listId: { type: "string", description: "The ID of the Trello list." },
            name: { type: "string", description: "Card name" },
            desc: { type: "string", description: "Card description" },
          },
          required: ["listId", "name"],
        },
      },
      {
        name: "resetBreakers",
        description: "Manually reset the circuit breakers for GitHub and Trello if they are stuck in an 'open' state.",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "getGithubPRs":
        const prs = await getGithubPRs(args.owner, args.repo);
        return { content: [{ type: "text", text: JSON.stringify(prs, null, 2) }] };

      case "createGithubIssue":
        const issue = await createIssue(args.owner, args.repo, args.title, args.body);
        return { content: [{ type: "text", text: JSON.stringify(issue, null, 2) }] };

      case "createGithubPR":
        const pr = await createPullRequest(args.owner, args.repo, args.title, args.head, args.base, args.body);
        return { content: [{ type: "text", text: JSON.stringify(pr, null, 2) }] };

      case "getTrelloBoard":
        const board = await getBoardStatus(args.boardId);
        return { content: [{ type: "text", text: JSON.stringify(board, null, 2) }] };

      case "createTrelloCard":
        const card = await createCard(args.listId, args.name, args.desc);
        return { content: [{ type: "text", text: JSON.stringify(card, null, 2) }] };

      case "resetBreakers":
        resetGithubBreaker();
        resetTrelloBreaker();
        return { content: [{ type: "text", text: "Circuit breakers for GitHub and Trello have been manually reset." }] };

      default:
        throw new Error(`Tool not found: ${name}`);
    }
  } catch (error) {
    logger.error(`Tool execution failed: ${name}`, { error: error.message });
    return {
      content: [{ type: "text", text: `Error: ${error.message}` }],
      isError: true,
    };
  }
});

async function run() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info("MCP Server running on stdio");
}

module.exports = { run };

// Run the server if called directly
if (require.main === module) {
  run().catch(error => {
    console.error("Fatal error during MCP server execution:");
    console.error(error);
    process.exit(1);
  });
}
