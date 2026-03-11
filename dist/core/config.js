/**
 * Centralized environment configuration.
 *
 * Rules:
 *  - ALL environment variable access across the entire codebase must go
 *    through this module. Never read process.env directly in tool files.
 *  - Call `validateConfig()` once at application startup (src/index.ts)
 *    to fail fast if any required variable is missing.
 *
 * @module core/config
 */
import 'dotenv/config';
/**
 * Reads a required environment variable.
 * Uses getter-style lazy evaluation so that tests can override process.env
 * before accessing config values.
 *
 * @throws {Error} If the variable is missing or empty.
 */
function requireEnv(name) {
    const value = process.env[name];
    if (value === undefined || value.trim() === '') {
        throw new Error(`[config] Missing required environment variable: ${name}\n` +
            `  See .env.example for setup instructions.`);
    }
    return value;
}
/**
 * Reads an optional environment variable, returning `defaultValue` if absent.
 */
function optionalEnv(name, defaultValue) {
    return process.env[name] ?? defaultValue;
}
/**
 * Application configuration.
 *
 * Values are read lazily via getters — accessing a key reads process.env at
 * that moment, allowing tests to manipulate process.env before calling config.
 */
export const config = {
    discord: {
        /**
         * Discord Bot Token.
         * Required. Obtain from: https://discord.com/developers/applications
         */
        get botToken() {
            return requireEnv('DISCORD_BOT_TOKEN');
        },
    },
    server: {
        /**
         * Log level for [httpClient] request logs written to stderr.
         * Optional. Values: silent | info | debug. Default: info.
         */
        get logLevel() {
            return optionalEnv('LOG_LEVEL', 'info');
        },
    },
};
/**
 * Validates all required environment variables at startup.
 *
 * Call this once in `src/index.ts` before creating the MCP server.
 * Exits the process with a descriptive error if any variable is missing.
 *
 * @throws {Error} describing every missing variable.
 */
export function validateConfig() {
    const required = ['DISCORD_BOT_TOKEN'];
    const missing = required.filter((name) => {
        const v = process.env[name];
        return v === undefined || v.trim() === '';
    });
    if (missing.length > 0) {
        const list = missing.map((n) => `  - ${n}`).join('\n');
        throw new Error(`[config] Missing required environment variables:\n${list}\n\n` +
            `Copy .env.example to .env and fill in the values.`);
    }
}
//# sourceMappingURL=config.js.map