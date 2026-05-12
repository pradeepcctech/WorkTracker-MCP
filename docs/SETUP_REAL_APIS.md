# Setup Guide: Real Trello & GitHub APIs

This guide helps you set up the environment for the `cctech-workpulse-mcp` server using real Trello and GitHub APIs.

## 1. GitHub Configuration

### Create a Personal Access Token (PAT)
1. Go to [GitHub Settings > Developer settings > Personal access tokens > Fine-grained tokens](https://github.com/settings/tokens?type=beta).
2. Click **Generate new token**.
3. Name it (e.g., `WorkPulse MCP`).
4. Select the repositories you want to work with (or all).
5. **Permissions**:
   - `Issues`: Read and Write
   - `Pull requests`: Read and Write
   - `Contents`: Read (to see branches/commits)
   - `Metadata`: Read-only (mandatory)
6. Copy the token and save it as `GITHUB_PAT` in your `.env` file.

### Testing GitHub
Create a dummy repository (e.g., `test-workpulse`) to test creating issues and pull requests without affecting your main projects.

---

## 2. Trello Configuration

### Get API Key and Token
1. Go to the [Trello Power-Up Admin Dashboard](https://trello.com/app-key).
2. Copy your **API Key**. Save it as `TRELLO_API_KEY` in your `.env` file.
3. Click the **Token** link on the same page to generate a manual token.
4. Authorize the app and copy the resulting **API Token**. Save it as `TRELLO_API_TOKEN` in your `.env` file.

### Find Board and List IDs
1. Open a Trello board in your browser.
2. Add `.json` to the end of the URL (e.g., `https://trello.com/b/ABC123xyz/my-board.json`).
3. Search for `"id":` to find the Board ID (usually the first one).
4. Search for `"lists":` to find the IDs of the lists on that board.

---

## 3. Environment File (.env)

Ensure your `.env` looks like this:

```env
GITHUB_PAT=github_pat_...
TRELLO_API_KEY=...
TRELLO_API_TOKEN=...

LOG_LEVEL=info
NODE_ENV=development
MAX_RETRIES=3
TIMEOUT_MS=10000
```

---

## 4. Verification

Run the integration tests to confirm your credentials are working:

```bash
npm run test:integration
```
