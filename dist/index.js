/**
 * MCP Server entry point.
 *
 * Startup sequence:
 *  1. Validate all required environment variables (fail fast on missing ones).
 *  2. Create the MCP Server with tool+list capabilities.
 *  3. Register list-tools and call-tool request handlers.
 *  4. Connect a stdio transport and start serving.
 *
 * @module index
 */
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, } from '@modelcontextprotocol/sdk/types.js';
import { validateConfig } from './core/config.js';
import { allTools } from './tools/index.js';
const SERVER_NAME = 'jachy-mcp-server';
const SERVER_VERSION = '1.0.0';
/** Main entry point — starts the MCP server over stdio. */
async function main() {
    // ── 1. Validate configuration ────────────────────────────────────────────
    try {
        validateConfig();
    }
    catch (err) {
        console.error(err instanceof Error ? err.message : String(err));
        process.exit(1);
    }
    // ── 2. Create server ─────────────────────────────────────────────────────
    const server = new Server({ name: SERVER_NAME, version: SERVER_VERSION }, { capabilities: { tools: {} } });
    // ── 3. Register handlers ─────────────────────────────────────────────────
    /** Returns the list of all registered tools to the client. */
    server.setRequestHandler(ListToolsRequestSchema, async () => ({
        tools: allTools.map(({ name, description, inputSchema }) => ({
            name,
            description,
            inputSchema,
        })),
    }));
    /** Dispatches a tool call to the matching handler. */
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name, arguments: args } = request.params;
        const tool = allTools.find((t) => t.name === name);
        if (tool === undefined) {
            return {
                content: [{ type: 'text', text: `Unknown tool: ${name}` }],
                isError: true,
            };
        }
        try {
            const result = await tool.handler(args ?? {});
            return { content: [{ type: 'text', text: result }] };
        }
        catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            return {
                content: [{ type: 'text', text: `Error: ${message}` }],
                isError: true,
            };
        }
    });
    // ── 4. Connect transport ─────────────────────────────────────────────────
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error(`[${SERVER_NAME}] v${SERVER_VERSION} started — ${allTools.length} tool(s) registered`);
}
main().catch((err) => {
    console.error('[fatal]', err);
    process.exit(1);
});
//# sourceMappingURL=index.js.map