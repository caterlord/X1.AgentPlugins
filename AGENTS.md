# Agent plugin maintenance

This repository owns the public X1 HQ plugin package and Git marketplace.
The runtime gateway is released separately; a package release does not authorize
server configuration, database changes, or business writes.

- Preserve unrelated local changes and prepare releases from current `origin/main`.
- Keep production identity `x1-hq` and its `https://mcp.posx1.ai/mcp` resource.
  Both portable packages use `?auth=required&profile=reports` for sign-in.
  Verify the matching live challenge with `scripts/verify-reporting-consent.mjs`
  before distributing either package. Keep Copilot's own connection settings.
- Bind skill calls to the packaged direct MCP server. A separately registered app
  connector must not substitute for that connection.
- Generate development packages from the current production package with
  `scripts/package-development-agent-plugin.mjs`; retain `x1-hq-dev` and staging.
  Do not continue an independently copied, older skill tree.
- Follow [docs/RELEASING.md](docs/RELEASING.md) for checks, publication and rollback.
- Never publish credentials, customer data, workspace identifiers or private logs.

- A Microsoft 365 Copilot release covers **Copilot Chat and Copilot Cowork**.
  Follow the [two-package release checklist](docs/RELEASING.md#microsoft-365-copilot-chat-and-cowork)
  and record the version, validation and publication result for each target.
