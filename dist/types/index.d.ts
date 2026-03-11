/**
 * Global shared type definitions used across all tools and core modules.
 * @module types
 */
/**
 * Represents a single property in a JSON Schema object.
 */
export interface JsonSchemaProperty {
    type: string;
    description?: string;
    enum?: string[];
    /** For array types, describes the element schema */
    items?: JsonSchemaProperty;
    minLength?: number;
    maxLength?: number;
    [key: string]: unknown;
}
/**
 * JSON Schema for tool input validation, constrained to the "object" type
 * as required by the MCP protocol.
 */
export interface ToolInputSchema {
    type: 'object';
    properties?: Record<string, JsonSchemaProperty>;
    required?: string[];
    additionalProperties?: boolean;
}
/**
 * Unified structure for all MCP tool definitions.
 *
 * Every tool must export a value conforming to this interface.
 * `src/tools/index.ts` collects them all and `src/index.ts` registers
 * them with the MCP server — no manual changes to index.ts are ever needed.
 *
 * @example
 * export const myTool: ToolDefinition = {
 *   name: 'domain_action_noun',
 *   description: '...',
 *   inputSchema: { type: 'object', properties: { ... }, required: [...] },
 *   handler: async (input) => { ... return 'result string'; },
 * };
 */
export interface ToolDefinition {
    /** MCP tool name — must be globally unique, snake_case. */
    name: string;
    /**
     * Human-readable description shown to AI agents.
     * Should clearly explain: purpose, every parameter, return value format,
     * and possible error conditions.
     */
    description: string;
    /** JSON Schema for validating tool input arguments. */
    inputSchema: ToolInputSchema;
    /**
     * Async handler that executes the tool logic.
     * @param input - Raw input from the AI agent (validate with Zod inside).
     * @returns A plain-text result string sent back to the agent.
     * @throws Error with a descriptive message on failure.
     */
    handler: (input: unknown) => Promise<string>;
}
//# sourceMappingURL=index.d.ts.map