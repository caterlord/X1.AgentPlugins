# Plugin package releases

`plugins/x1-hq` is the production package source. Both the public Git marketplace
and portable release archive distribute that directory. Package versions are
independent of the hosted gateway version; this procedure publishes no gateway
binary and changes no service settings or database.

## Prepare and validate

1. Start from current `origin/main` in a clean checkout or isolated worktree.
2. Update `plugins/x1-hq/plugin.json`, its changelog and affected installation
   guidance. Production versions use `MAJOR.MINOR.PATCH`.
3. Generate packages with:

   ```sh
   node scripts/package-portable-agent-plugin.mjs
   node scripts/package-development-agent-plugin.mjs
   ```

   The development version defaults to the production candidate version plus
   `-dev.1` (for example production `0.8.9` and dev `0.8.9-dev.1`). It is a
   prerelease of the same package baseline. The development generator copies the
   entire production package and verifies every file except explicit identity,
   endpoint and connection-documentation overlays. `BASELINE.json` records the
   production source digests; the runtime tools still come from the selected
   hosted gateway.
4. Regenerate root `SHA256SUMS` from sorted ordinary files under `plugins/x1-hq`
   and verify it with `shasum -a 256 -c SHA256SUMS`.
5. For packages using the reporting profile, release the gateway support first.
   Before distributing either package, run the matching check below against
   its deployed gateway. These checks use anonymous discovery only.

   ```sh
   node scripts/verify-reporting-consent.mjs development
   node scripts/verify-reporting-consent.mjs production
   ```

   Stop distribution for any target that fails. An older gateway returns HTTP
   400 for an unknown profile. The new gateway must return a 401 challenge for
   GET and MCP initialization with exactly `settings.read`, `reports.read`,
   `store_settings.read` and `menu.read`. The protected resource stays at
   the base `/mcp` URL. Keep Copilot Chat and Cowork on the base URLs with
   their existing registrations.
6. Verify the intended endpoint, OAuth sign-in, tool discovery, gateway status
   and a workspace read in a fresh supported client connection. Use the normal
   user identity and keep verification read-only. Confirm calls use the intended
   direct server rather than a separate app connector.
   In ChatGPT Desktop, use a clean profile with no same-name manual MCP server
   or previous sign-in. Install the package through **Plugins**. Confirm sign-in
   requests all four business reads and no write, preview or booking permissions.
   The issuer can offer `offline_access` for renewal. Check a sales summary,
   category and item results after workspace selection. A separate CLI login
   does not verify Desktop sign-in.
7. Review the final diff, publish a pull request, and wait for required checks
   before merging it into `main`.

## Publish production

Publishing requires the user's deployment instruction. After merging, ensure
the release tag targets the verified `main` commit. For version `0.8.9`:

```sh
tar -czf .artifacts/x1-hq-0.8.9.tar.gz -C .artifacts/agent-plugin x1-hq SHA256SUMS
shasum -a 256 .artifacts/x1-hq-0.8.9.tar.gz
gh release create v0.8.9 .artifacts/x1-hq-0.8.9.tar.gz \
  --repo caterlord/X1.AgentPlugins --target VERIFIED_MAIN_COMMIT \
  --title 'X1 HQ 0.8.9 — Direct MCP connection recovery' \
  --notes-file RELEASE_NOTES_FILE
```

Inspect the published tag, asset digest and marketplace `main` commit. Refresh
the local marketplace and install the release to verify the distributed package:

```sh
codex plugin marketplace upgrade x1-plugins
codex plugin add x1-hq@x1-plugins
```

Start a fresh task to load the new skills and tools. Renew the MCP login when
OAuth metadata or credentials still refer to a previous domain. Follow the
README's explicit MCP registration recovery only when direct tools are missing.
This is a client recovery option, not a declaration that every client needs it.

## Install the local development package

Generate `.artifacts/agent-plugin-dev/x1-hq-dev` from the verified release source.
Replace the configured personal development package directory with that complete
generated tree after backing up the previous local package. Preserve its
`x1-hq-dev` identity, staging URL and reporting query. In the personal
marketplace, keep `policy.authentication` set to `ON_INSTALL` and the source
pointing to the complete development package. Refresh the marketplace in
Desktop, then install **X1 HQ Dev** from **Plugins → Personal**. The development
connection has its own sign-in, even if production is already connected.

The public marketplace continues to distribute only `x1-hq`. Do not publish the
development package as a production asset or change its endpoint to production.

## Rollback

Keep the previous tag and release assets. A client can pin the previous release
using `codex plugin marketplace add caterlord/X1.AgentPlugins --ref v0.8.8` in a
separate configured marketplace, then install from that source and start a new
task. To roll back the default tracked marketplace, publish a reviewed revert
on `main` with a new patch version. Do not rewrite an existing release tag or
replace its archive silently. If a gateway rollback would remove the reporting
profile, roll back the affected packages first. Keep the profile available
for installed versions until those clients have migrated.

## Microsoft 365 Copilot Chat and Cowork

A request to update or publish X1 HQ for Microsoft 365 Copilot covers two independently versioned apps. Use the approved audience for each. Preserve each app's existing ID and OAuth registration when updating it.

| Target | Build and validate | Verify publication |
| --- | --- | --- |
| Copilot Chat | Build the production full declarative agent using the [Chat project instructions](../microsoft-365/copilot-chat/README.md). Validate the resulting ZIP with `atk validate --package-file`. | Update the existing Developer Portal app. For a personal release, install the validated ZIP with `atk install --file-path <zip> --scope Personal` and record the returned IDs. |
| Copilot Cowork | Build the [Cowork plugin](../microsoft-365/cowork/README.md) with the production Cowork registration reference. Validate its ZIP separately. Inspect `agentSkills`, the packaged skill files, and the production `agentConnectors` MCP URL. | Install the validated Cowork ZIP with the same personal-install command for a personal release. Use the registry for an approved organizational release. Record Cowork's own installation or registry result. |

For each ZIP, check that the version advances from the last published version, all five HQ skills are present, and the connector uses the intended environment. When reporting a release, give the version, audience, and receipt for each app. Record any pending installation, distribution or signed-in verification against its own target.
