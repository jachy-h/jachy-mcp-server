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
 * Application configuration.
 *
 * Values are read lazily via getters — accessing a key reads process.env at
 * that moment, allowing tests to manipulate process.env before calling config.
 */
export declare const config: {
    readonly discord: {
        /**
         * Discord Bot Token.
         * Required. Obtain from: https://discord.com/developers/applications
         */
        readonly botToken: string;
    };
    readonly server: {
        /**
         * Log level for [httpClient] request logs written to stderr.
         * Optional. Values: silent | info | debug. Default: info.
         */
        readonly logLevel: string;
    };
};
/**
 * Validates all required environment variables at startup.
 *
 * Call this once in `src/index.ts` before creating the MCP server.
 * Exits the process with a descriptive error if any variable is missing.
 *
 * @throws {Error} describing every missing variable.
 */
export declare function validateConfig(): void;
//# sourceMappingURL=config.d.ts.map