/**
 * Discord domain — exports all Discord-related MCP tools.
 *
 * To add a new Discord tool:
 *  1. Create a new file in this folder (e.g. channels.ts).
 *  2. Export a ToolDefinition from it.
 *  3. Add it to the `discordTools` array below.
 *
 * @module tools/discord
 */
import { discordCreateForumPostTool } from './forum.js';
/** All Discord-domain MCP tools. Consumed by src/tools/index.ts. */
export const discordTools = [discordCreateForumPostTool];
//# sourceMappingURL=index.js.map