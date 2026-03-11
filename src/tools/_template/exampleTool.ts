/**
 * Example tool — template for a new tool domain.
 *
 * Steps to adapt this file:
 *  1. Rename the file (e.g. createIssue.ts).
 *  2. Replace ExampleInputSchema with your actual Zod schema.
 *  3. Update `name`, `description`, `inputSchema`, and `handler`.
 *  4. Import any config values via `config.*` from core/config.ts.
 *  5. Make HTTP calls via `httpRequest` from core/httpClient.ts.
 *
 * See _template/HOWTO.md for the full walkthrough.
 *
 * @module tools/_template/exampleTool
 */

import { z } from 'zod';
import { type ToolDefinition } from '../../types/index.js';
// Uncomment as needed:
// import { config } from '../../core/config.js';
// import { httpRequest } from '../../core/httpClient.js';

/** Input validation schema — replace with your own fields. */
const ExampleInputSchema = z.object({
  message: z.string().min(1, 'message must not be empty').describe('The message to echo back'),
});

type ExampleInput = z.infer<typeof ExampleInputSchema>;

/**
 * Example MCP tool that echoes input back to the caller.
 * Replace this with your actual tool implementation.
 */
export const exampleTool: ToolDefinition = {
  name: 'example_echo',

  description: `Echoes the provided message back to the caller. (Template — replace me.)

Parameters:
- message (string, required): The text to echo.

Returns: The same string prefixed with "Echo: ".

Errors:
- "Invalid input …" — message is empty or wrong type.`,

  inputSchema: {
    type: 'object',
    properties: {
      message: {
        type: 'string',
        description: 'The message to echo back',
        minLength: 1,
      },
    },
    required: ['message'],
    additionalProperties: false,
  },

  handler: async (input: unknown): Promise<string> => {
    const parseResult = ExampleInputSchema.safeParse(input);
    if (!parseResult.success) {
      const issues = parseResult.error.issues
        .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
        .join('\n');
      throw new Error(`Invalid input for example_echo:\n${issues}`);
    }

    const { message } = parseResult.data as ExampleInput;
    return `Echo: ${message}`;
  },
};
