# CCTech WorkPulse MCP
### Productivity MCP Server for CCTech – Computational Cloud Technologies, Pune

---

## What is this?

WorkPulse is a Model Context Protocol (MCP) server that gives every CCTech employee 
an AI assistant with instant access to GitHub PR status and Trello board tracking — 
eliminating the biggest daily time-waster: manually tracking what's 
happening, what's blocked, and what needs attention.

This version connects directly to GitHub and Trello APIs to provide real-time status.

---

## Setup (3 minutes)

### Requirements
- Node.js 18+ (check with `node --version`)
- Claude Desktop (free tier) — https://claude.ai/download

### Step 1 — Configure Claude Desktop
Open or create the Claude Desktop config file:
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
- **Mac:** `~/Library/Application Support/Claude/claude_desktop_config.json`

Paste this configuration:
```json
{
  "mcpServers": {
    "cctech-workpulse": {
      "command": "npx",
      "args": [
        "-y",
        "@pradeepmisal/cctech-workpulse-mcp"
      ],
      "env": {
        "GITHUB_PAT": "your_github_pat",
        "TRELLO_API_KEY": "your_trello_key",
        "TRELLO_API_TOKEN": "your_trello_token"
      }
    }
  }
}
```

### Step 2 — Restart Claude Desktop
Quit completely and reopen. Look for the hammer 🔨 icon — click it to see 
"cctech-workpulse" listed with the available tools.


---

## Available Tools (5 total)

| Tool | What it does |
|------|-------------|
| `getGithubPRs` | Fetch open pull requests for a specific GitHub repository. |
| `createGithubIssue` | Open a new issue on a target GitHub repository. |
| `createGithubPR` | Create a new pull request on GitHub. |
| `getTrelloBoard` | Fetch all lists and cards on a specific Trello board. |
| `createTrelloCard` | Create a new tracking card in a specific Trello list. |

---

## Project Structure

```
cctech-workpulse-mcp/
├── src/
│   ├── mcp-server.js            ← Main MCP server
│   ├── adapters/                ← API adapters (GitHub, Trello)
│   ├── clients/                 ← API clients
│   └── utils/                   ← Utilities (logging, metrics, etc.)
├── docs/                        ← Documentation
├── .env.example                 ← Environment template
└── README.md                    ← This file
```

---

## Demo Prompts (copy-paste ready)

```
"Show me the open PRs for the repository 'owner/repo'"

"Create a new issue in 'owner/repo' with title 'Bug: Auth failing' and body 'Details...'"

"Show me the status of Trello board 'board_id'"

"Create a new Trello card in list 'list_id' named 'Update documentation'"
```

---

Built for CCTech – Computational Cloud Technologies, Pune  
Powered by Claude MCP (Model Context Protocol) — Anthropic
