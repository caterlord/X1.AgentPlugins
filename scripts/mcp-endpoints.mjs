// Copilot uses its own OAuth registration and discovers tools on the base URL.
export const productionEndpoint = "https://mcp.posx1.ai/mcp";
export const stagingEndpoint = "https://x1hq-mcp-staging.azurewebsites.net/mcp";

// Portable installations ask the gateway for the read-only reporting challenge.
export const reportingConnection = (endpoint) => `${endpoint}?auth=required&profile=reports`;
