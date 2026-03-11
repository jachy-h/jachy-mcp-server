# How to Add a New Tool Domain

This `_template/` directory is the canonical starting point for every new
integration (e.g. GitHub, Slack, Notion, Linear, …).

---

## Quick Steps

### 1 — Copy the template folder

```bash
cp -r src/tools/_template src/tools/your-domain
```

### 2 — Rename and implement your tool file

```bash
mv src/tools/your-domain/exampleTool.ts src/tools/your-domain/myAction.ts
```

Open `myAction.ts` and update **all four** fields of the `ToolDefinition`:

| Field | What to put |
|---|---|
| `name` | `domain_action_noun` in snake_case — must be globally unique |
| `description` | Full description: purpose, every param, return format, possible errors |
| `inputSchema` | JSON Schema matching your Zod schema exactly |
| `handler` | Validate with Zod, call `config.*` for secrets, `httpRequest` for HTTP |

### 3 — Add env vars if needed

In `.env.example`:
```
# Your Service API Key (required)
# Obtain: https://yourservice.com/settings/tokens
YOUR_SERVICE_API_KEY=
```

In `src/core/config.ts` (add a getter inside the `config` object):
```typescript
yourService: {
  get apiKey(): string {
    return requireEnv('YOUR_SERVICE_API_KEY');
  },
},
```

Also add `'YOUR_SERVICE_API_KEY'` to the `required` array in `validateConfig()`.

> **Rule**: Never read `process.env` directly inside tool files.

### 4 — Update the domain index

In `src/tools/your-domain/index.ts`, import your tools:

```typescript
import { myActionTool } from './myAction.js';
export const yourDomainTools = [myActionTool];
```

### 5 — Register in the global tool registry

Open `src/tools/index.ts` and add **one line**:

```typescript
import { yourDomainTools } from './your-domain/index.js';

export const allTools: ToolDefinition[] = [
  ...discordTools,
  ...yourDomainTools,  // ← add this
];
```

No changes to `src/index.ts` are needed.

### 6 — Write tests

Create `tests/tools/your-domain/myAction.test.ts`.
Mock heavy dependencies:

```typescript
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { myActionTool } from '../../../src/tools/your-domain/myAction.js';

const mockHelper = vi.fn();
vi.mock('../../../src/tools/your-domain/helpers.js', () => ({
  myHelper: mockHelper,
}));
```

---

## Tool Naming Convention

```
{domain}_{verb}_{noun}
```

Examples: `discord_create_forum_post`, `github_create_issue`, `slack_send_message`

---

## ToolDefinition Checklist

- [ ] `name` is globally unique and uses snake_case
- [ ] `description` covers purpose, all parameters, return value, and every error
- [ ] `inputSchema` matches the Zod schema exactly (same fields, same constraints)
- [ ] `handler` validates with `z.safeParse` and throws descriptive errors
- [ ] Env vars accessed via `config.*` only — never `process.env` directly
- [ ] HTTP requests go through `httpRequest(...)` from `core/httpClient.ts`
- [ ] Tests cover the happy path and at least one validation error case
- [ ] `.env.example` documents every new env var with purpose and how to obtain it
