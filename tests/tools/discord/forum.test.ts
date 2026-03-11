import { describe, it, expect, vi, beforeEach } from 'vitest';

// ── Mocks ──────────────────────────────────────────────────────────────────
//
// vi.mock() factories are hoisted to the top of the file by Vitest, so any
// variables they reference must also be hoisted via vi.hoisted().

/**
 * Mock helpers.ts so we don't make real Discord API calls.
 * We test forum.ts's input validation and response formatting in isolation.
 */
const mockCreateForumThread = vi.hoisted(() => vi.fn());

vi.mock('../../../src/tools/discord/helpers.js', () => ({
  createForumThread: mockCreateForumThread,
  DISCORD_API_BASE: 'https://discord.com/api/v10',
}));

// ── Subject under test ─────────────────────────────────────────────────────

import { discordCreateForumPostTool } from '../../../src/tools/discord/forum.js';

// ── Helpers ────────────────────────────────────────────────────────────────

/** A minimal successful Discord thread response. */
function mockThread(overrides: Partial<{ id: string; guild_id: string }> = {}): object {
  return {
    id: overrides.id ?? 'thread-111',
    guild_id: overrides.guild_id ?? 'guild-222',
    parent_id: 'channel-333',
    name: 'Test Post',
    type: 11,
  };
}

// ── Tests ──────────────────────────────────────────────────────────────────

describe('discordCreateForumPostTool — definition', () => {
  it('has name "discord_create_forum_post"', () => {
    expect(discordCreateForumPostTool.name).toBe('discord_create_forum_post');
  });

  it('declares an object inputSchema', () => {
    expect(discordCreateForumPostTool.inputSchema.type).toBe('object');
  });

  it('marks channel_id, title, and content as required', () => {
    expect(discordCreateForumPostTool.inputSchema.required).toEqual(
      expect.arrayContaining(['channel_id', 'title', 'content']),
    );
  });

  it('has a non-empty description', () => {
    expect(discordCreateForumPostTool.description.length).toBeGreaterThan(20);
  });
});

describe('discordCreateForumPostTool — handler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a forum post and returns a Discord URL', async () => {
    mockCreateForumThread.mockResolvedValueOnce(mockThread({ id: 'T1', guild_id: 'G1' }));

    const result = await discordCreateForumPostTool.handler({
      channel_id: 'C1',
      title: 'My Post',
      content: 'Hello, Discord!',
    });

    expect(result).toContain('https://discord.com/channels/G1/T1');
    expect(result).toContain('My Post');
    expect(mockCreateForumThread).toHaveBeenCalledOnce();
  });

  it('passes tag_ids through to createForumThread', async () => {
    mockCreateForumThread.mockResolvedValueOnce(mockThread());

    await discordCreateForumPostTool.handler({
      channel_id: 'C1',
      title: 'Tagged',
      content: 'With tags',
      tag_ids: ['tag-1', 'tag-2'],
    });

    const [params] = mockCreateForumThread.mock.calls[0] as [{ tagIds: string[] }];
    expect(params.tagIds).toEqual(['tag-1', 'tag-2']);
  });

  it('works without optional tag_ids', async () => {
    mockCreateForumThread.mockResolvedValueOnce(mockThread());

    await expect(
      discordCreateForumPostTool.handler({
        channel_id: 'C1',
        title: 'No Tags',
        content: 'Plain post',
      }),
    ).resolves.not.toThrow();
  });

  it('throws on empty channel_id', async () => {
    await expect(
      discordCreateForumPostTool.handler({ channel_id: '', title: 'T', content: 'C' }),
    ).rejects.toThrow('Invalid input');
  });

  it('throws when title is missing', async () => {
    await expect(
      discordCreateForumPostTool.handler({ channel_id: 'C1', content: 'Hello' }),
    ).rejects.toThrow('Invalid input');
  });

  it('throws when content is missing', async () => {
    await expect(
      discordCreateForumPostTool.handler({ channel_id: 'C1', title: 'T' }),
    ).rejects.toThrow('Invalid input');
  });

  it('throws when input is not an object', async () => {
    await expect(discordCreateForumPostTool.handler('bad input')).rejects.toThrow(
      'Invalid input',
    );
  });

  it('propagates errors from createForumThread', async () => {
    mockCreateForumThread.mockRejectedValueOnce(new Error('Discord API error'));

    await expect(
      discordCreateForumPostTool.handler({ channel_id: 'C1', title: 'T', content: 'C' }),
    ).rejects.toThrow('Discord API error');
  });
});
