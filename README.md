# Next.js Intelligence

**Opinionated, battle-tested rules, skills, agents, and commands for Next.js 15+ App Router development in Cursor.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-15%2B-black.svg)](https://nextjs.org)
[![Cursor Plugin](https://img.shields.io/badge/Cursor-Plugin-purple.svg)](https://cursor.com)

---

## What is this?

Next.js Intelligence is a Cursor marketplace plugin that provides framework-specific rules, skills, agents, commands, hooks, and MCP server integrations for Next.js 15+ App Router development. It gives your AI assistant deep knowledge of Next.js best practices, eliminating common mistakes and accelerating development.

**This is a static-files-only plugin** -- no build system, no package.json, no node_modules. Just rules, skills, agents, and commands that make Cursor smarter about Next.js.

## Installation

1. Open Cursor
2. Go to **Settings > Plugins > Marketplace**
3. Search for **"Next.js Intelligence"**
4. Click **Install**

Or clone this repository into your Cursor plugins directory:

```bash
git clone https://github.com/kezalabs/nextjs-intelligence.git ~/.cursor/plugins/nextjs-intelligence
```

## What's Included

| Component | Count | Description |
|-----------|:-----:|-------------|
| Rules | 20 | Contextual instructions for Next.js patterns (`.mdc` files) |
| Skills | 10 | Step-by-step guides for specific tasks |
| Agents | 5 | Specialized AI agents for auditing and design |
| Commands | 8 | User-invokable slash commands for common workflows |
| Hooks | 1 | Automated checks triggered on file edits |
| MCP Servers | 1 | Next.js documentation server integration |

---

## Rules (20 total)

Rules are contextual instructions that guide the AI when working with specific Next.js patterns. Rules marked as **always active** are applied to every conversation. Others activate when the AI detects relevant context.

| Rule | Always Active | Description |
|------|:---:|-------------|
| `app-router` | Yes | File conventions, route groups, parallel routes, intercepting routes |
| `server-components` | Yes | Server vs client components, `'use client'` boundaries |
| `data-fetching` | Yes | Server-side fetching, `cache()`, parallel fetching, Suspense |
| `project-structure` | Yes | File organization, co-location, naming conventions |
| `typescript` | Yes | Strict mode, Next.js 15+ Promise params, proper typing |
| `server-actions` | -- | `'use server'`, Zod validation, typed returns, revalidation |
| `route-handlers` | -- | `route.ts` API endpoints, HTTP methods, CORS |
| `metadata` | -- | SEO, Open Graph, Twitter cards, sitemaps |
| `caching` | -- | 4 caching layers, revalidation strategies, cache tags |
| `middleware` | -- | Auth checks, redirects, i18n, Edge runtime |
| `error-handling` | -- | `error.tsx` boundaries, `global-error.tsx`, `not-found.tsx` |
| `streaming` | -- | `loading.tsx`, Suspense boundaries, skeletons |
| `layouts-templates` | -- | Layout persistence, template re-mounting, nested layouts |
| `dynamic-routes` | -- | `[slug]`, catch-all, `generateStaticParams` |
| `image-optimization` | -- | `next/image`, fill mode, sizes, priority, remote patterns |
| `authentication` | -- | NextAuth.js v5, Clerk, middleware protection |
| `testing` | -- | Vitest, Playwright, mocking Next.js functions |
| `deployment` | -- | Vercel, Docker standalone, env vars, build optimization |
| `prisma-drizzle` | -- | ORM setup, connection pooling, server-only access |
| `tailwind-next` | -- | Tailwind v4, `cn()` utility, dark mode, responsive patterns |

## Skills (10 total)

Skills are step-by-step guides the AI follows when performing specific tasks:

| Skill | Description |
|-------|-------------|
| `create-page` | Scaffold a new App Router page with loading, error, and metadata |
| `create-api-route` | Scaffold a route handler with validation and error handling |
| `create-server-action` | Create a server action with Zod validation and revalidation |
| `create-form` | Build a form with `useActionState`, progressive enhancement |
| `add-authentication` | Integrate NextAuth.js v5 or Clerk with middleware protection |
| `setup-database` | Configure Prisma or Drizzle with connection pooling |
| `optimize-performance` | Audit and fix performance, bundle size, Core Web Vitals |
| `migrate-pages-to-app` | Migrate from Pages Router to App Router step-by-step |
| `setup-testing` | Configure Vitest + Playwright for comprehensive testing |
| `add-metadata` | Add SEO metadata, Open Graph, structured data to pages |

## Agents (5 total)

Agents are specialized AI personas with deep expertise in specific areas. They perform thorough audits and produce actionable reports.

| Agent | Description |
|-------|-------------|
| `performance-auditor` | Audits for unoptimized images, unnecessary client components, missing Suspense boundaries, sequential fetching, bundle size issues, and caching misconfigurations |
| `migration-assistant` | Guides incremental migration from Pages Router to App Router, handling data fetching conversion, layout migration, API route updates, and router hook changes |
| `security-reviewer` | Reviews for exposed secrets, unvalidated server actions, middleware auth gaps, XSS vulnerabilities, CORS misconfigurations, and CSRF protection |
| `accessibility-checker` | Checks heading hierarchy, image alt text, form labels, ARIA attributes, keyboard navigation, color contrast, semantic HTML, and focus management |
| `api-designer` | Reviews and designs API route handlers, checking HTTP method usage, error consistency, input validation, rate limiting, authentication, and REST patterns |

## Commands (8 total)

Commands are user-invokable actions triggered with `/command-name` in Cursor. They follow structured step-by-step workflows.

| Command | Description |
|---------|-------------|
| `/create-page` | Scaffold a new App Router page with `page.tsx`, `loading.tsx`, `error.tsx`, and optional `layout.tsx` |
| `/create-api` | Scaffold a new API route handler with Zod validation, error handling, and TypeScript types |
| `/create-action` | Create a server action with validation, typed returns, error handling, and revalidation |
| `/audit-performance` | Run a comprehensive performance audit with prioritized findings |
| `/audit-security` | Run a security audit with severity-rated vulnerability report |
| `/add-auth` | Add authentication with NextAuth.js v5 or Clerk including middleware and components |
| `/setup-db` | Set up a database with Prisma or Drizzle including connection pooling and migrations |
| `/generate-metadata` | Generate SEO metadata with Open Graph, Twitter cards, and JSON-LD structured data |

## Hooks

Hooks run automatically in response to events in your development workflow.

| Hook | Trigger | Description |
|------|---------|-------------|
| `check-use-client` | After editing `.tsx` files | Checks if a file uses client-only APIs (useState, useEffect, onClick, etc.) but is missing the `'use client'` directive. Outputs a reminder to add it. |

## MCP Servers

The plugin includes an MCP (Model Context Protocol) server configuration for enhanced documentation access:

| Server | Description |
|--------|-------------|
| `nextjs-docs` | Fetches and provides Next.js documentation context via the Anthropic MCP docs server |

To use MCP servers, ensure your Cursor setup supports MCP. The configuration is in `.mcp.json` at the project root.

## Usage Examples

Once installed, the AI assistant in Cursor will automatically apply the relevant rules when you are working on a Next.js 15+ project. Here are some example prompts that benefit from this plugin:

- **"Create a new blog post page with dynamic routing"** -- The AI will follow the `create-page` skill and apply `app-router`, `server-components`, `typescript`, and `dynamic-routes` rules.
- **"Add authentication to my app"** -- The AI will follow the `add-authentication` skill and apply the `authentication` and `middleware` rules.
- **"Set up Prisma with my Next.js project"** -- The AI will follow the `setup-database` skill and apply the `prisma-drizzle` rule.
- **"Why is my page slow?"** -- The AI will follow the `optimize-performance` skill and apply `caching`, `streaming`, and `image-optimization` rules.
- **"/audit-performance"** -- Invokes the performance audit command for a full scan of your project.
- **"/audit-security"** -- Invokes the security audit command to find vulnerabilities.
- **"/create-api"** -- Scaffolds a new API route handler with all best practices baked in.

## Validation

Run the validation script to check that all files are properly structured:

```bash
node scripts/validate-template.mjs
```

## Project Structure

```
nextjs-intelligence/
  .cursor-plugin/
    plugin.json            # Plugin manifest (6 component types)
  rules/
    app-router.mdc         # 20 rule files
    server-components.mdc
    ...
  skills/
    create-page/
      SKILL.md             # 10 skill directories
    create-api-route/
      SKILL.md
    ...
  agents/
    performance-auditor.md # 5 agent files
    migration-assistant.md
    security-reviewer.md
    accessibility-checker.md
    api-designer.md
  commands/
    create-page.md         # 8 command files
    create-api.md
    create-action.md
    audit-performance.md
    audit-security.md
    add-auth.md
    setup-db.md
    generate-metadata.md
  hooks/
    hooks.json             # Hook configuration
  scripts/
    validate-template.mjs  # Validation script
    check-use-client.sh    # Hook: check for missing 'use client'
  assets/
    logo.svg               # Plugin logo (placeholder)
  .mcp.json                # MCP server configuration
  CLAUDE.md                # Project instructions
  TASKS.md                 # Task tracking
  README.md                # This file
  LICENSE                  # MIT License
```

## Contributing

Contributions are welcome! To add a new rule, skill, agent, or command:

1. Fork this repository
2. Create your new file following the format of existing files
3. Run `node scripts/validate-template.mjs` to verify your changes
4. Submit a pull request

### Rule Guidelines
- Each rule should be 30-100 lines of actionable instructions
- Target Next.js 15+ App Router specifically
- Be specific and opinionated -- vague advice is not helpful
- Include code examples for every recommendation
- List common mistakes to avoid

### Skill Guidelines
- Each skill should have a "When to use" section and numbered "Steps"
- Steps should be copy-paste ready with code examples
- Include verification steps at the end

### Agent Guidelines
- Each agent should have a clear audit checklist
- Include code examples for both bad and good patterns
- Produce structured reports with severity ratings
- Explain the "why" behind every recommendation

### Command Guidelines
- Each command should gather requirements first (ask the user)
- Follow a numbered step-by-step workflow
- Include complete, production-ready code examples
- End with a verification/next-steps section

## License

[MIT](LICENSE) -- Copyright (c) 2026 Keza Labs
