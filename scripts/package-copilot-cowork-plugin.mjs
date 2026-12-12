import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = path.join(root, "plugins/x1-hq");
const chatAssets = path.join(root, "microsoft-365/copilot-chat/appPackage");
const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));
const publicMcp = await readJson(path.join(source, "mcp.json"));
const profiles = {
  staging: {
    id: "b3047028-51d1-4d33-b5cf-0c2852d2e092",
    name: "X1 HQ Cowork Staging",
    endpoint: "https://x1hq-mcp-staging.azurewebsites.net/mcp"
  },
  production: {
    id: "a0010b64-2670-49a7-a827-475924586ad8",
    name: "X1 HQ for Cowork",
    endpoint: publicMcp.mcpServers["x1-hq"].url
  }
};
const [target, ...extra] = process.argv.slice(2);
assert.ok(Object.hasOwn(profiles, target) && extra.length === 0,
  "Usage: X1_COWORK_OAUTH_REFERENCE_ID=<vault-reference> node scripts/package-copilot-cowork-plugin.mjs staging|production");
const { id, name, endpoint } = profiles[target];
const referenceId = process.env.X1_COWORK_OAUTH_REFERENCE_ID;
assert.ok(referenceId && referenceId.length <= 128 && /^[A-Za-z0-9_+\/-]+={0,2}$/.test(referenceId),
  "Supply a Microsoft OAuth registration reference for the selected environment.");

const { developer, icons, accentColor } = await readJson(path.join(chatAssets, "manifest.json"));
const skillsRoot = path.join(source, "skills");
const skills = (await readdir(skillsRoot, { withFileTypes: true }))
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
assert.ok(skills.length > 0 && skills.length <= 20);
const summary = "Run reports and manage menus, ordering, tables, and settings in X1 HQ.";
const manifest = {
  $schema: "https://developer.microsoft.com/json-schemas/teams/v1.29/MicrosoftTeams.schema.json",
  manifestVersion: "1.29",
  version: "1.0.2",
  id,
  developer,
  name: { short: name, full: name },
  description: {
    short: summary,
    full: "Sign in to X1 HQ to use five Cowork workflows for your authorized workspaces. Load a guide, review sales reports, or preview a menu change before approving it."
  },
  icons,
  accentColor,
  validDomains: [new URL(endpoint).hostname],
  agentSkills: skills.map(skill => ({ folder: `skills/${skill}` })),
  agentConnectors: [{
    id: "x1-hq",
    displayName: name,
    description: summary,
    toolSource: { remoteMcpServer: {
      mcpServerUrl: endpoint,
      authorization: { type: "OAuthPluginVault", referenceId }
    } }
  }]
};

const output = path.join(root, ".artifacts", "copilot-cowork");
await mkdir(output, { recursive: true });
const scratch = await mkdtemp(path.join(output, ".package-"));
const bindingHeading = /^## Connection binding\n\n[\s\S]*?(?=\n## )/m;
const binding = [
  "## Connection binding",
  "",
  `Use the **${name}** connector from this Cowork plugin at \`${endpoint}\`.`,
  "To list HQ workflow skills, call `get_hq_skill` with no arguments. To load a guide, pass a name returned by the catalog. Both reads can run before workspace selection.",
  "For an access-list request, call `list_hq_workspace_options` with `includeShops=false` and list the authorized workspaces without changing the active selection.",
  "For a report or business operation, establish the authorized scope first. Use `find_hq_tools` and the matching dispatcher on this connector when needed. Report missing tools or scope and ask the user to connect to X1 HQ if required.",
  ""
].join("\n");

try {
  for (const skill of skills) {
    const from = path.join(skillsRoot, skill);
    const to = path.join(scratch, "skills", skill);
    const skillText = await readFile(path.join(from, "SKILL.md"), "utf8");
    assert.match(skillText, bindingHeading, `Missing connection binding in ${skill}`);
    const references = await readdir(path.join(from, "references"), { withFileTypes: true });
    assert.ok(references.length <= 20, `${skill} exceeds Cowork's companion file limit`);
    await mkdir(path.join(to, "references"), { recursive: true });
    await writeFile(path.join(to, "SKILL.md"), skillText.replace(bindingHeading, binding));
    for (const file of references) {
      assert.ok(file.isFile() && /^[A-Za-z0-9_-][A-Za-z0-9_.-]*\.md$/.test(file.name),
        `Unsupported Cowork reference: ${skill}/${file.name}`);
      await copyFile(path.join(from, "references", file.name), path.join(to, "references", file.name));
    }
  }
  const iconFiles = [icons.color, icons.outline];
  await Promise.all(iconFiles.map(file => copyFile(path.join(chatAssets, file), path.join(scratch, file))));
  await writeFile(path.join(scratch, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  const archive = "cowork.zip";
  execFileSync("zip", ["-Xqr", archive, "manifest.json", ...iconFiles, "skills"], { cwd: scratch });
  const destination = path.join(output, `x1-hq-cowork-${target}-${manifest.version}.zip`);
  await rename(path.join(scratch, archive), destination);
  console.log(`Packaged ${name} with ${skills.length} shared skills at ${destination}`);
} finally {
  await rm(scratch, { recursive: true, force: true });
}
