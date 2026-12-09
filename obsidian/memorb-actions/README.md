# memOrb Actions

Start the OrbTrack triage and Dream Studio workflows from the memOrb Headquarters dashboard. Each button opens an interactive Codex CLI session in macOS Terminal, using the open vault as its working directory.

## Requirements and installation

1. Use desktop Obsidian on macOS and install the [memOrb workbench](https://github.com/iamjosuho/memOrb/tree/main/obsidian) in a vault that contains `memorbs/`.
2. Install Codex CLI and configure an available model account, then confirm that `codex` runs in Terminal. The standard OpenAI provider requires a ChatGPT sign-in or API credentials. Provider usage can incur charges. [Codex authentication](https://learn.chatgpt.com/docs/auth?surface=cli)
3. Copy `main.js` and `manifest.json` to `.obsidian/plugins/memorb-actions/` in the vault and enable memOrb Actions in Community plugins. If the memOrb skills are unavailable in Codex, set **memOrb 專案路徑** to the absolute path of a local memOrb checkout.
4. Open Headquarters in Reading view and select **一鍵分類 OrbTrack** or **開啟夢工廠**. The Codex session displays progress and any approval prompts.

## Data and local access

The launcher runs only when one of the Headquarters buttons is clicked. It checks for `memorbs/` and, when configured, checks for the workflow files in the supplied memOrb checkout outside the vault. It creates a temporary launcher outside the vault that deletes itself as Terminal starts the session.

The extension makes no direct network requests and collects no telemetry. Codex handles its own authentication and model requests. When configured with a remote model, the prompt and task context, including relevant vault content, may be sent to that provider under your account settings. The session uses Codex workspace-write mode, so it can change files in the active workspace. Dream Studio requests approval before applying its proposals. [Codex permissions and data handling](https://learn.chatgpt.com/docs/agent-approvals-security)

MIT licensed under the [memOrb project license](https://github.com/iamjosuho/memOrb/blob/main/LICENSE).
