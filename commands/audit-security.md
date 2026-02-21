---
name: audit-security
description: Run a security audit on a Next.js App Router project. Scans for exposed secrets in client code, unvalidated server actions, middleware auth issues, CORS/CSRF configuration, and common vulnerability patterns.
---

# Audit Security Command

When the user invokes `/audit-security`, systematically scan their Next.js project for security vulnerabilities. Follow each step in order and produce a report with severity ratings.

## Step 1: Scan for Exposed Secrets in Client Code

This is the highest-priority check. Secrets in client components are shipped to every user's browser.

1. **Search for hardcoded secrets** in all `.ts`, `.tsx`, `.js`, `.jsx` files:
   - API keys: patterns like `sk-`, `pk_`, `key_`, `api_key`, `apiKey`, `secret`, `token`, `password`, `auth`
   - Connection strings: `postgres://`, `mysql://`, `mongodb://`, `redis://`
   - AWS credentials: `AKIA`, `aws_secret`
   - JWT secrets: long random strings assigned to variables named `secret` or `key`
2. **Check `'use client'` files for `process.env`** usage:
   - `process.env.VARIABLE_NAME` in client components will be `undefined` unless the variable starts with `NEXT_PUBLIC_`
   - If a non-`NEXT_PUBLIC_` env var is referenced in a client file, flag it as a potential attempt to use a secret client-side
3. **Check `next.config.ts`** for the `env` field -- any secrets placed here get inlined into the client bundle
4. **Verify `.gitignore`** includes `.env`, `.env.local`, `.env.*.local`
5. **Check if `.env` files are committed** to git

Severity: **CRITICAL** for any secret found in client-accessible code.

## Step 2: Check Server Action Validation

Scan all files containing `'use server'`:

1. **Every server action is a publicly accessible HTTP endpoint.** Verify each action:
   - Has input validation (Zod `safeParse` or equivalent)
   - Checks user authentication (`auth()` or session check)
   - Checks authorization (user has permission for the specific resource)
2. **Flag unvalidated actions**: Any action that directly uses `formData.get()` or function arguments without validation
3. **Check for SQL injection**: Raw SQL queries using string interpolation with user input
4. **Check for mass assignment**: Passing entire input objects directly to database create/update without picking specific fields

Severity ratings:
- No auth check on a mutation: **CRITICAL**
- No input validation: **HIGH**
- No authorization check (auth present but no permission check): **HIGH**
- Missing specific field validation (e.g., no email format check): **MEDIUM**

## Step 3: Review Middleware Auth Setup

Check `middleware.ts` at the project root:

1. **Does middleware exist?** If the app has protected routes but no middleware, flag as HIGH.
2. **What routes does it protect?** Check the `matcher` config. Common misses:
   - API routes not covered by matcher
   - Admin routes not explicitly matched
   - Static assets accidentally matched (causing unnecessary checks)
3. **How does it verify auth?** Flag if it only checks for cookie existence without verifying the token's validity.
4. **Check for redirect loops**: Middleware that redirects to `/login` but doesn't exclude `/login` from the matcher.

## Step 4: Check CORS and CSRF Configuration

1. **CORS headers** in API route handlers:
   - Search for `Access-Control-Allow-Origin`
   - Flag `*` wildcard as HIGH in production (especially on authenticated endpoints)
   - Check that CORS is only set on routes that need cross-origin access
2. **CSRF protection**:
   - Server Actions have built-in CSRF protection via Origin header checking -- verify this is not disabled in `next.config.ts`
   - Custom API routes called from forms need manual CSRF token implementation
3. **Cookie security**:
   - Check that session cookies set `httpOnly: true`, `secure: true` (in production), and `sameSite: 'lax'` or `'strict'`
   - Look for cookies set without these flags

## Step 5: Additional Security Checks

1. **`dangerouslySetInnerHTML`**: Search for all usages. Each must sanitize input with DOMPurify or similar.
2. **URL redirect attacks**: Check `redirect()` calls and `router.push()` calls that use user-controlled values. Verify they validate the URL is a relative path.
3. **Error information leakage**: Check that error responses in production don't expose:
   - Stack traces
   - Database query details
   - Internal file paths
   - Environment variable names
4. **Content Security Policy**: Check if CSP headers are configured (in middleware or next.config.ts). If not, suggest adding them.
5. **Security headers**: Check for these headers in middleware or next.config.ts:
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY` or `SAMEORIGIN`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy`

## Step 6: Report Vulnerabilities

Produce a security audit report with severity ratings:

```markdown
# Security Audit Report

## Summary
- Files scanned: X
- Critical vulnerabilities: Y
- High severity: Y
- Medium severity: Z
- Low/Informational: W

## CRITICAL (exploit immediately possible)

### 1. [Vulnerability Title]
- **File**: `path/to/file.ts:line`
- **Risk**: [What an attacker could do with this vulnerability]
- **Evidence**: [The problematic code]
- **Fix**:
  ```tsx
  // Secure implementation
  ```

## HIGH (significant risk)
...

## MEDIUM (should fix)
...

## LOW / INFORMATIONAL (best practices)
...

## Security Hardening Recommendations
1. [Prioritized recommendation]
2. [Next recommendation]

## Recommended Tools
- `npm audit` -- Check for known dependency vulnerabilities
- Content Security Policy evaluator
- OWASP ZAP for dynamic testing
```

Always explain the real-world impact of each vulnerability: what an attacker could do, what data is at risk, and the effort required to exploit it. Never dismiss a vulnerability without explanation.
