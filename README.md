# Next.js Intelligence

**Opinionated, battle-tested rules and skills for Next.js 15 App Router development in Cursor.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-15-black.svg)](https://nextjs.org)
[![Cursor Plugin](https://img.shields.io/badge/Cursor-Plugin-purple.svg)](https://cursor.com)

---

## What is this?

Next.js Intelligence is a Cursor marketplace plugin that provides framework-specific rules and skills for Next.js 15 App Router development. It gives your AI assistant deep knowledge of Next.js best practices, eliminating common mistakes and accelerating development.

**This is a static-files-only plugin** -- no build system, no package.json, no node_modules. Just rules and skills that make Cursor smarter about Next.js.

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

### Rules (20 total)

Rules are contextual instructions that guide the AI when working with specific Next.js patterns. Rules marked as **always active** are applied to every conversation. Others activate when the AI detects relevant context.

| Rule | Always Active | Description |
|------|:---:|-------------|
| `app-router` | Yes | File conventions, route groups, parallel routes, intercepting routes |
| `server-components` | Yes | Server vs client components, `'use client'` boundaries |
| `data-fetching` | Yes | Server-side fetching, `cache()`, parallel fetching, Suspense |
| `project-structure` | Yes | File organization, co-location, naming conventions |
| `typescript` | Yes | Strict mode, Next.js 15 Promise params, proper typing |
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

### Skills (10 total)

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

## Usage Examples

Once installed, the AI assistant in Cursor will automatically apply the relevant rules when you are working on a Next.js 15 project. Here are some example prompts that benefit from this plugin:

- **"Create a new blog post page with dynamic routing"** -- The AI will follow the `create-page` skill and apply `app-router`, `server-components`, `typescript`, and `dynamic-routes` rules.
- **"Add authentication to my app"** -- The AI will follow the `add-authentication` skill and apply the `authentication` and `middleware` rules.
- **"Set up Prisma with my Next.js project"** -- The AI will follow the `setup-database` skill and apply the `prisma-drizzle` rule.
- **"Why is my page slow?"** -- The AI will follow the `optimize-performance` skill and apply `caching`, `streaming`, and `image-optimization` rules.

## Validation

Run the validation script to check that all files are properly structured:

```bash
node scripts/validate-template.mjs
```

## Project Structure

```
nextjs-intelligence/
  .cursor-plugin/
    plugin.json            # Plugin manifest
  rules/
    app-router.mdc         # 20 rule files
    server-components.mdc
    ...
  skills/
    create-page/
      SKILL.md             # 10 skill files
    create-api-route/
      SKILL.md
    ...
  scripts/
    validate-template.mjs  # Validation script
  CLAUDE.md                # Project instructions
  TASKS.md                 # Task tracking
  README.md                # This file
  LICENSE                  # MIT License
```

## Contributing

Contributions are welcome! To add a new rule or skill:

1. Fork this repository
2. Create a new `.mdc` file in `rules/` or a new directory in `skills/` with a `SKILL.md`
3. Follow the frontmatter format (see existing files for examples)
4. Run `node scripts/validate-template.mjs` to verify your changes
5. Submit a pull request

### Rule Guidelines
- Each rule should be 30-100 lines of actionable instructions
- Target Next.js 15 App Router specifically
- Be specific and opinionated -- vague advice is not helpful
- Include code examples for every recommendation
- List common mistakes to avoid

### Skill Guidelines
- Each skill should have a "When to use" section and numbered "Steps"
- Steps should be copy-paste ready with code examples
- Include verification steps at the end

## License

[MIT](LICENSE) -- Copyright (c) 2026 Keza Labs
