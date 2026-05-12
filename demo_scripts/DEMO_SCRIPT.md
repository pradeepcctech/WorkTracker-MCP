# CCTech WorkPulse MCP — Real-API Demo Script
# Walkthrough for the new Trello & GitHub integrations
# ═══════════════════════════════════════════════════════════════════════

## CONTEXT
Tool: Claude Desktop
MCP Server: cctech-workpulse (real GitHub & Trello APIs)
Audience: CCTech team
Time: ~10 minutes

---

## ── WOW MOMENT 1: Multi-Tool Board Visibility ────────────────────────
### What you're showing: Live Trello board status

**Type this in Claude Desktop:**
> "Get the status of my Trello board [BOARD_ID]"

**What Claude will do:**
- Calls getTrelloBoard(boardId: "[BOARD_ID]")
- Lists all lists (To Do, Doing, Done) and the cards within them.

**Your talking point:**
"Instead of switching context to Trello to see where we are, the LLM can now see the entire board live and help prioritize tasks."

---

## ── WOW MOMENT 2: Write-Enabled GitHub Workflow ──────────────────────
### What you're showing: Creating issues and PRs from chat

**Step 2a — Type this:**
> "I found a bug in the auth flow. Open a new issue in [OWNER]/[REPO] titled 'Auth session leak' explaining that tokens aren't cleared on logout."

**What Claude will do:**
- Calls createGithubIssue(owner: "[OWNER]", repo: "[REPO]", title: "Auth session leak", body: "...")
- Returns the new Issue URL.

**Step 2b — Type this:**
> "Now create a pull request to fix this from the 'fix-auth' branch to 'main' in the same repo."

**What Claude will do:**
- Calls createGithubPR(owner: "[OWNER]", repo: "[REPO]", title: "Fix auth session leak", head: "fix-auth", base: "main", body: "Fixes #[ISSUE_NUMBER]")
- Returns the new PR URL.

**Your talking point:**
"We've moved from read-only visibility to full actionability. We can now manage the entire lifecycle of a bug or feature without leaving the chat interface."

---

## ── WOW MOMENT 3: Integrated Trello & GitHub Tracking ────────────────
### What you're showing: Linking tools together

**Type this in Claude Desktop:**
> "Create a Trello card in list [LIST_ID] named 'Review PR [PR_NUMBER]' linked to the PR I just created."

**What Claude will do:**
- Calls createTrelloCard(listId: "[LIST_ID]", name: "Review PR [PR_NUMBER]", desc: "[PR_URL]")
- Returns the new Trello card URL.

**Your talking point:**
"This is the power of MCP. We've just orchestrated a cross-platform workflow—created an issue, opened a PR, and tracked it on Trello—all in about 30 seconds."

---

## BACKUP — if API calls fail
Check the `docs/SETUP_REAL_APIS.md` guide. Ensure `GITHUB_PAT`, `TRELLO_API_KEY`, and `TRELLO_API_TOKEN` are valid and the repository/board IDs are correct.

---

## DEMO ORDER CHEAT SHEET
1.  "Get the status of my Trello board [BOARD_ID]"
2.  "Open a new issue in [OWNER]/[REPO] titled..."
3.  "Create a pull request to fix this from branch 'fix-auth' to 'main'..."
4.  "Create a Trello card in list [LIST_ID] named 'Review PR [PR_NUMBER]'..."
