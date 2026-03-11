/**
 * discord_create_forum_post — MCP tool for creating Discord Forum posts.
 *
 * Uses the Discord REST API (v10) to open a new thread inside a Forum channel.
 *
 * @module tools/discord/forum
 */
import { z } from 'zod';
import { createForumThread } from './helpers.js';
/** Zod schema for runtime input validation. */
const CreateForumPostSchema = z.object({
    channel_id: z
        .string()
        .min(1, 'channel_id must not be empty')
        .describe('Discord Forum channel ID'),
    title: z
        .string()
        .min(1, 'title must not be empty')
        .max(100, 'title must be at most 100 characters')
        .describe('Thread title (post subject)'),
    content: z
        .string()
        .min(1, 'content must not be empty')
        .max(2000, 'content must be at most 2000 characters')
        .describe('Post body (supports Discord markdown)'),
    tag_ids: z
        .array(z.string())
        .optional()
        .describe('Optional array of Forum tag snowflake IDs to apply'),
});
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
export const discordCreateForumPostTool = {
    name: 'discord_create_forum_post',
    description: `Creates a new post (thread) inside a Discord Forum channel.

Parameters:
- channel_id  (string, required) : Snowflake ID of the Forum channel.
                                    Right-click the channel in Discord → Copy Channel ID.
- title       (string, required) : Post subject line. Max 100 characters.
- content     (string, required) : Body of the first message. Max 2000 characters.
                                    Supports Discord markdown (bold, italic, code blocks, etc.)
- tag_ids     (string[], optional): Array of Forum tag snowflake IDs to label the post.

Returns:
  A confirmation string with the post title and a direct URL, e.g.:
  "Forum post created successfully.\\nTitle: My Post\\nURL: https://discord.com/channels/GUILD/THREAD"

Errors:
- "Invalid input …"        — Input failed validation (wrong types, values out of range).
- HTTP 401 Unauthorized    — DISCORD_BOT_TOKEN is missing or invalid.
- HTTP 403 Forbidden       — The bot does not have permission to post in this channel.
- HTTP 404 Not Found       — channel_id does not exist or is not a Forum channel.
- HTTP 400 Bad Request     — Malformed payload (e.g. tag IDs that do not exist in the forum).`,
    inputSchema: {
        type: 'object',
        properties: {
            channel_id: {
                type: 'string',
                description: 'Discord Forum channel ID (right-click channel → Copy Channel ID)',
            },
            title: {
                type: 'string',
                description: 'Post subject / thread title (max 100 characters)',
                minLength: 1,
                maxLength: 100,
            },
            content: {
                type: 'string',
                description: 'First message body — supports Discord markdown (max 2000 characters)',
                minLength: 1,
                maxLength: 2000,
            },
            tag_ids: {
                type: 'array',
                description: 'Optional array of Forum tag snowflake IDs to apply to the post',
                items: { type: 'string' },
            },
        },
        required: ['channel_id', 'title', 'content'],
        additionalProperties: false,
    },
    handler: async (input) => {
        const parseResult = CreateForumPostSchema.safeParse(input);
        if (!parseResult.success) {
            const issues = parseResult.error.issues
                .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
                .join('\n');
            throw new Error(`Invalid input for discord_create_forum_post:\n${issues}`);
        }
        const { channel_id, title, content, tag_ids } = parseResult.data;
        const thread = await createForumThread({
            channelId: channel_id,
            title,
            content,
            tagIds: tag_ids,
        });
        const url = `https://discord.com/channels/${thread.guild_id}/${thread.id}`;
        return `Forum post created successfully.\nTitle: ${title}\nURL: ${url}`;
    },
};
//# sourceMappingURL=forum.js.map