/**
 * discord_create_forum_post — MCP tool for creating Discord Forum posts.
 *
 * Uses the Discord REST API (v10) to open a new thread inside a Forum channel.
 *
 * @module tools/discord/forum
 */
import { type ToolDefinition } from '../../types/index.js';
/**
 * MCP tool definition for creating Discord Forum posts.
 *
 * @example
 * // Input
 * {
 *   "channel_id": "1234567890",
 *   "title": "Weekly Update",
 *   "content": "Here is this week's summary...",
 *   "tag_ids": ["9876543210"]
 * }
 * // Output
 * "Forum post created successfully.\nTitle: Weekly Update\nURL: https://discord.com/channels/..."
 */
export declare const discordCreateForumPostTool: ToolDefinition;
//# sourceMappingURL=forum.d.ts.map