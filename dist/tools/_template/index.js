/**
 * Template domain — re-exports all tools in this domain.
 *
 * When copying this folder to create a new domain:
 *  1. Rename this file's imports to point at your real tool files.
 *  2. Export the array under a descriptive name (e.g. githubTools).
 *  3. Import + spread it in src/tools/index.ts.
 *
 * @module tools/_template
 */
import { exampleTool } from './exampleTool.js';
/** All tools in the template domain. */
export const templateTools = [exampleTool];
//# sourceMappingURL=index.js.map