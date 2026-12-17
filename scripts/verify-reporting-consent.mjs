// Release gate for the generated packages. Public discovery only, no user token.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { productionEndpoint, reportingConnection, stagingEndpoint } from "./mcp-endpoints.mjs";

const targets = {
  production: ["agent-plugin", "x1-hq", productionEndpoint],
  development: ["agent-plugin-dev", "x1-hq-dev", stagingEndpoint]
};
const [target, ...extra] = process.argv.slice(2);
assert.ok(Object.hasOwn(targets, target) && extra.length === 0,
  "Usage: node scripts/verify-reporting-consent.mjs production|development");
const [artifact, name, endpoint] = targets[target];
const file = new URL(`../.artifacts/${artifact}/${name}/mcp.json`, import.meta.url);
const { mcpServers } = JSON.parse(await readFile(file, "utf8"));
assert.deepEqual(mcpServers, {
  [name]: { type: "streamable-http", url: reportingConnection(endpoint) }
});
const expected = ["settings.read", "reports.read", "store_settings.read", "menu.read"].sort();
const metadata = new URL("/.well-known/oauth-protected-resource/mcp", endpoint).href;
const request = (url, options) => fetch(url, {
  redirect: "error", signal: AbortSignal.timeout(15000), ...options
});

for (const method of ["GET", "POST"]) {
  const response = await request(mcpServers[name].url, method === "POST" ? {
    method,
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({
      jsonrpc: "2.0", id: 1, method: "initialize",
      params: { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "x1-release-check", version: "1" } }
    })
  } : { method });
  await response.body?.cancel();
  assert.equal(response.status, 401, `${name} ${method} must request sign-in before discovery`);
  const challenge = response.headers.get("www-authenticate") ?? "";
  assert.match(challenge, /^Bearer /i);
  assert.equal(challenge.match(/\bresource_metadata="([^"]+)"/i)?.[1], metadata);
  assert.deepEqual(challenge.match(/\bscope="([^"]+)"/i)?.[1].split(/\s+/).sort(), expected,
    `${name} ${method} must request only the four reporting reads`);
}

const response = await request(metadata);
assert.equal(response.status, 200);
const resource = await response.json();
assert.equal(resource.resource, endpoint);
assert.ok(resource.authorization_servers?.length, "Missing OAuth issuer");
for (const scope of expected) assert.ok(resource.scopes_supported?.includes(scope), `Missing ${scope}`);
console.log(`${name} challenges GET and initialize with the four reporting reads and the canonical resource.`);
