# X1 HQ for Copilot Cowork

Cowork discovers this package's five shared X1 HQ skills and X1 HQ MCP connector from the Microsoft 365 app manifest. The connector uses dynamic tool discovery and each user's delegated X1 HQ authorization. The Cowork package has its own app ID so it can be tested and deployed independently of the existing Copilot Chat agent.

From the repository root, set `X1_COWORK_OAUTH_REFERENCE_ID` to the Microsoft Enterprise Token Store registration reference for the target gateway. It must allow this app in the Everyware tenant. Keep the reference in local configuration. Never put an OAuth client secret or access token in the package.

```sh
node scripts/package-copilot-cowork-plugin.mjs staging
node scripts/package-copilot-cowork-plugin.mjs production
```

Use the corresponding OAuth reference for each command. ZIPs are written to `.artifacts/copilot-cowork/`.

Validate the staging ZIP in **Cowork → Customize → Add → Upload**, then select **Only you** in the sharing dialog. Verify that the plugin appears under **Added**, sign in with a test X1 account, list authorized workspaces, and retrieve a scoped report. Verify preview and approval behavior in an approved test workspace before relying on it for operational changes.

For a personal release, run `atk validate --package-file <zip>` and then `atk install --file-path <zip> --scope Personal` using the validated production ZIP. In Cowork, enable **X1 HQ for Cowork**, sign in to X1 HQ, and ask “List the five HQ skills and load the menu operations guide.”

For a tenant rollout, an administrator can upload the production ZIP under **Agents → Tools → Registry** in the Microsoft 365 admin center. Deploy it to the intended users or groups. Admin-deployed plugins appear under **Added** for licensed users. Each user signs in or consents to X1 HQ using their own account.

[Build plugins for Copilot Cowork](https://learn.microsoft.com/en-us/copilot/cowork/cowork-plugin-development) · [Manage plugins for Copilot Cowork](https://learn.microsoft.com/en-us/copilot/cowork/cowork-manage-plugins)
