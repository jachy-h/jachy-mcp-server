/**
 * Discord domain — internal helpers for the Discord REST API.
 *
 * This module is private to the discord/ domain. Do not import it from
 * outside of src/tools/discord/.
 *
 * @module tools/discord/helpers
 */
/** Discord REST API base URL (v10). */
export declare const DISCORD_API_BASE = "https://discord.com/api/v10";
/**
 * Partial representation of a Discord Thread / Forum Post object.
 * Only the fields we actually use are typed here.
 */
export interface DiscordThread {
    /** Snowflake ID of the created thread. */
    id: string;
    /** Snowflake ID of the guild (server) that owns this thread. */
    guild_id: string;
    /** Snowflake ID of the parent forum channel. */
    parent_id: string;
    /** Thread title (post subject). */
    name: string;
    /** Channel type (11 = PUBLIC_THREAD). */
    type: number;
}
/** Parameters for {@link createForumThread}. */
export interface CreateForumThreadParams {
    /** Snowflake ID of the target Forum channel. */
    channelId: string;
    /** Thread title shown as the post subject (max 100 chars). */
    title: string;
    /** Initial message content (max 2000 chars, supports Discord markdown). */
    content: string;
    /** Optional array of Forum tag snowflake IDs to apply. */
    tagIds?: string[];
    /**
     * Minutes after which the thread auto-archives when inactive.
     * Allowed values: 60, 1440 (1 day), 4320 (3 days), 10080 (1 week).
     * Default: 4320.
     */
    autoArchiveDuration?: 60 | 1440 | 4320 | 10080;
}
/**
 * Returns the Authorization header object for Discord Bot API requests.
 * Reads the bot token from the centralised config — never from process.env.
 */
export declare function buildDiscordHeaders(): Record<string, string>;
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
export declare function createForumThread(params: CreateForumThreadParams): Promise<DiscordThread>;
//# sourceMappingURL=helpers.d.ts.map