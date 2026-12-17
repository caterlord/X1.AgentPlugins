# X1 HQ installation guide

Official vendor-neutral X1 agent plugins for operating and reporting on X1 HQ.
The complete package uses Agent Plugins 1.0.0, shared Agent Skills, and a direct
MCP connection to X1. It is not exclusive to any AI provider. Installation
depends on which package formats and connection methods your client supports.

## Connect from your AI client

| Client capability | Installation path | What is loaded |
| --- | --- | --- |
| Agent Plugins 1.0.0 package loading | Load [`plugins/x1-hq`](https://github.com/caterlord/X1.AgentPlugins/tree/main/plugins/x1-hq), or the portable artifact from a published release | Plugin metadata, shared skills, and MCP configuration |
| Compatible Git marketplace import | Add this repository and select **X1 HQ** | The same complete package, subject to the client's importer support |
| Remote MCP with Streamable HTTP and OAuth | Add `https://mcp.posx1.ai/mcp` as an MCP connection and complete X1 sign-in | Live gateway tools; bundled skills are not automatically installed |

For a full plugin installation, the client must load the package's `plugin.json`,
`mcp.json`, and `skills/`. A successful MCP connection alone does not demonstrate
that the client loaded the plugin's workflow instructions. If your client also
supports Agent Skills separately, use the skills from this same package through
its documented skill-loading mechanism.

For Grok Bot, see the [installation routes below](#grok-bot). A marketplace
import limitation does not mean X1 is Codex/ChatGPT-only. Clients that support
only remote MCP can connect to the endpoint above, but should describe that as
an **X1 HQ MCP connection** unless the shared skills also loaded.

## Gemini custom connector

Open [Gemini Connectors](https://gemini.google.com/customize/connectors) in a desktop browser with custom apps enabled for your Google account.

1. Select **+ Custom** and enter `https://mcp.posx1.ai/gemini/mcp` in **MCP Server URL**.
2. Leave **Client ID** and **Client secret** blank under **Additional settings**. Select **Next**.
3. Review Google's consent screens, then select **Continue to X1 sign-in**. Sign in with your X1 HQ account and review the permissions.
4. In a new chat, select the connector with `@` and ask “List the five X1 HQ workflow skills and load the menu operations guide.”
5. To check a menu proposal, name your shop, item and proposed change. Ask for the preview ID. This connection can read menus and create previews. Apply live changes through your usual authorized HQ workflow.

If account linking returns to the URL form, check that the URL ends in `/gemini/mcp`. Other MCP clients use the direct `/mcp` connection. If custom apps are unavailable, check [Google's account requirements](https://support.google.com/gemini/answer/17209137).

## Retrieve skills through MCP

Ask the assistant to call `get_hq_skill` with no arguments to see the live catalog. It can call the tool again with a returned skill name to read that playbook, and with a listed reference to read more. Skill retrieval does not require selecting a shop.

## Client-specific installation examples

These instructions use the same Agent Plugins 1.0.0 package across clients.
Platform documentation was checked on 2026-09-18; this is installation guidance,
not a claim that X1 has completed live OAuth and workflow certification in every
client. Use a current client version with Agent Plugins support enabled.

- [VS Code / GitHub Copilot](#vs-code--github-copilot)
- [GitHub Copilot CLI](#github-copilot-cli)
- [Cursor](#cursor)
- [Kiro](#kiro)
- [Grok Build CLI](#grok-build-cli)
- [Grok Bot](#grok-bot)
- [ChatGPT desktop](#chatgpt-desktop)
- [Codex](#codex)

For the local-folder methods below, first clone the repository:

```sh
git clone https://github.com/caterlord/X1.AgentPlugins.git
```

The package directory is `X1.AgentPlugins/plugins/x1-hq`, containing
`plugin.json`, `mcp.json`, and `skills/`. Select this directory when a client
asks for a plugin folder. Alternatively, extract a published portable release
artifact and select the directory containing those same files.

### VS Code / GitHub Copilot

1. Clone the repository as shown above.
2. Open **Preferences: Open User Settings (JSON)** from the Command Palette.
3. Merge these settings, replacing the example path with the absolute path to
   your cloned plugin directory:

```json
{
  "chat.plugins.enabled": true,
  "chat.pluginLocations": {
    "/absolute/path/X1.AgentPlugins/plugins/x1-hq": true
  }
}
```

4. Run **Chat: Open Customizations**, then open **Plugins** and verify X1 HQ
   is enabled. Complete X1 MCP sign-in when prompted.

VS Code also discovers plugins installed through Copilot CLI, so the CLI method
below is another installation route. See [VS Code's plugin documentation](https://code.visualstudio.com/docs/agent-customization/agent-plugins).

### GitHub Copilot CLI

Install the package directly from its GitHub subdirectory:

```sh
copilot plugin install caterlord/X1.AgentPlugins:plugins/x1-hq
copilot plugin list
```

Start a new interactive session, check `/skills list`, and complete X1 MCP
OAuth sign-in when prompted. For a local checkout instead, run
`copilot plugin install ./X1.AgentPlugins/plugins/x1-hq` from the directory
containing the clone. See [Copilot CLI's plugin reference](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-plugin-reference).

### Cursor

Use Cursor's documented local-plugin loading path for this package:

1. Clone the repository as shown above.
2. Copy the complete `plugins/x1-hq` directory from the clone to
   `~/.cursor/plugins/local/x1-hq`. The resulting manifest must be at
   `~/.cursor/plugins/local/x1-hq/plugin.json`.
3. Run **Developer: Reload Window**, or restart Cursor.
4. Open **Customize** and verify the X1 HQ skills and MCP server appear, then
   complete X1 sign-in.

Local plugin imports must be allowed by your organization's settings. If a
marketplace version of X1 HQ is already installed, Cursor gives that installation
precedence over the local copy. This local method does not require an X1 listing
in Cursor's public marketplace. See [Cursor's plugin documentation](https://prod.cursor.com/docs/plugins#test-plugins-locally).

### Kiro

Kiro installs Agent Plugins as powers:

1. Clone the repository as shown above.
2. Open **Powers** → **Add Custom Power**.
3. Choose **Import power from a folder**.
4. Select `X1.AgentPlugins/plugins/x1-hq` and click **Install**.
5. Verify the power is installed and complete X1 MCP sign-in when prompted.

Use the package folder rather than the marketplace root. See
[Kiro's power installation documentation](https://kiro.dev/docs/powers/installation/).

### Grok Build CLI

Grok Build supports direct GitHub subdirectory installation. After reviewing
the X1 package, install it with:

```sh
grok plugin install 'caterlord/X1.AgentPlugins#plugins/x1-hq' --trust
grok plugin details x1-hq
```

For a local clone instead:

```sh
grok plugin validate ./X1.AgentPlugins/plugins/x1-hq
grok plugin install ./X1.AgentPlugins/plugins/x1-hq --trust
```

Start a new Grok Build session, then check `/skills` and `/mcps`. Confirm the
X1 skills and the connection to `https://mcp.posx1.ai/mcp` are present, complete
OAuth, and request a read-only workspace lookup. `--trust` enables the plugin's
components; omitting it displays the source for review without completing the
installation. Update an installed package with `grok plugin update x1-hq`.

On 2026-09-18, the locally installed Grok CLI accepted X1 HQ 0.8.1 with
`grok plugin validate` and reported its skills directory. This validates
manifest parsing and skill-directory discovery only. Grok's published guide
documents `.mcp.json`, while X1's standard package uses `mcp.json`; MCP discovery
and OAuth must still be checked before claiming full compatibility. Installing
in Grok Build does not establish installation in the separate Grok Bot app.

Sources: [Grok Build plugin guide](https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/09-plugins.md)
and [official skills and plugins documentation](https://docs.x.ai/build/features/skills-plugins-marketplaces).

### Grok Bot

Grok Bot has plugin and saved-skill installation paths. Grok Bot and Grok Build
CLI are different clients; `grok plugin install` instructions for the CLI do not
establish how to install in the desktop Bot app.

**Catalog installation:** Open **Plugins** (or **Marketplace** in versions using
that sidebar label), search for the service, add it, complete browser
authorization, and confirm it appears under **Installed**. Follow this route
for X1 HQ only if it is listed in your available catalog; this repository does
not claim an approved public Grok Bot listing. See the
[official Grok Bot connection guide](https://prod.cursor.com/help/grok-bot/connect-plugins).

**Repository import through a Cursor team marketplace:** The
[OrgX plugin author's installation guide](https://github.com/useorgx/orgx-grokbot-plugin)
documents **Cursor Dashboard → Plugins → Import from Repo** for Grok Bot.
Where that option is available to your team, import
`https://github.com/caterlord/X1.AgentPlugins`, select **X1 HQ** if discovered,
then install and authenticate from Grok Bot. X1's package is under
`plugins/x1-hq`. This route is reported by another plugin author whose package
uses Cursor-specific manifests; acceptance of X1's Agent Plugins 1.0.0 package
by that importer still needs live verification. If import fails, record the
error rather than claiming the package installed.

**Connection plus saved workflows:** If repository import is unavailable, ask
Grok Bot to connect the MCP server and save the shared workflows as skills. A
suggested setup prompt is:

> Set up X1 HQ from https://github.com/caterlord/X1.AgentPlugins. The complete
> Agent Plugins package is in plugins/x1-hq. Try your supported full-plugin
> installation route first. If that is unavailable, connect
> https://mcp.posx1.ai/mcp?auth=required through MCP OAuth, read the five SKILL.md files and
> their referenced resources under plugins/x1-hq/skills, and save those workflows
> using your supported skill mechanism. Preserve their approval and workspace
> rules. Report which skills and connection actually loaded, and any resources
> you could not retain. Verify with a read-only workspace lookup.

The official [Grok Bot workflow guide](https://prod.cursor.com/docs/grok-bot/work)
documents asking a Bot to save a skill, selecting it with `/`, and enabling
missing private skills under **Settings → Plugins → Yours**. Check the saved
X1 workflows there. This is a guided adaptation using Grok's saved skills, not
proof of native package import or automatic preservation of referenced files.
**OAuth connection recovery:** Use `https://mcp.posx1.ai/mcp?auth=required`
for Grok Bot. This asks X1 to challenge during connection so Grok can discover
and start OAuth. If an existing connection reports `no_auth_link`, update that
connection to this URL, then open **Your plugins → X1 HQ → Authenticate**.
Complete browser sign-in and verify the connection with `get_mcp_gateway_status`.
An **Added** card alone does not verify authentication. Do not add static tokens.

On 2026-09-18, the equivalent staging connection completed browser OAuth,
discovered 87 tools, and successfully called `get_mcp_gateway_status` in Grok Bot.
The same gateway fix is deployed to production. Full package import and business
workflow certification remain separate checks. Other clients can retain the
default `/mcp` URL; both routes use the same account authorization and scopes.

### ChatGPT desktop

1. Add `https://github.com/caterlord/X1.AgentPlugins` as a self-hosted marketplace
   if your organization has not already added it. In **Plugins**, install
   **X1 HQ** from **X1 Plugins**.
2. Sign in to X1 when prompted. Review the four read permissions for workspace
   selection, sales reports, shop settings (including currency), and menus
   (including items and categories). Your client may also ask to renew the
   connection. Preview, write and reservation access require separate consent.
3. Start a new chat, select **X1 HQ** and ask for today's sales at your shop.
   Your HQ role and access to the shop still apply. No terminal setup is needed.

**Upgrading an existing connection.** Update the plugin and complete the new
X1 sign-in in Desktop. If you still see `insufficient_scope`, check the direct
`x1-hq` entry in **Settings → MCP servers**. Use **Authenticate** if offered.
An older, manually added server with the same name can take precedence. Check
with its owner before changing it. The packaged connection uses
`https://mcp.posx1.ai/mcp?auth=required&profile=reports`. Once signed in,
select **Restart** if shown or start a new chat. Restarting alone cannot add
permissions. [Desktop MCP settings](https://learn.chatgpt.com/docs/extend/mcp?surface=app)
describe these controls.

OpenAI currently marks imported plugins that declare MCP servers as
[desktop-only](https://learn.chatgpt.com/docs/enterprise/plugin-management#desktop-only-plugins),
even when the server uses HTTPS. This package does not provide ChatGPT web support.

### Codex

Add this GitHub repository as a marketplace:

```sh
codex plugin marketplace add caterlord/X1.AgentPlugins
```

Open the Plugins directory, choose **X1 Plugins**, and install **X1 HQ**. When
prompted, connect your X1 HQ account. Start a new Codex task after installation
so the task loads the installed plugin version and its current tools. The
plugin automatically uses a uniquely resolved workspace hierarchy and asks
only when more than one matching scope remains.

For a reproducible installation, add `--ref <published-release-tag>` to the
marketplace command. Releases through `v0.8.0` use the previous app-dependent
package; choose a published release containing the portable installation fix.

### Recover after a domain change or missing tools

If an existing Codex installation still tries to sign in through `x1.tech`,
refresh the marketplace and installed package, then renew the direct MCP login:

```sh
codex plugin marketplace upgrade x1-plugins
codex plugin add x1-hq@x1-plugins
codex mcp login x1-hq
```

Complete browser sign-in and start a new task. Reinstalling package files alone
does not establish that a saved OAuth connection has been renewed.

If the direct server is authenticated but its tools are absent from the task,
register the same production endpoint explicitly in Codex:

```sh
codex mcp add x1-hq --url 'https://mcp.posx1.ai/mcp?auth=required&profile=reports'
```

Complete sign-in if prompted and start a new task. Verify the direct `x1-hq`
server's gateway status and workspace discovery. The separate X1 HQ Agent app
connector has its own connection; its error does not diagnose this direct MCP
server. Do not substitute a staging endpoint or static bearer token.

The explicit-registration recovery was verified in Codex with an equivalent
staging connection. Verify it against the production endpoint in your client;
other clients should use their documented MCP connection controls.

### Verify the complete installation

In a new session, confirm the client loaded X1 HQ's skills (for example,
`operate-x1-hq` and `analyze-x1-hq-reports`) and the `x1-hq` MCP connection.
Complete browser sign-in, then ask: **“Show the X1 HQ workspace I can access.”**
The assistant should use `bootstrap_hq_workspace` to resolve your authorized
scope. If tools are available but the skills are absent, revisit the plugin
installation; adding the MCP URL alone loads only the connection.

