---
name: audit-performance
description: Run a comprehensive performance audit on a Next.js App Router project. Checks for unoptimized images, unnecessary client components, missing Suspense boundaries, sequential data fetching, caching configuration, and bundle size issues.
---

# Audit Performance Command

When the user invokes `/audit-performance`, systematically scan their Next.js project for performance issues. Follow each step in order and produce a prioritized report.

## Step 1: Scan for Unoptimized Images

Search all `.tsx` and `.jsx` files for image-related issues:

1. **Find raw `<img>` tags** -- Search for `<img` in all component files. Each should be replaced with `next/image`.
2. **Find `Image` components missing `sizes`** -- When `fill` prop is used, `sizes` is required for proper responsive behavior.
3. **Find LCP images missing `priority`** -- Check hero images, above-the-fold banners in the root page and landing pages. Look for `Image` components that are the first large visual element on the page.
4. **Check `next.config.ts` for `images.remotePatterns`** -- If any `Image` components use external URLs, verify the domains are configured.

Report format for each finding:
```
- [FILE:LINE] <img> tag found. Replace with next/image for automatic optimization.
- [FILE:LINE] Image with fill missing sizes prop. Add sizes="(max-width: 768px) 100vw, 50vw".
```

## Step 2: Check for Unnecessary Client Components

Scan all files with `'use client'` directive:

1. Read each `'use client'` file and check if it actually uses client-only APIs:
   - `useState`, `useEffect`, `useReducer`, `useCallback`, `useMemo` (with deps), `useRef` (for DOM)
   - Event handlers: `onClick`, `onChange`, `onSubmit`, `onKeyDown`, etc.
   - Browser APIs: `window`, `document`, `localStorage`, `navigator`
2. For files that DO need `'use client'`, check if the client boundary could be pushed lower:
   - Is the entire page marked as client when only one small interactive section needs it?
   - Could the interactive part be extracted into a separate client component?
3. Count the total number of `'use client'` files vs server component files. If more than 50% are client components, flag this as a concern.

## Step 3: Find Missing Suspense Boundaries

1. Search for `async function` or `async` arrow function components that perform data fetching (look for `fetch(`, `db.`, `prisma.`, `sql`, or common ORM patterns).
2. Check if the parent page or layout wraps these async components in `<Suspense>`.
3. Check for multiple async operations in a single component that could be split into separate Suspense-wrapped components for streaming.
4. Verify that `loading.tsx` files exist for routes that have async data fetching in their `page.tsx`.

Key pattern to flag:
```tsx
// This page blocks entirely until ALL data is loaded
export default async function DashboardPage() {
  const analytics = await getAnalytics()
  const recentOrders = await getRecentOrders()
  const userStats = await getUserStats()

  return (
    <div>
      <AnalyticsCard data={analytics} />
      <OrdersTable data={recentOrders} />
      <StatsPanel data={userStats} />
    </div>
  )
}
```

Recommended fix:
```tsx
// Each section streams in independently
export default function DashboardPage() {
  return (
    <div>
      <Suspense fallback={<AnalyticsSkeleton />}>
        <AnalyticsCard />
      </Suspense>
      <Suspense fallback={<OrdersSkeleton />}>
        <OrdersTable />
      </Suspense>
      <Suspense fallback={<StatsSkeleton />}>
        <StatsPanel />
      </Suspense>
    </div>
  )
}
```

## Step 4: Identify Sequential Fetches

Search for waterfall patterns:

1. **Sequential awaits in the same function**: Multiple `await` calls that are independent of each other. These should use `Promise.all()`.
2. **Fetch waterfalls across components**: A parent that fetches data and passes it down when the child could fetch its own data in parallel.
3. **N+1 query patterns**: Fetching a list, then fetching related data for each item in a loop.

## Step 5: Check Caching Configuration

1. **Review `next.config.ts`** for caching-related configuration
2. **Check `fetch()` calls** for cache options. In Next.js 15+, fetch defaults to `no-store`. Find fetches that should be cached but are not:
   ```tsx
   // This refetches on every request -- is that intentional?
   const data = await fetch('https://api.example.com/static-data')

   // Should it be cached?
   const data = await fetch('https://api.example.com/static-data', {
     next: { revalidate: 3600 }
   })
   ```
3. **Check for `export const dynamic` and `export const revalidate`** in route segments
4. **Look for `unstable_cache` or `'use cache'`** usage for database queries
5. **Check for `revalidatePath` and `revalidateTag`** in server actions to ensure caches are properly invalidated

## Step 6: Report Findings

Produce a structured performance audit report:

```markdown
# Performance Audit Report

## Summary
- Total files scanned: X
- Critical issues: Y
- Warnings: Z
- Score: [Good/Needs Work/Poor]

## Critical Issues (high impact on Core Web Vitals)

### 1. [Issue Title]
- **File**: `app/page.tsx:15`
- **Issue**: [Description]
- **Impact**: [Which Core Web Vital is affected and how]
- **Fix**:
  ```tsx
  // Before
  ...
  // After
  ...
  ```

## Warnings (moderate impact)

### 1. [Issue Title]
...

## Suggestions (optimization opportunities)

### 1. [Suggestion Title]
...

## Quick Wins
1. [Simple change with big impact]
2. [Another easy fix]

## Next Steps
1. Fix critical issues first
2. Address warnings
3. Consider suggestions for further optimization
4. Run Lighthouse audit to measure improvement
```

Always prioritize by impact: LCP issues first, then CLS, then INP/FID. Include before/after code for every fix suggestion.
