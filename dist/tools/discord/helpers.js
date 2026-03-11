/**
 * Discord domain — internal helpers for the Discord REST API.
 *
 * This module is private to the discord/ domain. Do not import it from
 * outside of src/tools/discord/.
 *
 * @module tools/discord/helpers
 */
import { config } from '../../core/config.js';
import { httpRequest } from '../../core/httpClient.js';
/** Discord REST API base URL (v10). */
export const DISCORD_API_BASE = 'https://discord.com/api/v10';
/**
 * Returns the Authorization header object for Discord Bot API requests.
 * Reads the bot token from the centralised config — never from process.env.
 */
export function buildDiscordHeaders() {
    return {
        Authorization: `Bot ${config.discord.botToken}`,
    };
}
/**
 * Creates a new post (thread) in a Discord Forum channel via the REST API.
 *
 * @param params - Thread creation parameters.
 * @returns The created Discord thread object.
 * @throws {HttpError} 401 — invalid bot token.
 * @throws {HttpError} 403 — bot lacks permissions in the channel.
 * @throws {HttpError} 404 — channel not found or not a Forum channel.
 * @throws {HttpError} 400 — invalid payload (e.g. bad tag IDs, title too long).
 */
export async function createForumThread(params) {
    const { channelId, title, content, tagIds, autoArchiveDuration = 4320 } = params;
    const body = {
        name: title,
        message: { content },
        auto_archive_duration: autoArchiveDuration,
    };
    if (tagIds !== undefined && tagIds.length > 0) {
        body['applied_tags'] = tagIds;
    }
    return httpRequest(`${DISCORD_API_BASE}/channels/${channelId}/threads`, {
        method: 'POST',
        headers: buildDiscordHeaders(),
        body,
    });
}
//# sourceMappingURL=helpers.js.map