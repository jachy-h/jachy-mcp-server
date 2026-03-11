/**
 * Unified tool registry.
 *
 * All domain tool arrays are imported and merged here into `allTools`.
 * `src/index.ts` imports ONLY `allTools` — it never needs to know about
 * individual domains.
 *
 * ─────────────────────────────────────────────────────────
 * To add a new domain (the ONLY file you need to touch):
 *   1. Create src/tools/your-domain/ with your tool files.
 *   2. Export an array from src/tools/your-domain/index.ts.
 *   3. Import it below and spread it into `allTools`.
 * ─────────────────────────────────────────────────────────
 *
 * @module tools
 */

import { type ToolDefinition } from '../types/index.js';
import { discordTools } from './discord/index.js';

/** Every registered MCP tool across all domains. */
export const allTools: ToolDefinition[] = [
  ...discordTools,
  // Add new domain tools here, e.g.:
  // ...githubTools,
  // ...slackTools,
];
